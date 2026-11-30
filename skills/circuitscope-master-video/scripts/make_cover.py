#!/usr/bin/env python3
"""CircuitScope bilingual (Tamil + English) Reel cover, 1080x1920 PNG, font-rendered text only.

  python scripts/make_cover.py --headline-ta "மோட்டார் எப்படி வேலை செய்கிறது?" \
      --title-en "How an Induction Motor Works" --hero frames/hero_render.png \
      --out CircuitScope_Induction_Motor_Cover.png [--theme light]

* Tamil: Noto Sans Tamil (font-rendered with Pillow + libraqm for correct conjunct shaping). Never AI lettering.
* English: Inter Bold.  Official logo is placed unmodified (uniformly scaled, never cropped/recoloured).
* --hero must be a subject-specific photorealistic render / frame. Without it the script refuses unless --allow-no-hero.
* Tamil text is verified (script, NFC, glyph coverage, shaping engine) BEFORE export; export aborts on any failure.
"""
import argparse, json, sys, unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cs_design import strip_expression_tags, ROOT, load_design, theme_tokens, resolve_font, hex_to_rgb, tamil_font_has_glyphs, is_light

from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, features

TAMIL_RANGE = (0x0B80, 0x0BFF)
ALLOWED_PUNCT = set(" .,!?:;-–—'\"()%/&+0123456789‌‍")
VIRAMA = "்"
DEPENDENT = [chr(c) for c in list(range(0x0BBE, 0x0BC3)) + list(range(0x0BC6, 0x0BC9)) + list(range(0x0BCA, 0x0BCE)) + [0x0BD7, 0x0B82, 0x0BCD]]


def verify_tamil(text, font_path):
    """Return (errors, warnings). Verifies script, normalisation, dependent-sign placement and glyph coverage."""
    errs, warns = [], []
    if not text.strip():
        errs.append("Tamil headline is empty - a Tamil-only/bilingual cover requires a Tamil headline")
        return errs, warns
    if unicodedata.normalize("NFC", text) != text:
        errs.append("Tamil text is not NFC-normalised")
    tamil_chars = 0
    prev = " "
    for i, ch in enumerate(text):
        cp = ord(ch)
        if TAMIL_RANGE[0] <= cp <= TAMIL_RANGE[1]:
            tamil_chars += 1
            if ch in DEPENDENT and (prev.isspace() or not (TAMIL_RANGE[0] <= ord(prev) <= TAMIL_RANGE[1])):
                errs.append(f"dependent vowel sign/virama U+{cp:04X} at index {i} has no base consonant (broken Tamil text)")
        elif ch not in ALLOWED_PUNCT and not ch.isascii():
            warns.append(f"non-Tamil character '{ch}' (U+{cp:04X}) in headline")
        elif ch.isalpha() and ch.isascii():
            warns.append(f"Latin letter '{ch}' inside the Tamil headline (acceptable only for unit/brand terms like VFD, PLC)")
        prev = ch
    if tamil_chars == 0:
        errs.append("headline contains no Tamil characters")
    if "்்" in text:
        errs.append("double virama")
    if font_path:
        missing = tamil_font_has_glyphs(font_path, text)
        if missing:
            errs.append("font lacks glyphs for: " + " ".join(f"{c}(U+{ord(c):04X})" for c in missing))
    else:
        errs.append("no Tamil-capable font available - install Noto Sans Tamil")
    if not features.check("raqm"):
        errs.append("Pillow lacks libraqm: Tamil conjunct shaping would be wrong. Install Pillow with raqm (pip install pillow; apt install libraqm0)")
    return errs, warns


def tfont(path, size, lang=None):
    kw = {"layout_engine": ImageFont.Layout.RAQM} if features.check("raqm") else {}
    return ImageFont.truetype(path, size, **kw)


def text_w(font, s, lang=None):
    try:
        return font.getlength(s, language=lang) if lang else font.getlength(s)
    except TypeError:
        return font.getlength(s)


def wrap_fit(text, font_path, max_w, max_lines, start, minimum, lang=None):
    """Largest size (start..minimum) that fits `text` into <= max_lines lines of max_w. Honors explicit \\n."""
    manual = text.split("\n")
    for size in range(start, minimum - 1, -4):
        f = tfont(font_path, size)
        lines = []
        for part in manual:
            cur = ""
            for w in part.split():
                trial = (cur + " " + w).strip()
                if text_w(f, trial, lang) <= max_w or not cur:
                    cur = trial
                else:
                    lines.append(cur)
                    cur = w
            if cur:
                lines.append(cur)
        if len(lines) <= max_lines and all(text_w(f, l, lang) <= max_w for l in lines):
            if len(lines) == 2 and len(manual) == 1:           # balance two lines (avoid one-word orphans)
                words = text.split()
                best = min(range(1, len(words)), key=lambda i: max(text_w(f, " ".join(words[:i]), lang), text_w(f, " ".join(words[i:]), lang)), default=None)
                if best:
                    cand = [" ".join(words[:best]), " ".join(words[best:])]
                    if all(text_w(f, l, lang) <= max_w for l in cand):
                        lines = cand
            return f, lines, size
    return None, None, None     # does not fit: caller must report, never overflow silently


def vgradient(w, h, top, bottom):
    base = Image.new("RGB", (w, h), top)
    ov = Image.new("RGB", (w, h), bottom)
    mask = Image.linear_gradient("L").resize((w, h))
    return Image.composite(ov, base, mask)


def draw_background(theme, w, h):
    t = theme
    im = vgradient(w, h, hex_to_rgb(t["bg_primary"]), hex_to_rgb(t["bg_secondary"]))
    d = ImageDraw.Draw(im, "RGBA")
    gl = hex_to_rgb(t["grid_line"]) + (110,)
    for x in range(0, w, 60):
        d.line([(x, 0), (x, h)], fill=gl, width=1)
    for y in range(0, h, 60):
        d.line([(0, y), (w, y)], fill=gl, width=1)
    return im


def rounded_mask(size, r):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=r, fill=255)
    return m


def place_logo(canvas, logo_path, theme, light, cx, circle_top, circle_d):
    """Official logo, uniformly scaled, never cropped. Circle in the asset spans ~[0.065..0.93]W x [0.208..0.791]H."""
    logo = Image.open(logo_path).convert("RGB")
    lw, lh = logo.size
    circle_h_frac = (1215 - 320) / 1536.0      # measured on the shipped asset
    H = int(circle_d / circle_h_frac)
    W = int(lw * H / lh)
    logo = logo.resize((W, H), Image.Resampling.LANCZOS)
    x = int(cx - W / 2)
    y = int(circle_top - 320 / 1536.0 * H)
    if light:
        # multiply: the asset's white field becomes transparent on light backgrounds; ink and orange are untouched
        region = canvas.crop((x, y, x + W, y + H))
        canvas.paste(ImageChops.multiply(region, logo), (x, y))
    else:
        card = Image.new("RGBA", (W, H), (255, 255, 255, 255))
        card.paste(logo, (0, 0))
        mask = rounded_mask((W, H), 40)
        canvas.paste(card.convert("RGB"), (x, y), mask)
    return (x, y, W, H)


def build(args):
    d = load_design()
    cv = d["cover"]
    W, Hh = cv["width"], cv["height"]
    th = theme_tokens(args.theme, d)
    light = is_light(th["name"], d)
    en_font = resolve_font("title", "english", d)
    ta_font = resolve_font("tamil_title", "tamil", d)
    report = {"theme": th["name"], "english_font": en_font, "tamil_font": ta_font, "warnings": [], "errors": []}

    args.headline_ta, _rm1 = strip_expression_tags(args.headline_ta.replace("\\n", "\n"))
    args.title_en, _rm2 = strip_expression_tags(args.title_en)
    if _rm1 or _rm2:
        print(f"NOTE: expression tag(s) {_rm1 + _rm2} removed from cover text", file=sys.stderr)
    headline = unicodedata.normalize("NFC", args.headline_ta.replace("\\n", "\n"))
    errs, warns = verify_tamil(headline, ta_font["path"])
    report["warnings"] += warns
    report["errors"] += errs
    if not en_font["path"]:
        report["errors"].append("no Inter/fallback English font available")
    if not args.title_en.strip():
        report["errors"].append("English technical title is required (never an English-only or Tamil-only cover)")
    max_ch = cv["tamil_headline"]["max_chars_per_line"] * cv["tamil_headline"]["max_lines"]
    if len(headline.replace("\n", " ")) > max_ch + 6:
        report["warnings"].append(f"Tamil headline is long ({len(headline)} chars); keep it short and punchy")
    hero_path = Path(args.hero) if args.hero else None
    if hero_path is None or not hero_path.is_file():
        if args.allow_no_hero:
            report["warnings"].append("NO HERO IMAGE: cover is a typographic placeholder, not a premium photorealistic cover")
            hero_path = None
        else:
            report["errors"].append("--hero (subject-specific photorealistic render/frame) is required; use --allow-no-hero only for drafts")
    logo_path = ROOT / d["brand"]["logo"]
    if not logo_path.is_file():
        report["errors"].append(f"official logo missing: {logo_path}")
    if report["errors"]:
        return None, report

    sb = cv["safe_box_px"]
    x0, x1 = sb["x0"], sb["x1"]
    inner_w = x1 - x0
    canvas = draw_background(th, W, Hh)

    # logo band (top)
    circle_d = 210
    place_logo(canvas, logo_path, th, light, W // 2, sb["y0"] + 10, circle_d)
    # hero panel
    hero_y0, hero_y1 = 540, 1075
    hw, hh = inner_w, hero_y1 - hero_y0
    panel = Image.new("RGB", (hw, hh), hex_to_rgb(th["surface"]))
    if hero_path:
        hero = Image.open(hero_path).convert("RGB")
        s = max(hw / hero.width, hh / hero.height)
        hero = hero.resize((int(hero.width * s) + 1, int(hero.height * s) + 1), Image.Resampling.LANCZOS)
        ox, oy = (hero.width - hw) // 2, (hero.height - hh) // 2
        panel = hero.crop((ox, oy, ox + hw, oy + hh))
    shadow = Image.new("RGBA", (W, Hh), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x0, hero_y0 + 14, x1, hero_y1 + 14), 40, fill=(15, 23, 42, 70 if light else 140))
    shadow = shadow.filter(ImageFilter.GaussianBlur(22))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), shadow).convert("RGB")
    canvas.paste(panel, (x0, hero_y0), rounded_mask((hw, hh), 40))
    dr = ImageDraw.Draw(canvas, "RGBA")
    dr.rounded_rectangle((x0, hero_y0, x1, hero_y1), 40, outline=hex_to_rgb(th["surface"]) + (255,), width=3)

    text_c = hex_to_rgb(th["text"])
    # Tamil headline
    tf, tlines, tsize = wrap_fit(headline, ta_font["path"], inner_w, cv["tamil_headline"]["max_lines"], d["typography"]["tamil"]["title_px"], 88, "ta")
    if tf is None:
        report["errors"].append(f"Tamil headline does not fit {cv['tamil_headline']['max_lines']} lines at >=88 px inside the safe width; shorten it (2-4 short words works best)")
        return None, report
    lh = int(tsize * 1.28)
    y = 1105
    for ln in tlines:
        w = text_w(tf, ln, "ta")
        if features.check("raqm"):
            dr.text(((W - w) / 2, y), ln, font=tf, fill=text_c, language="ta")
        else:
            dr.text(((W - w) / 2, y), ln, font=tf, fill=text_c)
        y += lh
    # accent bar (brand emerald + technical blue)
    bar_y = y + 8
    dr.rounded_rectangle((W / 2 - 110, bar_y, W / 2 + 10, bar_y + 10), 5, fill=hex_to_rgb(th["accent_brand"]))
    dr.rounded_rectangle((W / 2 + 22, bar_y, W / 2 + 110, bar_y + 10), 5, fill=hex_to_rgb(th["accent_technical"]))
    # English title
    ef, elines, esize = wrap_fit(args.title_en.strip(), en_font["path"], inner_w, 2, 72, 48)
    if ef is None:
        report["errors"].append("English title does not fit 2 lines; shorten it")
        return None, report
    y = bar_y + 34
    for ln in elines:
        w = ef.getlength(ln)
        dr.text(((W - w) / 2, y), ln, font=ef, fill=hex_to_rgb(th["accent_technical"]) if light else text_c)
        y += int(esize * 1.22)
    if y > sb["y1"]:
        report["errors"].append(f"text block ends at y={y}, beyond the safe box ({sb['y1']}). Shorten the headline/title.")
        return None, report
    report["layout"] = {"tamil_size": tsize, "tamil_lines": tlines, "english_size": esize, "english_lines": elines, "content_bottom_y": y}
    return canvas, report


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--headline-ta", required=True)
    ap.add_argument("--title-en", required=True)
    ap.add_argument("--hero")
    ap.add_argument("--theme", default=None, help="default: light")
    ap.add_argument("--out", required=True)
    ap.add_argument("--allow-no-hero", action="store_true")
    ap.add_argument("--verify-only", action="store_true", help="verify Tamil text/fonts and exit")
    a = ap.parse_args()
    if a.verify_only:
        f = resolve_font("tamil_title", "tamil")
        e, w = verify_tamil(unicodedata.normalize("NFC", a.headline_ta), f["path"])
        print(json.dumps({"font": f, "errors": e, "warnings": w}, ensure_ascii=False, indent=2))
        sys.exit(1 if e else 0)
    img, rep = build(a)
    print(json.dumps(rep, ensure_ascii=False, indent=2))
    if img is None:
        sys.exit("COVER NOT WRITTEN: " + "; ".join(rep["errors"]))
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "PNG", optimize=True)
    chk = Image.open(out)
    assert chk.size == (1080, 1920) and chk.format == "PNG", "cover export check failed"
    print(f"wrote {out}  {chk.size[0]}x{chk.size[1]} PNG")


if __name__ == "__main__":
    main()
