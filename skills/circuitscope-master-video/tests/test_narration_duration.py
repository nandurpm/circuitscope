#!/usr/bin/env python3
"""Check the standard reel's duration gate without rendering or user media."""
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

    def test_default_budget_has_a_hard_boundary(self):
        for seconds, finished, expected in ((47.8, 50.0, 0), (47.801, 50.001, 3), (50, 52.2, 3)):
            with self.subTest(narration_seconds=seconds):
                code, plan = self.plan("--narration-seconds", seconds)
                self.assertEqual(code, expected)
                self.assertIs(plan["fits"], expected == 0)
                self.assertEqual(plan["narration_s"], seconds)
                self.assertEqual(plan["max_narration_s"], 47.8)
                self.assertEqual(plan["total_s"], finished)
                self.assertEqual((plan["lead_in_s"], plan["tail_s"], plan["outro_net_s"]), (0.4, 0.6, 1.2))
                if expected == 3:
                    self.assertIn("Do not cut", plan["action_if_not_fit"])
                else:
                    self.assertIsNone(plan["action_if_not_fit"])

    def test_requested_padding_is_counted_instead_of_discarded(self):
        code, plan = self.plan("--narration-seconds", 47.65, "--lead-in", 0.5, "--tail", 0.7)
        self.assertEqual(code, 3)
        self.assertEqual(plan["max_narration_s"], 47.6)
        self.assertEqual(plan["narration_s"], 47.65)
        self.assertEqual(plan["total_s"], 50.05)

    @unittest.skipUnless(shutil.which("ffprobe"), "ffprobe not installed")
    def test_measured_overlong_wav_is_not_changed(self):
        with tempfile.TemporaryDirectory(prefix="cs-duration-") as directory:
            path = Path(directory) / "synthetic.wav"
            with wave.open(str(path), "wb") as wav:
                wav.setparams((1, 2, 8000, 0, "NONE", "not compressed"))
                wav.writeframes(b"\0\0" * (48 * 8000))
            original = path.read_bytes()
            code, plan = self.plan("--narration", path)
            self.assertEqual(code, 3)
            self.assertEqual(plan["narration_s"], 48.0)
            self.assertEqual(plan["total_s"], 50.2)
            self.assertEqual(path.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()
