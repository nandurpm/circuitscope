#!/usr/bin/env python3
"""Check the adaptive narration duration without rendering or user media."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
import wave
from pathlib import Path


PLANNER = Path(__file__).resolve().parents[1] / "scripts" / "cs_design.py"


class NarrationDurationTests(unittest.TestCase):
    def plan(self, *args):
        result = subprocess.run(
            [sys.executable, str(PLANNER), "plan", *map(str, args)],
            capture_output=True, text=True, timeout=15,
        )
        self.assertIn(result.returncode, (0, 3), result.stderr)
        return result.returncode, json.loads(result.stdout)

    def test_adaptive_duration(self):
        for seconds in (15, 47.8, 65, 120, 180):
            with self.subTest(seconds=seconds):
                code, plan = self.plan("--narration-seconds", seconds)
                self.assertEqual(code, 0)
                self.assertTrue(plan["fits"])
                self.assertIsNone(plan["cap_s"])
                self.assertAlmostEqual(plan["total_s"], seconds + 2.2)
                self.assertEqual((plan["lead_in_s"], plan["tail_s"], plan["outro_net_s"]), (0.4, 0.6, 1.2))

    def test_only_explicit_caps_are_enforced(self):
        code, plan = self.plan("--narration-seconds", 65, "--max-duration", 60)
        self.assertEqual(code, 3)
        self.assertFalse(plan["fits"])
        self.assertEqual(plan["total_s"], 67.2)
        self.assertEqual(plan["max_narration_s"], 57.8)
        code, plan = self.plan("--narration-seconds", 65, "--max-duration", 67.2)
        self.assertEqual(code, 0)
        self.assertTrue(plan["fits"])

    def test_requested_padding_is_counted(self):
        code, plan = self.plan("--narration-seconds", 65, "--lead-in", 0.5, "--tail", 0.7)
        self.assertEqual(code, 0)
        self.assertEqual(plan["total_s"], 67.4)

    @unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg not installed")
    def test_measured_long_wav_is_not_changed(self):
        with tempfile.TemporaryDirectory(prefix="cs-duration-") as directory:
            path = Path(directory) / "synthetic.wav"
            with wave.open(str(path), "wb") as wav:
                wav.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
                wav.writeframes(b"\0\0" * (65 * 8000))
            original = path.read_bytes()
            code, plan = self.plan("--narration", path)
            self.assertEqual(code, 0)
            self.assertEqual(plan["narration_s"], 65.0)
            self.assertEqual(plan["total_s"], 67.2)
            self.assertEqual(path.read_bytes(), original)


    @unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg not installed")
    def test_65_second_mp3_uses_decoded_duration(self):
        with tempfile.TemporaryDirectory() as directory:
            path=Path(directory)/"narration.mp3"
            subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","sine=frequency=440:sample_rate=48000:duration=65",
                            "-c:a","libmp3lame",str(path)],check=True)
            original=path.read_bytes()
            code,plan=self.plan("--narration",path)
            self.assertEqual(code,0)
            self.assertEqual(plan["narration_s"],65.0)
            self.assertEqual(plan["total_s"],67.2)
            self.assertEqual(path.read_bytes(),original)

if __name__ == "__main__":
    unittest.main()
