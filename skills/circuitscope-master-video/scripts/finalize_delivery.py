#!/usr/bin/env python3
"""Final output handling: verify, then deliver EXACTLY two files.

  python scripts/finalize_delivery.py --video work/final.mp4 --cover work/cover.png --topic "Induction Motor" --out delivery/

Delivers only:  CircuitScope_<Topic>.mp4   and   CircuitScope_<Topic>_Cover.png
Refuses if the video fails the Version 4 spec (scripts/probe_media.py --v4) or the cover is not a 1080x1920 PNG.
Never copies SRT, contact sheets, storyboards, previews, narration/music/SFX files, logs or archives.
"""
import argparse, hashlib, json, re, shutil, subprocess, sys
from cs_design import plan_timeline, probe_audio_seconds, verify_narration_in_output, load_design
from make_subtitles import check_script_words, validate_cue_bounds
from pathlib import Path
HERE = Path(__file__).resolve().parent

def slug(topic):
    s = re.sub(r"[^A-Za-z0-9]+", "_", topic.strip()).strip("_")
    if not s: sys.exit("--topic must contain at least one ASCII letter/digit for the filename")
    return s

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--video", required=True); ap.add_argument("--cover", required=True); ap.add_argument("--topic", required=True); ap.add_argument("--out", required=True)
    ap.add_argument('--qa', required=True, type=Path, help='Evidence record for verified final delivery; pending review stays outside delivery')
    a = ap.parse_args()
    v, c, out = Path(a.video), Path(a.cover), Path(a.out)
    if not v.is_file(): sys.exit(f"video not found: {v}")
    if not c.is_file(): sys.exit(f"cover not found: {c}")
    try:
        qa = json.loads(a.qa.read_text(encoding="utf-8"))
        def evidence_path(key):
            return (a.qa.parent / qa[key]).resolve()
        def digest(path):
            return hashlib.sha256(path.read_bytes()).hexdigest()
        narration = evidence_path("narration")
        if any(digest(path) != qa[key] for path,key in ((v,"video_sha256"), (c,"cover_sha256"), (narration,"narration_sha256"))):
            raise ValueError("QA hashes do not match the actual files")
        checks = qa["reviews"]
        for key in ("independent_tamil_transcript", "pronunciation", "engineering_accuracy", "subtitle_sync_and_bounds", "original_outro", "bilingual_cover", "audio_mix"):
            item = checks[key]
            if item.get("status") != "pass" or not str(item.get("evidence","")).strip():
                raise ValueError(f"Review pending: {key}")
        transcript = evidence_path("independent_transcript").read_text(encoding="utf-8").strip()
        tamil_script = evidence_path("tamil_script").read_text(encoding="utf-8").strip()
        if not transcript or not tamil_script:
            raise ValueError("Missing transcript or Tamil script")
        from narration_review import compare
        result = compare(tamil_script,transcript)
        if not result['matches']:
            raise ValueError('Transcript differs from approved Tamil script; resolve differences by actual listening and document the corrected verbatim transcript, never copy the script as a transcript')
        translation = evidence_path("translation").read_text(encoding="utf-8")
        cues = json.loads(evidence_path("cues").read_text(encoding="utf-8"))
        timeline = plan_timeline(probe_audio_seconds(narration))
        problems = validate_cue_bounds(cues, timeline["main_s"]) + check_script_words(translation,cues)
        if not cues or not translation.strip() or problems:
            raise ValueError("Subtitle QA failed: " + "; ".join(problems))
        problems, count = verify_narration_in_output(narration,v,timeline["lead_in_s"])
        if problems or not count:
            raise ValueError("Narration QA failed: " + "; ".join(problems))
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        sys.exit(f"FINAL DELIVERY BLOCKED: {exc}; keep review-ready files outside delivery")
    r = subprocess.run([sys.executable, str(HERE / "probe_media.py"), str(v), "--v4", "--expected-seconds", str(timeline["total_s"])], capture_output=True, text=True)
    print(r.stdout)
    if r.returncode != 0: sys.exit("VIDEO FAILED VERSION 4 VERIFICATION - not delivered. " + r.stderr.strip())
    from PIL import Image
    try:
        im = Image.open(c); fmt, size = im.format, im.size; im.load()
    except Exception as e: sys.exit(f"cover unreadable: {e}")
    if fmt != "PNG" or size != (1080, 1920): sys.exit(f"cover must be PNG 1080x1920, found {fmt} {size}")
    if all(lo == hi for lo,hi in im.convert('RGB').getextrema()):
        sys.exit('Blank cover cannot be delivered')
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()): sys.exit('Delivery directory must be empty; refusing to overwrite files')
    name = slug(a.topic)
    vdst, cdst = out / f"CircuitScope_{name}.mp4", out / f"CircuitScope_{name}_Cover.png"
    shutil.copy2(v, vdst); shutil.copy2(c, cdst)
    extras = sorted(p.name for p in out.iterdir() if p.name not in (vdst.name, cdst.name))
    if extras: print("WARNING: other files exist in the delivery folder and must NOT be delivered:", ", ".join(extras), file=sys.stderr)
    print(f"DELIVERABLES (2):\n  {vdst}\n  {cdst}")
    sys.exit(0 if not extras else 4)

if __name__ == "__main__":
    main()
