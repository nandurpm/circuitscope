#!/usr/bin/env python3
"""Smoke tests for the synthesized CircuitScope SFX catalog."""
from __future__ import annotations

import subprocess
import sys
import unittest
from pathlib import Path

import numpy as np

SKILL_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SKILL_ROOT / "scripts"))
import sfx_mix  # noqa: E402

NEW_CUES = {
    "motor_start",
    "motor_stop",
    "air_hiss",
    "metal_clank",
    "servo_move",
    "data_burst",
    "static_burst",
    "alarm",
    "voltage_sweep",
    "capacitor_charge",
}


class SynthesizedSfxTests(unittest.TestCase):
    def test_new_cues_are_registered_and_generate_valid_audio(self) -> None:
        self.assertTrue(NEW_CUES.issubset(sfx_mix.LIB))
        for name in sorted(NEW_CUES):
            with self.subTest(cue=name):
                samples = sfx_mix.LIB[name]()
                self.assertIsInstance(samples, np.ndarray)
                self.assertEqual(samples.ndim, 1)
                self.assertGreater(len(samples), int(0.05 * sfx_mix.SR))
                self.assertLessEqual(len(samples), int(3.0 * sfx_mix.SR))
                self.assertTrue(np.all(np.isfinite(samples)))
                self.assertGreater(float(np.max(np.abs(samples))), 0.01)
                self.assertLessEqual(float(np.max(np.abs(samples))), 1.000001)

    def test_list_command_includes_new_cues(self) -> None:
        result = subprocess.run(
            [sys.executable, str(SKILL_ROOT / "scripts" / "sfx_mix.py"), "--list"],
            text=True,
            capture_output=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        available = set(result.stdout.strip().split(", "))
        self.assertTrue(NEW_CUES.issubset(available))


if __name__ == "__main__":
    unittest.main()
