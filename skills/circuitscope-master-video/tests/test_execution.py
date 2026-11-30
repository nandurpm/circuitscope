#!/usr/bin/env python3
"""Deterministic execution tests for the CircuitScope master skill.

These tests intentionally use synthetic inputs only. They do not require Blender,
paid models, external services, user narration, or network access.
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

SKILL_ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = SKILL_ROOT / "scripts"


class SkillExecutionTests(unittest.TestCase):
    maxDiff = None

    def run_script(self, script: str, *args: str, cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
        command = [sys.executable, str(SCRIPTS / script), *map(str, args)]
        return subprocess.run(command, cwd=cwd or SKILL_ROOT, text=True, capture_output=True, check=False)

    def assert_success(self, result: subprocess.CompletedProcess[str]) -> None:
        self.assertEqual(
            result.returncode,
            0,
            msg=f"command failed ({result.returncode})\nSTDOUT:\n{result.stdout}\nSTDERR:\n{result.stderr}",
        )

    def test_design_audit_theme_and_timeline(self) -> None:
        audit = self.run_script("cs_design.py", "audit")
        self.assert_success(audit)
        self.assertIn("PASS", audit.stdout)

        theme = self.run_script("cs_design.py", "theme", "--prompt", "how a laser diode works")
        self.assert_success(theme)
        theme_data = json.loads(theme.stdout)
        self.assertIn("theme", theme_data)
        self.assertIn("reason", theme_data)

        plan = self.run_script("cs_design.py", "plan", "--narration-seconds", "1.5")
        self.assert_success(plan)
        plan_data = json.loads(plan.stdout)
        self.assertTrue(plan_data["fits"])
        self.assertGreater(plan_data["total_s"], 1.5)

    def test_project_scaffold(self) -> None:
        with tempfile.TemporaryDirectory(prefix="cs-project-") as directory:
            project = Path(directory) / "motor"
            result = self.run_script("new_project.py", str(project), "--topic", "Test Motor")
            self.assert_success(result)
            self.assertTrue((project / "timeline/storyboard.json").is_file())
            self.assertTrue((project / "subtitles/cues.json").is_file())
            plan = json.loads((project / "timeline/storyboard.json").read_text(encoding="utf-8"))
            self.assertEqual(plan["title"], "Test Motor")
            self.assertEqual(plan["deliverables"], ["CircuitScope_<Topic>.mp4", "CircuitScope_<Topic>_Cover.png"])

    def test_subtitle_word_integrity_check(self) -> None:
        with tempfile.TemporaryDirectory(prefix="cs-subtitles-") as directory:
            work = Path(directory)
            cues = work / "cues.json"
            script = work / "translation.txt"
            cues.write_text(
                json.dumps([{"start": 0.0, "end": 2.0, "text": "A motor converts electrical energy into motion."}]),
                encoding="utf-8",
            )
            script.write_text("A motor converts electrical energy into motion.", encoding="utf-8")
            result = self.run_script(
                "make_subtitles.py",
                "unused-input.mp4",
                "unused-output.mp4",
                "--cues",
                str(cues),
                "--script",
                str(script),
                "--check-only",
            )
            self.assert_success(result)
            self.assertIn("OK:", result.stdout)

    def test_cover_verification_and_render(self) -> None:
        with tempfile.TemporaryDirectory(prefix="cs-cover-") as directory:
            work = Path(directory)
            hero = work / "hero.png"
            cover = work / "cover.png"
            Image.new("RGB", (640, 480), (226, 232, 240)).save(hero)
            tamil = "மோட்டார் இயக்கம்"

            verify = self.run_script(
                "make_cover.py",
                "--headline-ta",
                tamil,
                "--title-en",
                "How a Motor Works",
                "--out",
                str(work / "verify-only.png"),
                "--verify-only",
            )
            self.assert_success(verify)
            report = json.loads(verify.stdout)
            self.assertEqual(report["errors"], [])

            render = self.run_script(
                "make_cover.py",
                "--headline-ta",
                tamil,
                "--title-en",
                "How a Motor Works",
                "--hero",
                str(hero),
                "--out",
                str(cover),
            )
            self.assert_success(render)
            with Image.open(cover) as image:
                self.assertEqual(image.format, "PNG")
                self.assertEqual(image.size, (1080, 1920))

    def test_media_probe_and_two_file_delivery(self) -> None:
        ffmpeg = shutil.which("ffmpeg")
        self.assertIsNotNone(ffmpeg, "ffmpeg is required for media execution tests")
        with tempfile.TemporaryDirectory(prefix="cs-media-") as directory:
            work = Path(directory)
            video = work / "main.mp4"
            cover = work / "cover.png"
            delivery = work / "delivery"
            Image.new("RGB", (1080, 1920), (255, 255, 255)).save(cover)
            subprocess.run(
                [
                    ffmpeg,
                    "-y",
                    "-v",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    "color=c=white:s=1080x1920:r=30:d=1",
                    "-f",
                    "lavfi",
                    "-i",
                    "anullsrc=channel_layout=stereo:sample_rate=48000",
                    "-t",
                    "1",
                    "-c:v",
                    "libx264",
                    "-pix_fmt",
                    "yuv420p",
                    "-c:a",
                    "aac",
                    "-shortest",
                    str(video),
                ],
                check=True,
            )
            probe = self.run_script("probe_media.py", str(video), "--v4")
            self.assert_success(probe)

            finalize = self.run_script(
                "finalize_delivery.py",
                "--video",
                str(video),
                "--cover",
                str(cover),
                "--topic",
                "Test Motor",
                "--out",
                str(delivery),
            )
            self.assert_success(finalize)
            delivered = sorted(path.name for path in delivery.iterdir())
            self.assertEqual(delivered, ["CircuitScope_Test_Motor.mp4", "CircuitScope_Test_Motor_Cover.png"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
