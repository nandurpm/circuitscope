#!/usr/bin/env python3
"""Burn CircuitScope English subtitles into a video. No SRT is ever delivered: the ASS file is a temporary internal artefact.

  python scripts/make_subtitles.py video_in.mp4 video_out.mp4 --cues cues.json [--theme light] [--auto-split] [--check-only] [--duration SECONDS]

cues.json: [{"start": 0.6, "end": 3.9, "text": "A motor converts electrical energy into motion."}, ...]
  * start/end are seconds on the FINAL video timeline and must come from the REAL supplied narration (not estimates).
  * text comes from the user's English translation (reference); verify technical terms before burning.
Standard (design/circuitscope_design.json): Inter Medium 46 px, dark-navy text on a subtle light box (adapted per theme for contrast),
max 2 lines, centred, bottom edge at y=1840 (user-approved bottom band), up to 0.12 s early with no fade-in.
"""
import argparse, difflib, json, math, shutil, subprocess, sys, tempfile, unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cs_design import load_design, theme_tokens, ass_style_line, resolve_font, strip_expression_tags

from PIL import ImageFont, Image


def fmt(t):
    cs = round(t * 100)
    h, cs = divmod(cs, 360000); m, cs = divmod(cs, 6000); s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def wrap2(text, font, max_w):
    """Greedy word wrap, then balanced if it needs two lines. Returns list of lines (may be >2 if too long)."""
    words = text.split()
    lines, cur = [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if font.getlength(t) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    if len(lines) == 2:
        best = min(range(1, len(words)), key=lambda i: max(font.getlength(" ".join(words[:i])), font.getlength(" ".join(words[i:]))))
        cand = [" ".join(words[:best]), " ".join(words[best:])]
        if all(font.getlength(l) <= max_w for l in cand):
            lines = cand
    return lines


def split_cue(cue, font, max_w):
    """Split an over-long cue at sentence/clause boundaries, timing by character share."""
    import re
    parts = [p.strip() for p in re.findall(r"[^.;:!?,]+[.;:!?,]?", cue["text"]) if p.strip()]
    out, buf = [], ""
    for p in parts:
        trial = (buf + " " + p).strip()
        if len(wrap2(trial, font, max_w)) <= 2:
            buf = trial
        else:
            if buf:
                out.append(buf)
            buf = p
    if buf:
        out.append(buf)
    total = sum(len(x) + 4 for x in out)
    res, t = [], cue["start"]
    for x in out:
        dur = (cue["end"] - cue["start"]) * (len(x) + 4) / total
        res.append({"start": round(t, 3), "end": round(t + dur, 3), "text": x})
        t += dur
    return res


def _norm_words(text):
    # Tamil vowel signs and other combining marks are part of the word, even
    # though Python's \w omits them. NFC also accepts equivalent spellings.
    words, word = [], []
    for ch in unicodedata.normalize("NFC", text.lower()):
        if ch.isalnum() or ch in "_'" or (word and unicodedata.category(ch).startswith("M")):
            word.append(ch)
        elif word:
            words.append("".join(word)); word = []
    if word:
        words.append("".join(word))
    return words


def check_script_words(script_text, cues):
    """Return problems if the cleaned subtitle words differ from the approved translation."""
    want = _norm_words(strip_expression_tags(script_text)[0])
    have = _norm_words(" ".join(strip_expression_tags(c["text"])[0] for c in sorted(cues, key=lambda c: c["start"])))
    if want == have:
        return []
    missing, extra = [], []
    for op, wa, wb, ha, hb in difflib.SequenceMatcher(None, want, have, autojunk=False).get_opcodes():
        if op in {"delete", "replace"}:
            missing.extend(want[wa:wb])
        if op in {"insert", "replace"}:
            extra.extend(have[ha:hb])
    problems = ["subtitle words differ from the approved script in timeline order"]
    if missing:
        problems.append(f"missing or out-of-order script words: {missing[:15]}")
    if extra:
        problems.append(f"extra or out-of-order subtitle words: {extra[:15]}")
    return problems


def validate_cue_bounds(cues, duration_s=None):
    """Validate cue structure and finite timeline bounds before wrapping or formatting."""
    if duration_s is not None and (not math.isfinite(duration_s) or duration_s <= 0):
        return ["subtitle duration must be a positive finite number"]
    if not isinstance(cues, list):
        return ["cues JSON must be an array"]
    problems = []
    for i, c in enumerate(cues):
        if not isinstance(c, dict) or not isinstance(c.get("text"), str):
            problems.append(f"cue {i}: expected an object with text"); continue
        a, b = c.get("start"), c.get("end")
        if any(type(t) not in (int, float) or abs(t) > sys.float_info.max / 100 or not math.isfinite(t) for t in (a, b)):
            problems.append(f"cue {i}: start and end must be finite numbers"); continue
        if a < 0:
            problems.append(f"cue {i}: start must be >= 0")
        if b <= a:
            problems.append(f"cue {i}: end <= start")
        if duration_s is not None and b > duration_s + 1e-6:
            problems.append(f"cue {i}: ends at {b:.3f}s beyond the video duration of {duration_s:.3f}s")
    return problems


def probe_video_duration(path):
    """Use the first video stream's duration, falling back to container metadata when absent."""
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
         "stream=duration:format=duration", "-of", "json", str(path)],
        check=True, capture_output=True, text=True,
    )
    info = json.loads(result.stdout)
    streams = info.get("streams", [])
    if not streams:
        raise ValueError("input has no video stream")
    for src in (streams[0], info.get("format", {})):
        try:
            seconds = float(src.get("duration"))
        except (TypeError, ValueError):
            continue
        if math.isfinite(seconds) and seconds > 0:
            return seconds
    raise ValueError("video duration is unavailable")


def build_ass(cues, theme, design, auto_split=False, *, duration_s=None):
    bounds = validate_cue_bounds(cues, duration_s)
    if bounds:
        return "", bounds, None
    L = design["layout"]; st = L["subtitle"]
    f = resolve_font("subtitle", "english", design)
    if not f["path"]:
        raise SystemExit("No Inter (or fallback) font found - install Inter. Subtitles not burned.")
    size = design["typography"]["english_subtitle"]["size_px"]
    font = ImageFont.truetype(f["path"], size)
    max_w = L["canvas"]["width"] - 2 * st["margin_h_px"] - 2 * st["box_padding_px"]
    problems, final = [], []
    clean = []
    for c in cues:
        t, rm = strip_expression_tags(c["text"])
        if rm:
            print(f"NOTE: expression tag(s) {rm} removed from subtitle at {c['start']:.2f}s (never shown on screen)", file=sys.stderr)
        if t:
            clean.append({**c, "text": t})
    cues = clean
    src_words = _norm_words(" ".join(c["text"] for c in sorted(cues, key=lambda c: c["start"])))
    last_end = 0.0
    for i, c in enumerate(sorted(cues, key=lambda c: c["start"])):
        if c["start"] < last_end - 0.001:
            problems.append(f"cue {i}: overlaps previous cue by {last_end - c['start']:.2f}s")
        last_end = c["end"]
        lines = wrap2(c["text"], font, max_w)
        if len(lines) > 2:
            if auto_split:
                for sc in split_cue(c, font, max_w):
                    final.append((sc["start"], sc["end"], wrap2(sc["text"], font, max_w)))
                continue
            problems.append(f"cue {i} needs {len(lines)} lines (max 2): '{c['text'][:50]}...' - shorten or use --auto-split")
            continue
        final.append((c["start"], c["end"], lines))
    for a, b, lines in final:
        if len(lines) > 2 or any(font.getlength(line) > max_w for line in lines):
            problems.append(f"cue at {a:.2f}s does not fit the two-line subtitle bottom band")
        if len(lines) == 2 and (b - a) < 1.0:
            problems.append(f"cue at {a:.2f}s is only {b - a:.2f}s long - too fast to read")
    out_words = _norm_words(" ".join(" ".join(l) for _, _, l in final))
    if out_words != src_words:
        lost = [w for w in src_words if w not in out_words]
        problems.append(f"subtitle words lost or changed while wrapping/splitting: {lost[:10] or 'order changed'}")
    W, H = L["canvas"]["width"], L["canvas"]["height"]
    hdr = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "ScaledBorderAndShadow: yes", "",
           "[V4+ Styles]", "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
           ass_style_line(theme, design, font_family=f['family'] if f['fallback'] else None), "", "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    # Show each cue slightly BEFORE its first word is heard and with no fade-in, so the first word of every sentence is
    # never hidden; no fade-out either.
    early, ev, prev_end = 0.12, [], 0.0
    for a, b, lines in final:
        a2 = max(0.0, a - early, min(prev_end, a))
        ev.append(f"Dialogue: 0,{fmt(a2)},{fmt(b)},CS,,0,0,0,," + "\\N".join(l.replace('{', '(').replace('}', ')') for l in lines))
        prev_end = b
    return "\n".join(hdr + ev) + "\n", problems, f


def verify_rendered_bounds(ass, font, design):
    """Render each distinct cue on a black native-size frame and measure actual libass pixels."""
    events = [line for line in ass.splitlines() if line.startswith("Dialogue:")]
    if not events:
        return ["No subtitle events to verify"]
    header = "\n".join(line for line in ass.splitlines() if not line.startswith("Dialogue:"))
    # One frame per cue at integer seconds; move events only in this QA fixture.
    qa_events = []
    for i, line in enumerate(events):
        fields = line.split(",", 9)
        fields[1], fields[2] = fmt(i), fmt(i+0.9)
        qa_events.append(",".join(fields))
    layout = design["layout"]
    W,H = layout["canvas"]["width"],layout["canvas"]["height"]
    x0 = layout["subtitle"]["margin_h_px"]
    y0,y1 = layout["subtitle_zone_y"]
    problems = []
    with tempfile.TemporaryDirectory(prefix="cs_sub_bounds_") as td:
        path = Path(td)
        (path/"qa.ass").write_text(header+"\n"+"\n".join(qa_events)+"\n", encoding="utf-8")
        (path/"fonts").mkdir()
        shutil.copy2(font["path"], path/"fonts"/Path(font["path"]).name)
        cmd = ["ffmpeg","-v","error","-f","lavfi","-i",f"color=black:s={W}x{H}:r=1:d={len(events)}",
               "-vf","ass=qa.ass:fontsdir=fonts","-pix_fmt","rgb24","-threads","1","-f","rawvideo","-"]
        with subprocess.Popen(cmd,cwd=td,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL) as proc:
            for i in range(len(events)):
                raw = proc.stdout.read(W*H*3)
                if len(raw) != W*H*3:
                    problems.append("Could not render subtitle bounds fixture")
                    break
                bbox = Image.frombytes("RGB",(W,H),raw).getbbox()
                if bbox is None:
                    problems.append(f"Cue {i+1} rendered no visible pixels")
                elif bbox[0]<x0 or bbox[2]>W-x0 or bbox[1]<y0 or bbox[3]>y1:
                    problems.append(f"Cue {i+1} rendered outside approved band: {bbox}; split cue or adjust type")
            proc.stdout.close()
            if proc.wait():
                problems.append("Subtitle bounds renderer failed")
    return problems

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lossless-intermediate", action="store_true", help="Use lossless H.264 before a subsequent final encode")
    ap.add_argument("inp"); ap.add_argument("out"); ap.add_argument("--cues", required=True)
    ap.add_argument("--theme", default=None); ap.add_argument("--auto-split", action="store_true"); ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--script", help="English script/translation text file: cleaned words must match the cues in timeline order")
    ap.add_argument("--duration", type=float, help="Expected video duration in seconds (optional for check-only; renders also check the actual input duration)")
    a = ap.parse_args()
    d = load_design()
    th = theme_tokens(a.theme, d)
    duration = a.duration
    if duration is not None and (not math.isfinite(duration) or duration <= 0):
        ap.error("--duration must be a positive finite number")
    try:
        if not a.check_only:
            if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
                ap.error("ffmpeg and ffprobe are required to check and burn subtitles")
            actual_duration = probe_video_duration(a.inp)
            duration = min(duration, actual_duration) if duration is not None else actual_duration
        cues = json.loads(Path(a.cues).read_text(encoding="utf-8"))
        ass, problems, font = build_ass(cues, th["name"], d, a.auto_split, duration_s=duration)
        if not a.check_only and not problems:
            problems.extend(verify_rendered_bounds(ass, font, d))
        if a.script and font is not None:
            problems.extend(check_script_words(Path(a.script).read_text(encoding="utf-8"), cues))
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        ap.error(f"unable to validate subtitles: {exc}")
    for p in problems:
        print("PROBLEM:", p, file=sys.stderr)
    if problems:
        sys.exit(2)
    if a.check_only:
        print(f"OK: {len(cues)} cues valid (theme {th['name']}, font {font['family']})"); return
    ex = d["export"]
    with tempfile.TemporaryDirectory(prefix="cs_subs_") as td:
        ass_path = Path(td) / "subs.ass"
        ass_path.write_text(ass, encoding="utf-8")
        fontsdir = str(Path(font["path"]).parent)
        esc = lambda s: s.replace("\\", "/").replace(":", "\\:").replace("'", "\\'")
        vf = f"ass='{esc(str(ass_path))}':fontsdir='{esc(fontsdir)}'"
        cmd = ["ffmpeg", "-y", "-v", "error", "-i", a.inp, "-vf", vf, "-c:v", "libx264", "-crf", "0" if a.lossless_intermediate else str(ex["x264"]["crf"]), "-preset", ex["x264"]["preset"],
               "-pix_fmt", ex["pix_fmt"], "-r", str(ex["fps"]), "-c:a", "copy", "-movflags", "+faststart", a.out]
        subprocess.run(cmd, check=True)
    print(f"burned {len(cues)} subtitle cues -> {a.out}  (temporary ASS removed; no SRT delivered)")


if __name__ == "__main__":
    main()
