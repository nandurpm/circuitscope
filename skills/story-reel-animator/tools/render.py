"""Render a story project frame by frame (window.renderAt(t)) with headless Chromium, then encode the MP4.

usage:
  render.py PROJECT stills t1 t2 ...        -> PROJECT/work/stills/*.jpg + PROJECT/work/sheet.jpg (contact sheet)
  render.py PROJECT stills --auto           -> 1-2 frames per shot + every mid-dissolve, read from STORY.shots
                                               (--guides draws Reels/Shorts UI safe zones on sheet.jpg only)
  render.py PROJECT check                   -> validate shot timing, title.at and audio/mix.wav before rendering
  render.py PROJECT frames [--workers N]    -> PROJECT/work/frames/f_00000.jpg ... (resumes: skips existing frames)
  render.py PROJECT video  [--workers N] [--name NAME]
                                            -> frames (if missing) + PROJECT/out/NAME.mp4 with audio/mix.wav
  render.py PROJECT clean                   -> delete PROJECT/work/frames (do this after any story.js change)

PROJECT is the project folder (index.html + story.js). The engine is served from this skill's engine/ folder.
"""
import functools, hashlib, http.server, os, sys, threading, shutil
from concurrent.futures import ProcessPoolExecutor
from urllib.parse import unquote
import multiprocessing as mp

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ENGINE, ffmpeg, run, story_setting, launch_browser

FPS = 30


class Handler(http.server.SimpleHTTPRequestHandler):
    project = "."

    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        parts = [p for p in unquote(path).replace("\\", "/").split("/") if p not in ("", ".")]
        if any(p == ".." or "\0" in p or os.path.splitdrive(p)[0] for p in parts):
            return os.path.join(self.project, "__rejected__")  # does not exist -> 404
        if parts[:1] == ["engine"]:
            return os.path.join(ENGINE, *parts[1:])
        return os.path.join(self.project, *parts)

    def log_message(self, *a):
        pass


def serve(project):
    Handler.project = project
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]


def job(args):
    from playwright.sync_api import sync_playwright
    port, times, outdir, names = args
    errs = []
    with sync_playwright() as p:
        b = launch_browser(p)
        pg = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "404" not in m.text else None)
        pg.goto(f"http://127.0.0.1:{port}/index.html")
        pg.wait_for_function("window.READY === true", timeout=60000)
        for t, n in zip(times, names):
            out = os.path.join(outdir, n)
            if os.path.exists(out):
                continue
            pg.evaluate(f"window.renderAt({t})")
            pg.screenshot(path=out, type="jpeg", quality=93)
        b.close()
    return errs


def ensure_playwright():
    try:
        import playwright  # noqa
    except ImportError:
        import subprocess
        print("installing playwright ...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "playwright"], check=True)
        subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"])


def fingerprint(project):
    h = hashlib.sha1()
    files = [os.path.join(project, f) for f in ("story.js", "timing.js", "index.html")]
    for root, dirs, names in os.walk(ENGINE):
        dirs.sort()
        files += [os.path.join(root, n) for n in sorted(names)]
    for f in files:
        if os.path.exists(f):
            with open(f, "rb") as fh:
                h.update(fh.read())
    return h.hexdigest()


def audio_seconds(path):
    try:
        import wave
        with wave.open(path, "rb") as w:
            return w.getnframes() / w.getframerate()
    except Exception:  # not a plain PCM wav: decode it
        from common import decode_mono
        return len(decode_mono(path, 48000)) / 48000


def mix_problem(project, dur):
    """None when audio/mix.wav matches dur, else a message."""
    mix = os.path.join(project, "audio", "mix.wav")
    if not os.path.exists(mix):
        return "audio/mix.wav is missing (run tools/audio.py mix first)"
    d = audio_seconds(mix)
    if abs(d - dur) > 0.1:
        return f"audio/mix.wav is {d:.2f} s but STORY.dur is {dur:.2f} s: run tools/audio.py mix again"


def story_info(port):
    """Read window.STORY from the running page (works with computed values too)."""
    from playwright.sync_api import sync_playwright
    errs = []
    with sync_playwright() as p:
        b = launch_browser(p)
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/index.html")
        try:
            pg.wait_for_function("window.READY === true", timeout=20000)
        except Exception:
            sys.exit("PAGE ERRORS: " + str(errs[:5] or "the page never became ready"))
        info = pg.evaluate("""({dur: STORY.dur, dissolve: STORY.dissolve ?? 0.4, titleAt: STORY.title ? STORY.title.at : null,
            shots: (STORY.shots || []).map(s => ({a: s.a, b: s.b, cut: !!s.cut, fn: typeof s.f === 'function'}))})""")
        b.close()
    return info


def auto_times(info):
    out, last = [], info["dur"] - 1 / FPS
    d = info["dissolve"]
    for i, s in enumerate(info["shots"]):
        L = s["b"] - s["a"]
        for k in ([0.3, 0.8] if L >= 1.5 else [0.5]):
            out.append(s["a"] + L * k)
        if i and not s["cut"] and d > 0:
            out.append(s["a"])  # the dissolve is centred on the shot change
    return sorted({round(min(max(t, 0), last), 2) for t in out})


def check(project, info):
    bad, sh, dur, eps = [], info["shots"], info["dur"], 1e-3
    if not isinstance(dur, (int, float)) or dur <= 0:
        return ["STORY.dur is missing"]
    if not sh:
        return ["STORY.shots is empty"]
    if abs(sh[0]["a"]) > eps:
        bad.append(f"first shot starts at {sh[0]['a']}, not 0")
    for i, s in enumerate(sh, 1):
        if not s["fn"]:
            bad.append(f"shot {i} has no function f")
        if s["b"] <= s["a"]:
            bad.append(f"shot {i} ends ({s['b']}) before it starts ({s['a']})")
    for i in range(1, len(sh)):
        gap = sh[i]["a"] - sh[i - 1]["b"]
        if abs(gap) > eps:
            bad.append(f"{'gap' if gap > 0 else 'overlap'} of {abs(gap):.3f} s between shot {i} and {i + 1}")
    if abs(sh[-1]["b"] - dur) > eps:
        bad.append(f"last shot ends at {sh[-1]['b']}, STORY.dur is {dur}")
    if info["titleAt"] is not None and not info["titleAt"] < dur:
        bad.append(f"title.at ({info['titleAt']}) must be before dur ({dur})")
    m = mix_problem(project, dur)
    if m:
        bad.append(m)
    return bad


def draw_guides(im):
    """Approximate app UI zones on a 360x640 thumbnail (1080x1920 / 3). Keep faces and text out of them."""
    from PIL import Image, ImageDraw
    over = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    for box, label in (((0, 0, 1080, 220), "top bar"), ((0, 1500, 1080, 1920), "caption / account area"),
                       ((930, 900, 1080, 1500), "icons")):
        b = [v // 3 for v in box]
        d.rectangle([b[0], b[1], b[2] - 1, b[3] - 1], fill=(0, 200, 255, 34), outline=(0, 220, 255, 150))
        d.text((b[0] + 4, b[3] - 14), label, fill=(190, 245, 255, 210))
    return Image.alpha_composite(im.convert("RGBA"), over).convert("RGB")


def frames(project, port, workers):
    dur = story_setting(project, "dur")
    if not dur:
        sys.exit("story.js needs STORY.dur")
    fd = os.path.join(project, "work", "frames")
    stamp = os.path.join(project, "work", "frames.sha1")
    now = fingerprint(project)
    if os.path.isdir(fd) and (not os.path.exists(stamp) or open(stamp).read() != now):
        print("story or engine changed: clearing old frames")
        shutil.rmtree(fd)
    os.makedirs(fd, exist_ok=True)
    with open(stamp, "w") as fh:
        fh.write(now)
    N = int(round(dur * FPS))
    todo = [q for q in range(N) if not os.path.exists(f"{fd}/f_{q:05d}.jpg")]
    print(f"{N} frames, {len(todo)} to render with {workers} workers")
    if todo:
        chunks = [todo[i::workers] for i in range(workers) if todo[i::workers]]
        ctx = mp.get_context("spawn")
        with ProcessPoolExecutor(len(chunks), mp_context=ctx) as ex:
            for e in ex.map(job, [(port, [q / FPS for q in c], fd, [f"f_{q:05d}.jpg" for q in c]) for c in chunks]):
                if e:
                    shutil.rmtree(fd, ignore_errors=True)
                    sys.exit(f"PAGE ERRORS, not encoding: {e[:3]}")
    return fd, dur


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    project = os.path.abspath(sys.argv[1]); mode = sys.argv[2]; rest = sys.argv[3:]
    opt = lambda k, d: rest[rest.index(k) + 1] if k in rest else d
    workers = int(opt("--workers", max(2, min(8, (os.cpu_count() or 4) - 1))))
    if mode == "clean":
        shutil.rmtree(os.path.join(project, "work", "frames"), ignore_errors=True); print("frames cleared"); return
    ensure_playwright()
    port = serve(project)
    if mode == "check":
        info = story_info(port)
        bad = check(project, info)
        if bad:
            sys.exit("CHECK FAILED:\n  - " + "\n  - ".join(bad))
        print(f"check ok: {len(info['shots'])} shots, {info['dur']} s, audio matches")
    elif mode == "stills":
        ts, skip = [], False
        for x in rest:
            if skip:
                skip = False
            elif x == "--workers":
                skip = True
            elif x not in ("--auto", "--guides"):
                ts.append(float(x))
        if "--auto" in rest:
            ts = sorted(set(ts) | set(auto_times(story_info(port))))
        if not ts:
            sys.exit("give times in seconds, or --auto")
        sd = os.path.join(project, "work", "stills"); os.makedirs(sd, exist_ok=True)
        for f in os.listdir(sd):
            os.remove(os.path.join(sd, f))
        names = [f"s_{t:06.2f}.jpg" for t in ts]
        e = job((port, ts, sd, names))
        if e:
            print("PAGE ERRORS:", e[:5])
        from PIL import Image, ImageDraw
        ims = [Image.open(os.path.join(sd, n)) for n in names]
        w, h = 360, 640; cols = min(6, len(ims)); rows = (len(ims) + cols - 1) // cols
        sheet = Image.new("RGB", (w * cols, h * rows), "black")
        for k, (im, t) in enumerate(zip(ims, ts)):
            x, y = (k % cols) * w, (k // cols) * h
            th = im.resize((w, h))
            sheet.paste(draw_guides(th) if "--guides" in rest else th, (x, y))
            ImageDraw.Draw(sheet).text((x + 8, y + 8), f"{t:.2f}s", fill="yellow")
        sheet.save(os.path.join(project, "work", "sheet.jpg"), quality=88)
        print("stills:", sd, "\nsheet:", os.path.join(project, "work", "sheet.jpg"))
    elif mode in ("frames", "video"):
        if mode == "video" and os.path.exists(os.path.join(project, "audio", "mix.wav")):
            m = mix_problem(project, story_setting(project, "dur") or 0)
            if m:
                sys.exit("ERROR: " + m)
        fd, dur = frames(project, port, workers)
        if mode == "video":
            name = opt("--name", os.path.basename(project))
            od = os.path.join(project, "out"); os.makedirs(od, exist_ok=True)
            out = os.path.join(od, name + ".mp4")
            mix = os.path.join(project, "audio", "mix.wav")
            cmd = [ffmpeg(), "-y", "-v", "error", "-framerate", str(FPS), "-i", os.path.join(fd, "f_%05d.jpg")]
            if os.path.exists(mix):
                cmd += ["-i", mix, "-c:a", "aac", "-b:a", "192k"]
            else:
                print("WARNING: no audio/mix.wav, the video will be silent (run tools/audio.py mix first)")
            cmd += ["-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-t", f"{dur:.3f}", out]
            run(cmd)
            print("video:", out)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
