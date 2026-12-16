#!/usr/bin/env python3
"""Append the verified approved CircuitScope MP4, using its final 1.6 seconds by default.
The canonical 3-second clip remains intact. The Reel finish adds 1.2 s net with
the established 0.4 s dissolve. Use native 1080x1920 or 2160x3840 source video."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
ASSET = ROOT / "CircuitScope_Outro_3s.mp4"
ASSET_SHA256 = "c7c807a046786f2f74342fa672e314edea77587e175c61ac34100f7acc963ba3"
TAGLINE = "ENGINEERING • TECHNOLOGY • SCIENCE"
FPS = 30


def probe(path):
    return json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)]))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("inp", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("--dur", type=float, default=1.6)
    p.add_argument("--overlap", type=float, default=.4)
    # Accept the former CLI defaults for existing integrations; never regenerate an older design.
    p.add_argument("--logo", type=Path, default=ROOT / "logo.png", help=argparse.SUPPRESS)
    p.add_argument("--bg", default="white", help=argparse.SUPPRESS)
    a = p.parse_args()
    if a.inp.resolve() == a.out.resolve():
        p.error("Choose a different output file")
    if a.logo.resolve() != (ROOT / "logo.png").resolve() or a.bg.lower() not in ("white", "#ffffff"):
        p.error("The approved video is fixed; custom logo/background substitution is not allowed")
    if not ASSET.is_file() or hashlib.sha256(ASSET.read_bytes()).hexdigest() != ASSET_SHA256:
        p.error("Approved CircuitScope outro missing or hash mismatch; never substitute the old logo")
    if not (math.isfinite(a.dur) and math.isfinite(a.overlap) and 0 <= a.overlap < a.dur <= 3):
        p.error("Require 0 <= overlap < duration <= 3 seconds")
    if any(abs(v * FPS - round(v * FPS)) > 1e-5 for v in (a.dur, a.overlap)):
        p.error("Duration and overlap must align with 30 fps")
    info = probe(a.inp)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    audio = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    w, h = v["width"], v["height"]
    if (w, h) not in [(1080, 1920), (2160, 3840)]:
        p.error("Expected native 1080x1920 or 2160x3840 vertical video")
    vd = float(v.get("duration", info["format"]["duration"]))
    ad = float(audio.get("duration", info["format"]["duration"])) if audio else 0.
    base = math.ceil(max(vd, ad) * FPS - 1e-4) / FPS
    if base <= a.overlap:
        p.error("Source must be longer than the dissolve")
    offset = base - a.overlap
    total = offset + a.dur
    start = 3 - a.dur
    # Match input size and timebase. Select a clean final-logo section, preserving
    # its original recorded pixels/audio rather than recreating the old PNG/sting.
    fc = [
        f"[0:v]fps=30,setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration={max(0, base-vd)+1/FPS:.9f},trim=duration={base:.9f},setpts=PTS-STARTPTS,fps=30,settb=1/30[v0]",
        f"[1:v]trim=start={start:.9f}:duration={a.dur:.9f},setpts=PTS-STARTPTS,scale={w}:{h}:flags=lanczos,fps=30,setsar=1,format=yuv420p,settb=1/30[v1]",
    ]
    if a.overlap:
        fc.append(f"[v0][v1]xfade=transition=fade:duration={a.overlap:.9f}:offset={offset:.9f}[v]")
    else:
        fc.append("[v0][v1]concat=n=2:v=1:a=0[v]")
    if audio:
        upmix = "pan=stereo|c0=c0|c1=c0," if audio["channels"] == 1 else ""
        fc.append(f"[0:a]{upmix}aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,apad=whole_dur={total:.9f},atrim=duration={total:.9f}[a0]")
    else:
        fc.append(f"anullsrc=r=48000:cl=stereo,atrim=duration={total:.9f}[a0]")
    # The original approved clip is mono. Fade only the excerpt edges; never fade
    # or retime source narration. The supplied narration-free tail precedes the cut.
    fade = min(.10, a.dur / 4)
    fc.append(f"[1:a]atrim=start={start:.9f}:duration={a.dur:.9f},asetpts=PTS-STARTPTS,pan=stereo|c0=c0|c1=c0,aresample=48000,afade=t=in:d={fade:.9f},afade=t=out:st={a.dur-fade:.9f}:d={fade:.9f},adelay={round(offset*1000)}:all=1[st]")
    fc.append("[a0][st]amix=inputs=2:duration=first:normalize=0[aout]")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(a.inp), "-i", str(ASSET),
                    "-filter_complex_threads", "1", "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[aout]",
                    "-t", f"{total:.9f}", "-c:v", "libx264", "-threads", "2", "-crf", "17", "-preset", "fast",
                    "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(a.out)], check=True)
    print(f"wrote {a.out} ({total:.2f} s) — {TAGLINE}")


if __name__ == "__main__":
    main()
