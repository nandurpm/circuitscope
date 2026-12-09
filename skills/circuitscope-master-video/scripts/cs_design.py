#!/usr/bin/env python3
"""CircuitScope central design system loader (Version 4).

Single source of truth for theme tokens, typography, safe areas, subtitle/cover layout, audio and export standards.
Import it from other scripts (`from cs_design import load_design, theme_tokens, ...`) or use the CLI:

  python scripts/cs_design.py theme --prompt "how a laser diode works"      # pick a theme + reason
  python scripts/cs_design.py theme --theme dark_cinematic                  # explicit request
  python scripts/cs_design.py plan --narration-seconds 41.7                 # narration-driven timeline
  python scripts/cs_design.py fonts                                         # resolve Inter / Noto Sans Tamil
  python scripts/cs_design.py audit                                         # self-check tokens + contrast
"""
import argparse, json, re, shutil, subprocess, sys, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DESIGN_PATH = ROOT / "design" / "circuitscope_design.json"

_cache = {}


def load_design(path=None):
    p = Path(path) if path else DESIGN_PATH
    if p not in _cache:
        _cache[p] = json.loads(p.read_text(encoding="utf-8"))
    return _cache[p]


# ------------------------------------------------------------------ colour helpers
def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb_to_ass(h, alpha=0.0):
    """#RRGGBB -> libass &HAABBGGRR (alpha 0 = opaque, 1 = transparent)."""
    r, g, b = hex_to_rgb(h)
    a = max(0, min(255, round(alpha * 255)))
    return f"&H{a:02X}{b:02X}{g:02X}{r:02X}"


def _lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(h):
    r, g, b = hex_to_rgb(h)
    return 0.2126 * _lin(r) + 0.7152 * _lin(g) + 0.0722 * _lin(b)


def contrast_ratio(a, b):
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


# ------------------------------------------------------------------ themes
def theme_names(design=None):
    return list((design or load_design())["themes"])


def theme_tokens(name=None, design=None):
    d = design or load_design()
    name = name or d["default_theme"]
    if name not in d["themes"]:
        raise KeyError(f"unknown theme '{name}'. available: {', '.join(d['themes'])}")
    t = dict(d["themes"][name])
    t["name"] = name
    return t


_ALIASES = {
    "dark": "dark_cinematic", "dark mode": "dark_cinematic", "dark_mode": "dark_cinematic", "cinematic dark": "dark_cinematic",
    "low light": "lab_lowlight", "low-light": "lab_lowlight", "lab": "lab_lowlight", "factory": "industrial",
    "optical": "optical_dark", "laser": "optical_dark", "arc": "arc_dark", "ir": "infrared_uv", "uv": "infrared_uv",
    "data center": "datacentre", "data centre": "datacentre", "outer space": "space", "sea": "underwater",
    "daylight": "light", "light mode": "light", "white": "light",
}


def resolve_theme(prompt_text="", explicit=None, design=None):
    """Return (theme_name, reason). Explicit request > subject cue > light default."""
    d = design or load_design()
    if explicit:
        key = explicit.strip().lower()
        key = _ALIASES.get(key, key)
        if key in d["themes"]:
            return key, f"explicit request: '{explicit}'"
        raise KeyError(f"unknown theme '{explicit}'")
    text = (prompt_text or "").lower()
    # explicit theme words in the prompt
    for phrase, theme in _ALIASES.items():
        if phrase in ("white", "daylight", "light mode") and phrase in text:
            return "light", f"prompt asks for '{phrase}'"
    m = re.search(r"(dark[ -](mode|theme|background)|cinematic dark|low[- ]key lighting)", text)
    if m:
        return "dark_cinematic", f"prompt asks for '{m.group(0)}'"
    for theme, cues in d["theme_selection"]["auto_cues"].items():
        if theme == "dark":
            continue
        for cue in cues:
            if re.search(r"\b" + re.escape(cue) + r"\b", text):
                return theme, f"subject requires realistic '{theme}' environment (cue: '{cue}')"
    return d["default_theme"], "default CircuitScope light mode"


def is_light(name, design=None):
    t = theme_tokens(name, design)
    return luminance(t["bg_primary"]) > 0.45


# ------------------------------------------------------------------ fonts
def _fc_match(family, style=None):
    if not shutil.which("fc-match"):
        return None
    pat = family + (f":style={style}" if style else "")
    try:
        out = subprocess.run(["fc-match", "-f", "%{family}|%{style}|%{file}", pat], capture_output=True, text=True, timeout=10).stdout
    except Exception:
        return None
    if not out:
        return None
    fam, sty, path = (out.split("|") + ["", "", ""])[:3]
    if family.lower().split()[0] not in fam.lower():
        return None
    return path if Path(path).exists() else None


def _search_font_files(patterns):
    roots = [Path(p) for p in ("/usr/share/fonts", "/usr/local/share/fonts", str(Path.home() / ".fonts"),
                               str(Path.home() / ".local/share/fonts"), "/Library/Fonts", str(Path.home() / "Library/Fonts"),
                               "C:/Windows/Fonts", str(ROOT / "assets/fonts"))]
    for r in roots:
        if not r.exists():
            continue
        for pat in patterns:
            hit = next(iter(sorted(r.rglob(pat))), None)
            if hit:
                return str(hit)
    return None


def resolve_font(role, script="english", design=None):
    """role: title|label|subtitle|tamil_title|tamil_body. Returns {'path','family','fallback':bool,'note'}.
    Never raises: returns path=None if nothing suitable exists, so the caller can report the limitation."""
    d = design or load_design()
    ty = d["typography"]
    if script == "tamil" or role.startswith("tamil"):
        want = [("Noto Sans Tamil", "Bold" if role != "tamil_body" else "Regular", ["NotoSansTamil-Bold*.ttf", "NotoSansTamil*Bold*.ttf", "NotoSansTamil-VariableFont*.ttf", "NotoSansTamil*.ttf"])]
        for fam in ty["fallbacks"]["tamil"][1:]:
            want.append((fam, "Bold", [fam.replace(" ", "") + "*.ttf", fam.replace(" ", "") + "*.otf", fam.replace(" ", "-") + "*.ttf"]))
        primary = "Noto Sans Tamil"
    else:
        weight = {"title": "Bold", "label": "SemiBold", "subtitle": "Medium"}.get(role, "Medium")
        want = [("Inter", weight, [f"Inter-{weight}.*", f"Inter_*-{weight}.*", f"Inter*{weight}.ttf", "Inter*Variable*.ttf", "Inter*.ttf", "Inter*.otf"])]
        for fam in ty["fallbacks"]["english"][1:]:
            want.append((fam, "Bold" if weight == "Bold" else "Regular", [fam.replace(" ", "") + "*.ttf", fam.replace(" ", "-") + "*.ttf"]))
        primary = "Inter"
    for fam, style, pats in want:
        p = _fc_match(fam, style) or _search_font_files(pats)
        if p:
            return {"path": p, "family": fam, "fallback": fam != primary, "note": "" if fam == primary else f"{primary} not found; using {fam}"}
    return {"path": None, "family": None, "fallback": True, "note": f"no usable {primary} or fallback font found - install {primary}"}


def tamil_font_has_glyphs(font_path, text):
    """True if every character of `text` has a glyph in the font (cmap check via fontTools)."""
    try:
        from fontTools.ttLib import TTFont
    except ImportError:
        return None
    f = TTFont(font_path, fontNumber=0, lazy=True)
    cmap = f.getBestCmap() or {}
    return [c for c in set(text) if not c.isspace() and ord(c) not in cmap]


# ------------------------------------------------------------------ subtitles
def ass_style_line(theme=None, design=None, name="CS", font_family=None):
    """libass Style line implementing the CircuitScope subtitle standard (2 lines max, boxed, bottom edge at y=1840)."""
    d = design or load_design()
    t = theme_tokens(theme, d)
    L = d["layout"]
    st = L["subtitle"]
    ty = d["typography"]["english_subtitle"]
    text_c = t["subtitle"]["text"]
    box_c = t["subtitle"]["box"]
    alpha = 1 - t["subtitle"]["box_alpha"]
    margin_v = L["canvas"]["height"] - st["bottom_edge_y"] + st["box_padding_px"] + 2  # libass rasterization guard
    # BorderStyle=3: opaque box drawn with OutlineColour; Outline = box padding
    fields = dict(Name=name, Fontname=font_family or f"{ty['family']} {ty['weight']}", Fontsize=ty["size_px"], PrimaryColour=rgb_to_ass(text_c),
                  SecondaryColour=rgb_to_ass(text_c), OutlineColour=rgb_to_ass(box_c, alpha), BackColour=rgb_to_ass(box_c, alpha),
                  Bold=0, Italic=0, Underline=0, StrikeOut=0, ScaleX=100, ScaleY=100, Spacing=0, Angle=0, BorderStyle=3,
                  Outline=st["box_padding_px"], Shadow=0, Alignment=2, MarginL=st["margin_h_px"] + st["box_padding_px"], MarginR=st["margin_h_px"] + st["box_padding_px"],
                  MarginV=margin_v, Encoding=1)
    return "Style: " + ",".join(str(v) for v in fields.values())


# ------------------------------------------------------------------ timeline planning
def plan_timeline(narration_s, lead_in_s=0.4, tail_s=0.6, design=None, *, max_duration_s=None):
    """Narration determines duration; an explicit optional cap includes the outro."""
    d = design or load_design()
    cap = max_duration_s
    if not all(math.isfinite(x) for x in (narration_s, lead_in_s, tail_s)) or narration_s <= 0 or lead_in_s < 0 or tail_s < d["outro"]["overlap_s"]:
        raise ValueError("Positive finite narration, nonnegative lead-in and tail covering the outro overlap required")
    if cap is not None and (not math.isfinite(cap) or cap <= 0):
        raise ValueError("Explicit maximum duration must be positive and finite")
    outro_net = d["outro"]["net_added_s"]
    main = lead_in_s + narration_s + tail_s
    total = main + outro_net
    fits = cap is None or total <= cap + 1e-6
    max_narration = None if cap is None else cap - outro_net - lead_in_s - tail_s
    scale = main / 48.0
    segs = []
    for s in d["story_pattern"]["segments"]:
        if s["id"] == "outro":
            continue
        segs.append({"id": s["id"], "goal": s["goal"], "start": round(s["start"] * scale, 2), "end": round(min(s["end"] * scale, main), 2)})
    segs.append({"id": "outro", "goal": "CircuitScope signature outro", "start": round(main - d["outro"]["overlap_s"], 2), "end": round(total, 2)})
    return {"narration_s": round(narration_s, 3), "lead_in_s": lead_in_s, "tail_s": tail_s, "main_s": round(main, 3), "outro_net_s": outro_net,
            "total_s": round(total, 3), "cap_s": cap, "fits": fits, "max_narration_s": None if max_narration is None else round(max_narration, 3), "segments": segs,
            "action_if_not_fit": None if fits else "REPORT to the user: narration exceeds the explicitly requested maximum including the outro. Do not cut, speed up or trim the narration without approval."}


# ------------------------------------------------------------------ expression tags (never shown on screen)
EXPRESSION_WORDS = ("curious|amazed|amazing|excited|surprised|shocked|whisper|whispers|whispering|laugh|laughs|laughing|sigh|sighs|gasp|gasps|"
                    "calm|serious|thoughtful|cheerful|dramatic|energetic|enthusiastic|happy|sad|angry|wonder|wondering|pause|pauses|"
                    "short pause|long pause|beat|softly|loudly|slowly|quickly|intrigued|confident|playful|mysterious|emotional|warm|friendly|tense|relieved")
_EXPR_BRACKET = re.compile(r"[\[\(<{\*]\s*(?:" + EXPRESSION_WORDS + r")(?:[\s,/&-]+(?:" + EXPRESSION_WORDS + r"|and))*\s*[\]\)>}\*]", re.I)
_EXPR_LEAD = re.compile(r"^\s*(?:" + EXPRESSION_WORDS + r")\s*:\s*", re.I)  # only the explicit "Excited: ..." label form


def strip_expression_tags(text):
    """Remove delivery/expression tags such as [curious], (amazed), <excited>, *laughs*, 'Curious: ...' from text that
    will be shown on screen (subtitles, titles, labels, cover). Returns (clean_text, [removed items])."""
    removed = []
    def grab(m):
        removed.append(m.group(0).strip()); return " "
    t = _EXPR_BRACKET.sub(grab, text or "")
    m = _EXPR_LEAD.match(t)
    if m:
        removed.append(m.group(0).strip()); t = t[m.end():]
    # NOTE: bare words (e.g. "Amazing.", "Slowly...") are never removed: they may be real narration. Only explicit
    # bracket/asterisk/angle tags and "Label:" prefixes are treated as expression tags.
    t = re.sub(r"[ \t]{2,}", " ", t).strip()
    return t, removed


# ------------------------------------------------------------------ narration edge check (clipped first/last word)
def narration_edge_check(path, window_ms=25, thresh_db=-45.0):
    """Detect narration files whose first/last samples are already loud, i.e. the first or last word was cut when the file was
    exported. We never edit the file; we only warn so the user can re-export it. Returns a list of warning strings."""
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True)
    if r.returncode != 0 or not r.stdout:
        return [f"could not decode {path} for the edge check"]
    x = np.frombuffer(r.stdout, dtype=np.int16).astype(np.float64) / 32768.0
    n = int(16000 * window_ms / 1000)
    if len(x) < 4 * n:
        return []
    def db(seg):
        return 20 * np.log10(max(float(np.sqrt(np.mean(seg ** 2))), 1e-9))
    w = []
    if db(x[:n]) > thresh_db:
        w.append(f"narration starts abruptly ({db(x[:n]):.0f} dBFS in the first {window_ms} ms): the first word may already be clipped in the supplied file. "
                 "Ask the user to re-export it with a short silent lead-in (about 0.3 s). The audio is NOT edited by the skill.")
    if db(x[-n:]) > thresh_db:
        w.append(f"narration ends abruptly ({db(x[-n:]):.0f} dBFS in the last {window_ms} ms): the last word may be clipped in the supplied file. "
                 "Ask the user to re-export it with a short silent tail.")
    return w


def probe_audio_seconds(path):
    """Measure decoded PCM duration, including the supplied silence but excluding MP3 encoder padding."""
    cmd = ["ffmpeg","-v","error","-i",str(path),"-map","0:a:0","-vn","-ac","1","-ar","48000","-f","s16le","-"]
    with subprocess.Popen(cmd,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL) as proc:
        size = 0
        for chunk in iter(lambda:proc.stdout.read(65536),b""):
            size += len(chunk)
        proc.stdout.close()
        if proc.wait() or not size or size % 2:
            raise ValueError(f"Cannot decode audio duration: {path}")
    return size / (48000*2)



def _decode_mono(path, sr=16000):
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"], capture_output=True)
    if r.returncode or not r.stdout:
        raise ValueError(f"Cannot decode audio: {path}")
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float64) / 32768.0


def verify_narration_in_output(src, final, lead_s, sr=16000):
    """Compare the first 150 ms of EVERY sentence/phrase of the supplied narration with the same moment in the finished
    video. A sentence start that is quieter in the output than in the source (cut, ducked or limited) is reported.
    Phrase onsets = sound after a pause of >= 0.25 s below -42 dB. Returns a list of warning strings."""
    import numpy as np
    s, o = _decode_mono(src, sr), _decode_mono(final, sr)
    hop = int(0.01 * sr)
    n = len(s) // hop
    env = np.array([20 * np.log10(max(float(np.sqrt(np.mean(s[i * hop:(i + 1) * hop] ** 2))), 1e-9)) for i in range(n)])
    onsets, quiet = [], 99
    for i, v in enumerate(env):
        if v > -42:
            if quiet >= 25 or i == 0:
                onsets.append(i)
            quiet = 0
        else:
            quiet += 1
    def rms(a):
        return 20 * np.log10(max(float(np.sqrt(np.mean(a ** 2))) if len(a) else 0.0, 1e-9))
    warns, win = [], int(0.15 * sr)
    offset = round(lead_s * sr)
    if len(o) < offset + len(s) - int(0.035 * sr):
        warns.append("Output audio ends before the original narration is complete")
    if not onsets:
        warns.append("No audible narration phrase detected")
    # Compare every voiced half-second, not just the onsets. Correlation is
    # insensitive to linear gain but detects replacement or missing speech.
    block = int(0.5 * sr)
    for a in range(0, len(s), block):
        src_block = s[a:a+block]
        if len(src_block) < int(0.05 * sr) or rms(src_block) < -42:
            continue
        dst_block = o[offset+a:offset+a+len(src_block)]
        if len(dst_block) != len(src_block):
            warns.append(f"Narration missing at {a/sr:.2f}s")
            continue
        norm = np.linalg.norm(src_block) * np.linalg.norm(dst_block)
        similarity = float(np.dot(src_block, dst_block)/norm) if norm > 0 else 0.0
        if similarity < 0.70:
            warns.append(f"Narration waveform mismatch at {a/sr:.2f}s (correlation {similarity:.2f})")
    for i in onsets:
        a = i * hop; b = a + win
        oa = int((i * 0.01 + lead_s) * sr)
        b = min(b, len(s))
        if oa + (b-a) > len(o):
            warns.append(f"Missing output phrase at {i*0.01:.2f}s")
            continue
        d = rms(o[oa:oa + (b-a)]) - rms(s[a:b])
        if d < -2.5:
            warns.append(f"phrase starting at {i * 0.01:.2f}s of the narration is {abs(d):.1f} dB quieter in the video (start may be cut or ducked)")
    return warns, len(onsets)


# ------------------------------------------------------------------ audit
def audit(design=None):
    d = design or load_design()
    errs, notes = [], []
    if d["default_theme"] != "light":
        errs.append("default_theme must be 'light'")
    lt = d["themes"]["light"]
    for k, v in {"bg_primary": "#FFFFFF", "bg_secondary": "#F8FAFC", "surface": "#E2E8F0", "text": "#0F172A", "accent_technical": "#2563EB", "accent_brand": "#059669"}.items():
        if lt[k].upper() != v:
            errs.append(f"light.{k} must be {v}, found {lt[k]}")
    for name, t in d["themes"].items():
        for k in ("bg_primary", "bg_secondary", "surface", "text", "accent_technical", "accent_brand", "subtitle", "lighting", "outro_bg"):
            if k not in t:
                errs.append(f"{name}: missing {k}")
        if "subtitle" in t:
            cr = contrast_ratio(t["subtitle"]["text"], t["subtitle"]["box"])
            if cr < 7:
                errs.append(f"{name}: subtitle contrast {cr:.1f}:1 < 7:1")
        if name in ("light", "industrial", "datacentre", "outdoor"):
            if contrast_ratio(t["text"], t["bg_primary"]) < 4.5:
                errs.append(f"{name}: text/background contrast < 4.5:1")
    cv = d["cover"]
    if (cv["width"], cv["height"]) != (1080, 1920):
        errs.append("cover must be 1080x1920")
    ex = d["export"]
    if (ex["width"], ex["height"], ex["fps"], ex["audio_sample_rate_hz"]) != (1080, 1920, 30, 48000) or ex["max_duration_s"] is not None:
        errs.append("export spec mismatch")
    lay = d["layout"]
    if lay["subtitle_zone_y"] != [1720, 1840] or lay["subtitle"]["bottom_edge_y"] != 1840 or lay["subtitle"]["margin_h_px"] != 90:
        errs.append("subtitle must use the approved bottom band")
    segs = d["story_pattern"]["segments"]
    if segs[0]["start"] != 0 or segs[-1]["end"] != 50:
        errs.append("story pattern must span 0-50 s")
    for i in range(len(segs) - 1):
        if segs[i]["end"] != segs[i + 1]["start"]:
            errs.append(f"story pattern gap between {segs[i]['id']} and {segs[i + 1]['id']}")
    notes.append(f"{len(d['themes'])} themes, default={d['default_theme']}")
    return errs, notes


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    t = sub.add_parser("theme"); t.add_argument("--prompt", default=""); t.add_argument("--theme")
    p = sub.add_parser("plan"); p.add_argument("--narration-seconds", type=float); p.add_argument("--narration"); p.add_argument("--lead-in", type=float, default=0.4); p.add_argument("--tail", type=float, default=0.6); p.add_argument("--max-duration", type=float)
    n = sub.add_parser("narration"); n.add_argument("file")
    n.add_argument("--text", default="", help="optional script/subtitle text to scan for expression tags")
    v = sub.add_parser("verify"); v.add_argument("src"); v.add_argument("video"); v.add_argument("--lead-in", type=float, default=0.4)
    sub.add_parser("fonts")
    sub.add_parser("audit")
    a = ap.parse_args()
    if a.cmd == "theme":
        name, why = resolve_theme(a.prompt, a.theme)
        print(json.dumps({"theme": name, "reason": why, "tokens": theme_tokens(name)}, indent=2))
    elif a.cmd == "plan":
        sec = a.narration_seconds if a.narration_seconds is not None else probe_audio_seconds(a.narration)
        r = plan_timeline(sec, a.lead_in, a.tail, max_duration_s=a.max_duration)
        print(json.dumps(r, indent=2))
        sys.exit(0 if r["fits"] else 3)
    elif a.cmd == "narration":
        w = narration_edge_check(a.file)
        for x in w: print("WARNING:", x)
        if a.text:
            t, rm = strip_expression_tags(a.text)
            print("expression tags found:", rm if rm else "none")
        sec = probe_audio_seconds(a.file); r = plan_timeline(sec)
        print(f"duration {sec:.2f}s; planned total {r['total_s']}s (no default cap)")
        if not w: print("OK: no clipped start/end detected")
    elif a.cmd == "verify":
        w, n = verify_narration_in_output(a.src, a.video, a.lead_in)
        for x in w: print("WARNING:", x)
        print(f"checked {n} phrase starts: " + ("OK, none cut or ducked" if not w else f"{len(w)} problem(s)"))
        sys.exit(1 if w else 0)
    elif a.cmd == "fonts":
        res = {r: resolve_font(r) for r in ("title", "label", "subtitle")}
        res["tamil"] = resolve_font("tamil_title", "tamil")
        print(json.dumps(res, indent=2))
        sys.exit(0 if all(v["path"] for v in res.values()) else 1)
    elif a.cmd == "audit":
        errs, notes = audit()
        for n in notes:
            print("note:", n)
        for e in errs:
            print("ERROR:", e)
        print("PASS" if not errs else "FAIL")
        sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
