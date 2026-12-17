#!/usr/bin/env python3
"""Deterministic Chromium capture with resumable frame cache and checked FFmpeg."""
from urllib.parse import urlsplit, urlunsplit
import argparse, concurrent.futures, hashlib, json, math, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path

def checked(args):
    return subprocess.run([str(x) for x in args],check=True,capture_output=True,text=True)

def browser_path():
    candidates=[os.environ.get("CHROME_BIN"),shutil.which("chromium"),shutil.which("google-chrome"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        os.path.join(os.environ.get("PROGRAMFILES","C:/Program Files"),"Google/Chrome/Application/chrome.exe"),
        os.path.join(os.environ.get("PROGRAMFILES(X86)","C:/Program Files (x86)"),"Google/Chrome/Application/chrome.exe")]
    if candidates[0] and not Path(candidates[0]).is_file():
        raise FileNotFoundError("CHROME_BIN does not exist")
    return next((x for x in candidates if x and Path(x).is_file()),None)

def launch_browser(chromium):
    from playwright.sync_api import Error

    args = ["--disable-dev-shm-usage", "--disable-background-timer-throttling"]
    if os.environ.get("CURIOFY_GPU") != "1":
        args.append("--disable-gpu")
    preferred = browser_path()
    candidates = (preferred, None) if preferred and not os.environ.get("CHROME_BIN") else (preferred,)
    failures = []
    for executable in candidates:
        try:
            return chromium.launch(executable_path=executable, headless=True, args=args)
        except Error as exc:
            failures.append(f"{executable or 'Playwright Chromium'}: {exc}")
    raise RuntimeError(
        "Chromium could not launch. Set CHROME_BIN to a working executable, "
        "or install Playwright Chromium with python -m playwright install chromium.\n"
        + "\n".join(failures)
    )


def workers_for(requested):
    if requested in (1,2): return requested
    if requested != 0: raise ValueError("workers must be 0, 1 or 2")
    try:
        limit=int(Path("/sys/fs/cgroup/memory.max").read_text().strip())
    except (OSError,ValueError):
        try: limit=os.sysconf("SC_PHYS_PAGES")*os.sysconf("SC_PAGE_SIZE")
        except (AttributeError,ValueError,OSError): limit=0
    return 2 if (os.cpu_count() or 1)>=4 and limit>=6*1024**3 else 1

def fingerprint(html, assets, scale, fps, frames, preview, theme, browser_version, font_family):
    h=hashlib.sha256(json.dumps([scale,fps,frames,preview,theme,browser_version,font_family,os.getenv("CURIOFY_GPU")],sort_keys=True).encode())
    for p in [Path(__file__),html,*sorted(assets)]:
        p=Path(p).resolve()
        h.update(str(p).encode())
        with p.open("rb") as f:
            for chunk in iter(lambda:f.read(1024*1024),b""): h.update(chunk)
    return h.hexdigest()

def capture_chunk(html, cache, indices, scale, fps, preview, font_family, theme, assets):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    suffix="jpg" if preview else "png"
    def valid(p):
        try:
            with Image.open(p) as im:
                if im.size!=(round(1080*scale),round(1920*scale)): return False
                im.verify()
            return True
        except (OSError,ValueError): return False
    with sync_playwright() as pw:
        browser=launch_browser(pw.chromium)
        page=browser.new_page(viewport={"width":1080,"height":1920},device_scale_factor=scale)
        failures=[]
        page.on("pageerror",lambda err: failures.append(str(err)))
        page.on("requestfailed",lambda req: failures.append(req.url+" "+str(req.failure)))
        allowed = {Path(p).resolve().as_uri() for p in (html, *assets)}
        fonts = set()

        def restrict(route):
            req = route.request
            parsed = urlsplit(req.url)
            uri = urlunsplit(parsed._replace(query="", fragment=""))
            if uri not in allowed:
                failures.append("undeclared asset: " + req.url)
                return route.abort()
            if req.resource_type == "font" and uri != Path(html).resolve().as_uri():
                fonts.add(uri)
            route.continue_()

        page.context.route("**/*", restrict)
        if theme:
            page.add_init_script(f"window.curiofyTheme = {json.dumps(theme)};")
        page.goto(Path(html).resolve().as_uri(),wait_until="load",timeout=30000)
        if failures: raise RuntimeError("; ".join(failures))
        if theme:
            page.evaluate("(theme) => { document.documentElement.dataset.curiofyTheme = theme }", theme)
        font_url = page.evaluate(r"""async family=>{await document.fonts.ready;
          if(typeof window.seek!=='function') throw Error('window.seek(t) is required');
          let fontURL = null;
          if (family) {
            const clean = value => value.trim().replace(/^['"]|['"]$/g,'').toLowerCase();
            const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules])
              .filter(r => r instanceof CSSFontFaceRule && clean(r.style.fontFamily) === clean(family));
            const sources = rules.map(r => {
              const src = r.style.getPropertyValue('src');
              const match = /^url\(["']?([^"')]+)["']?\)(?:\s+format\([^)]+\))?$/.exec(src);
              if (!match) throw Error('Require a single local URL per font face');
              const u = new URL(match[1], r.parentStyleSheet.href || document.baseURI);
              u.search = u.hash = '';
              return u.href;
            });
            const faces = await document.fonts.load('16px '+JSON.stringify(family), family === 'Noto Sans Malayalam' ? 'മലയാളം' : 'தமிழ்');
            if (!sources.length || !faces.some(f => clean(f.family) === clean(family) && f.status === 'loaded'))
              throw Error('Missing loaded @font-face for '+family);
            fontURL = sources;
          }
          await Promise.all([...document.images].map(x=>x.decode()));
          for(const v of document.querySelectorAll('video')) {v.pause(); if(v.readyState<1) await new Promise((ok,bad)=>{const timer=setTimeout(()=>bad(Error('video metadata timeout')),10000);v.addEventListener('loadedmetadata',()=>{clearTimeout(timer);ok()},{once:true});v.addEventListener('error',()=>{clearTimeout(timer);bad(Error('video load failed'))},{once:true});});}
          return fontURL;
        }""",font_family)
        if failures: raise RuntimeError("; ".join(failures))
        if font_family and not fonts.intersection(font_url):
            raise RuntimeError("Required font must load from a declared local file")
        for i in indices:
            target=Path(cache)/f"{i:08d}.{suffix}"
            if valid(target): continue
            page.evaluate("""async t=>{
              for(const a of document.getAnimations()){a.pause();a.currentTime=t*1000;}
              await window.seek(t);
              for(const v of document.querySelectorAll('video')){
                v.pause(); if(v.dataset.start===undefined) continue;
                const time=Math.max(0,Math.min(Math.max(0,v.duration-.001),t-Number(v.dataset.start)+Number(v.dataset.sourceStart||0)));
                if(Math.abs(v.currentTime-time)>.001 || v.seeking) await new Promise((ok,bad)=>{const timer=setTimeout(()=>bad(Error('video seek timeout')),10000);v.addEventListener('seeked',()=>{clearTimeout(timer);ok()},{once:true});v.currentTime=time;});
              }
              await Promise.all([...document.images].map(x=>x.decode()));
              await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
            }""",i/fps)
            if failures: raise RuntimeError("; ".join(failures))
            temp=target.with_suffix(".part")
            opts={"type":"jpeg","quality":90} if preview else {"type":"png"}
            page.screenshot(path=str(temp),**opts)
            if not valid(temp): raise RuntimeError("invalid screenshot")
            if failures: raise RuntimeError("; ".join(failures))
            temp.replace(target)
        browser.close()

def disk_budget(sizes, frames, preview=False):
    # Allow peaks above the mean plus concurrent frame and lossless video data.
    typical = max(sum(sizes) / len(sizes), max(sizes) * .75)
    return int(typical * frames * (1.6 if preview else 3.5)) + (128 if preview else 512)*1024**2


def render_frames(html,audio,out,duration,scale=2,fps=30,workers=0,assets=(),preview=False,font_family=None,theme=None,intermediate=False):
    if not math.isfinite(duration) or duration<=0 or scale not in (.5,1,2) or fps!=30: raise ValueError("invalid capture spec")
    out=Path(out).resolve()
    out.parent.mkdir(parents=True,exist_ok=True)
    frames=math.ceil(duration*fps-1e-7)
    from playwright.sync_api import sync_playwright
    assets = tuple(assets)
    with sync_playwright() as pw:
        browser = launch_browser(pw.chromium)
        version = browser.version
        browser.close()
    key=fingerprint(html,assets,scale,fps,frames,preview,theme,version,font_family)
    cache=out.parent/".frames"/key
    cache.mkdir(parents=True,exist_ok=True)
    suffix = "jpg" if preview else "png"
    def check_space(required):
        if shutil.disk_usage(cache).free < required:
            raise OSError(f"Insufficient free space for frames and intermediates ({required} bytes needed)")
    check_space(128*1024**2)
    samples = sorted({round(i*(frames-1)/4) for i in range(5)})
    capture_chunk(html, cache, samples, scale, fps, preview, font_family, theme, assets)
    sizes = [(cache/f"{i:08d}.{suffix}").stat().st_size for i in samples]
    existing = sum(f.stat().st_size for f in cache.glob("*."+suffix))
    budget = disk_budget(sizes, frames, preview)
    check_space(max(budget-existing, budget//3))
    count=workers_for(workers)
    # At most two browsers; separate processes/ports handled by Playwright.
    chunks=[range(i*frames//count,(i+1)*frames//count) for i in range(count)]
    from playwright.sync_api import TimeoutError as BrowserTimeout
    for attempt in range(2):
        try:
            with concurrent.futures.ThreadPoolExecutor(max_workers=count) as pool:
                futures=[pool.submit(capture_chunk,html,cache,chunk,scale,fps,preview,font_family,theme,assets) for chunk in chunks if len(chunk)]
                for f in futures: f.result()
            break
        except (BrowserTimeout, TimeoutError):
            if attempt: raise
    suffix="jpg" if preview else "png"
    temp=out.with_name(out.stem+".part.mp4")
    args=["ffmpeg","-hide_banner","-loglevel","error","-y","-framerate",fps,"-i",cache/f"%08d.{suffix}"]
    if audio: args+=["-i",audio,"-map","0:v:0","-map","1:a:0","-af",f"apad,atrim=duration={frames/fps}","-c:a","aac","-b:a","192k","-ar","48000"]
    else: args+=["-an"]
    args+=["-frames:v",frames,"-t",f"{frames/fps:.9f}","-c:v","libx264","-preset","veryfast" if preview else "medium","-crf",23 if preview else (0 if intermediate else 17),"-threads","4","-pix_fmt","yuv420p","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-movflags","+faststart",temp]
    checked(args)
    temp.replace(out)
    if not preview:
        shutil.rmtree(cache)
    return out

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--html",required=True);p.add_argument("--audio");p.add_argument("--out",required=True);p.add_argument("--duration",type=float,required=True)
    p.add_argument("--scale",type=float,default=2);p.add_argument("--workers",type=int,default=0);p.add_argument("--preview",action="store_true");p.add_argument("--asset",action="append",default=[])
    a=p.parse_args()
    render_frames(a.html,a.audio,a.out,a.duration,a.scale,workers=a.workers,assets=a.asset,preview=a.preview)
