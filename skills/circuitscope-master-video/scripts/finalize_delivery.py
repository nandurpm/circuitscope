#!/usr/bin/env python3
"""Final output handling: verify, then deliver EXACTLY two files.

  python scripts/finalize_delivery.py --video work/final.mp4 --cover work/cover.png --topic "Induction Motor" --out delivery/

Delivers only:  CircuitScope_<Topic>.mp4   and   CircuitScope_<Topic>_Cover.png
Refuses if the video fails the Version 4 spec (scripts/probe_media.py --v4) or the cover is not a 1080x1920 PNG.
Never copies SRT, contact sheets, storyboards, previews, narration/music/SFX files, logs or archives.
"""
import argparse, re, shutil, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent

def slug(topic):
    s = re.sub(r"[^A-Za-z0-9]+", "_", topic.strip()).strip("_")
    if not s: sys.exit("--topic must contain at least one ASCII letter/digit for the filename")
    return s

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True); ap.add_argument("--cover", required=True); ap.add_argument("--topic", required=True); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    v, c, out = Path(a.video), Path(a.cover), Path(a.out)
    if not v.is_file(): sys.exit(f"video not found: {v}")
    if not c.is_file(): sys.exit(f"cover not found: {c}")
    r = subprocess.run([sys.executable, str(HERE / "probe_media.py"), str(v), "--v4"], capture_output=True, text=True)
    print(r.stdout)
    if r.returncode != 0: sys.exit("VIDEO FAILED VERSION 4 VERIFICATION - not delivered. " + r.stderr.strip())
    from PIL import Image
    try:
        im = Image.open(c); fmt, size = im.format, im.size; im.load()
    except Exception as e: sys.exit(f"cover unreadable: {e}")
    if fmt != "PNG" or size != (1080, 1920): sys.exit(f"cover must be PNG 1080x1920, found {fmt} {size}")
    out.mkdir(parents=True, exist_ok=True)
    name = slug(a.topic)
    vdst, cdst = out / f"CircuitScope_{name}.mp4", out / f"CircuitScope_{name}_Cover.png"
    shutil.copy2(v, vdst); shutil.copy2(c, cdst)
    extras = sorted(p.name for p in out.iterdir() if p.name not in (vdst.name, cdst.name))
    if extras: print("WARNING: other files exist in the delivery folder and must NOT be delivered:", ", ".join(extras), file=sys.stderr)
    print(f"DELIVERABLES (2):\n  {vdst}\n  {cdst}")
    sys.exit(0 if not extras else 4)

if __name__ == "__main__":
    main()
