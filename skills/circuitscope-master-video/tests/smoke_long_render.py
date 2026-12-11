#!/usr/bin/env python3
# MANUAL-ONLY: long-running synthetic render; invoke explicitly when validating a renderer.
"""Manual end-to-end synthetic long-duration fixture; not part of the default test suite."""
import hashlib, json, subprocess, sys, tempfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
STUDIO=ROOT/"sources/circuitscope-video-studio/scripts/create.py"

def run(*args):
    subprocess.run(list(map(str,args)),check=True,timeout=420)

def main():
    with tempfile.TemporaryDirectory(prefix="cs-long-render-") as td:
        work=Path(td);audio=work/"narration.mp3"
        run("ffmpeg","-v","error","-f","lavfi","-i","sine=frequency=440:sample_rate=48000:duration=65",
            "-af","afade=t=in:d=0.3,afade=t=out:st=64.7:d=0.3","-c:a","libmp3lame",audio)
        original=hashlib.sha256(audio.read_bytes()).hexdigest()
        scenes=[]
        for i in range(2):
            scenes.append({"duration":33,"title":"SYNTHETIC RENDER CHECK","visual":"custom",
                           "narration_ta":"சோதனை","caption_en":"Synthetic audio test.",
                           "layers":[{"kind":"rect","coords":[.2,.38,.8,.56],"fill":"#E2E8F0"},
                                     {"kind":"arrow","coords":[.3,.47,.7,.47],"fill":"#2563EB","width":4},
                                     {"kind":"ellipse","coords":[.25,.43,.31,.49],"fill":"#059669",
                                      "keyframes":[{"t":0,"coords":[.25,.43,.31,.49]},
                                                   {"t":33,"coords":[.69,.43,.75,.49]}]}]})
        (work/"plan.json").write_text(json.dumps({"title":"Synthetic duration QA","scenes":scenes}))
        (work/"cues.json").write_text(json.dumps([{"start":.4,"end":3,"text":"Synthetic audio test."},
                                                 {"start":33.4,"end":36,"text":"Synthetic audio test."}]))
        (work/"translation.txt").write_text("Synthetic audio test. Synthetic audio test.")
        out=work/"long.mp4"
        run(sys.executable,STUDIO,work/"plan.json","--narration",audio,"--script",work/"translation.txt",
            "--cues",work/"cues.json","--work-dir",work/"checkpoints","--review-ready","--no-music","--output",out)
        run(sys.executable,ROOT/"scripts/probe_media.py",out,"--v4","--expected-seconds","67.2")
        assert hashlib.sha256(audio.read_bytes()).hexdigest()==original
        assert len(json.loads((work/"checkpoints/checkpoints.json").read_text()))==2
        print("PASS: synthetic 65.0 s MP3 -> 67.2 s MP4 including original outro; source hash unchanged.")
        print("NOT TESTED: real Tamil pronunciation, engineering content, human-reviewed subtitle alignment, other render lanes.")

if __name__=="__main__":
    main()
