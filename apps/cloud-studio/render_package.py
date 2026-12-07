"""Run a reviewed external production package using the private CircuitScope skill."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import signal
import subprocess
import sys
import tempfile
import time


def command(skill, workspace, deadline, script, *args):
    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise TimeoutError("Rendering deadline reached")
    environment = {"PATH": os.environ["PATH"], "HOME": str(workspace),
                   "TMPDIR": str(workspace), "LANG": "C.UTF-8"}
    with subprocess.Popen(
        [sys.executable, str(skill / script), *map(str, args)],
        cwd=workspace, env=environment, start_new_session=True,
    ) as process:
        try:
            if process.wait(timeout=remaining):
                raise subprocess.CalledProcessError(process.returncode, process.args)
        finally:
            if process.poll() is None:
                os.killpg(process.pid, signal.SIGKILL)
                process.wait()


def render(skill, package, output, review_digest, runtime):
    if (skill / "VERSION").read_text().strip() != "4.4.1":
        raise ValueError("Configure the approved private Master Video v4.4.1 package")
    deadline = time.monotonic() + runtime
    with tempfile.TemporaryDirectory(prefix="circuitscope-job-") as temporary:
        job = Path(temporary)
        names = {
            "production.json": 512 * 1024,
            "narration.wav": 128 * 1024 * 1024,
            "narration.mp3": 128 * 1024 * 1024,
            "hero.png": 24 * 1024 * 1024,
        }
        supplied = {entry.name for entry in package.iterdir()}
        audio = supplied & {"narration.mp3", "narration.wav"}
        if len(audio) != 1 or supplied != audio | {"production.json", "hero.png"}:
            raise ValueError("Supply production.json, hero.png and one MP3 or WAV")
        hashes = {}
        for filename in sorted(supplied):
            source = package / filename
            if source.is_symlink() or not source.is_file():
                raise ValueError(f"Expected a regular file: {filename}")
            with source.open("rb") as handle:
                content = handle.read(names[filename] + 1)
            if not content or len(content) > names[filename]:
                raise ValueError(f"Invalid file size: {filename}")
            if filename.endswith(".wav") and (content[:4] not in {b"RIFF", b"RF64"}
                                                or content[8:12] != b"WAVE"):
                raise ValueError("Expected a WAV stream")
            if filename.endswith(".mp3") and not (
                content.startswith(b"ID3") or (len(content) >= 2 and
                    content[0] == 0xFF and content[1] & 0xE0 == 0xE0)
            ):
                raise ValueError("Expected an MP3 stream")
            hashes[filename] = hashlib.sha256(content).hexdigest()
            (job / filename).write_bytes(content)
        digest = hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()
        if digest != review_digest:
            raise ValueError(f"Package SHA-256 for listening and production approval: {digest}")

        manifest = json.loads((job / "production.json").read_text(encoding="utf-8"))
        required = {"topic", "headline_ta", "title_en", "tamil_script",
                    "spoken_transcript", "translation", "theme", "scenes", "cues"}
        if not isinstance(manifest, dict) or set(manifest) != required:
            raise ValueError("Unexpected production manifest fields")
        for field in required - {"scenes", "cues"}:
            if not isinstance(manifest[field], str) or not manifest[field].strip():
                raise ValueError(f"Missing text: {field}")
        scenes = manifest["scenes"]
        cues = manifest["cues"]
        if not isinstance(scenes, list) or not 1 <= len(scenes) <= 64:
            raise ValueError("Expected 1 to 64 scenes")
        if not isinstance(cues, list) or not 1 <= len(cues) <= 1024:
            raise ValueError("Expected 1 to 1024 subtitle cues")
        for scene in scenes:
            if not isinstance(scene, dict) or set(scene) != {
                "duration", "title", "visual", "caption_en", "narration_ta"
            }:
                raise ValueError("Unexpected scene fields")
            if not all(isinstance(scene[key], str) for key in scene if key != "duration"):
                raise ValueError("Expected scene text")
            if type(scene["duration"]) not in (float, int) or not 0 < scene["duration"] <= 600:
                raise ValueError("Invalid scene duration")
        previous_end = 0
        for cue in cues:
            if not isinstance(cue, dict) or set(cue) != {"start", "end", "text"}:
                raise ValueError("Unexpected subtitle fields")
            if not all(type(cue[key]) in (float, int) and math.isfinite(cue[key])
                       for key in ("start", "end")):
                raise ValueError("Invalid subtitle timestamp")
            if not previous_end <= cue["start"] < cue["end"] or not isinstance(cue["text"], str):
                raise ValueError("Invalid subtitle cue order or text")
            previous_end = cue["end"]

        narration = job / audio.pop()
        from PIL import Image
        with Image.open(job / "hero.png", formats=["PNG"]) as hero:
            if hero.width * hero.height > 16_000_000:
                raise ValueError("Cover hero exceeds the pixel limit")
            hero.verify()
        for field in ("tamil_script", "spoken_transcript", "translation"):
            (job / f"{field}.txt").write_text(manifest[field], encoding="utf-8")
        (job / "cues.json").write_text(json.dumps(cues), encoding="utf-8")
        (job / "plan.json").write_text(json.dumps({
            "title": manifest["title_en"], "theme": manifest["theme"], "scenes": scenes,
        }), encoding="utf-8")
        command(skill, job, deadline, "sources/circuitscope-video-studio/scripts/create.py",
                job / "plan.json", "--narration", narration,
                "--tamil-script", job / "tamil_script.txt",
                "--spoken-transcript", job / "spoken_transcript.txt", "--listening-reviewed",
                "--cues", job / "cues.json", "--script", job / "translation.txt",
                "--output", job / "final.mp4")
        command(skill, job, deadline, "scripts/make_cover.py",
                "--headline-ta=" + manifest["headline_ta"],
                "--title-en=" + manifest["title_en"], "--theme=" + manifest["theme"],
                "--hero", job / "hero.png", "--out", job / "cover.png")
        command(skill, job, deadline, "scripts/finalize_delivery.py",
                "--video", job / "final.mp4", "--cover", job / "cover.png",
                "--topic=" + manifest["topic"], "--narration", narration, "--out", output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skill", required=True, type=Path)
    parser.add_argument("--package", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--reviewed-sha256", default="")
    parser.add_argument("--runtime", type=int, default=1800)
    args = parser.parse_args()
    if not 1 <= args.runtime <= 7200:
        parser.error("Runtime must be between 1 and 7200 seconds")
    try:
        render(args.skill.resolve(), args.package.resolve(), args.out.absolute(),
               args.reviewed_sha256, args.runtime)
    except (OSError, ValueError, TimeoutError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
