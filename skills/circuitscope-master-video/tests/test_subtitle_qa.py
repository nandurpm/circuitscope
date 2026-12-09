#!/usr/bin/env python3
"""Subtitle QA fixtures; no production narration, renderers or network access."""
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unicodedata
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPTS))
from cs_design import load_design, resolve_font
from make_subtitles import build_ass, check_script_words


def cue(start, end, text="Electrical energy."):
    return {"start": start, "end": end, "text": text}


class SubtitleQATests(unittest.TestCase):
    def setUp(self):
        self.design = load_design()

    def build(self, cues, **kwargs):
        return build_ass(cues, "light", self.design, **kwargs)

    def test_shuffled_cues_keep_canonical_original_render_order(self):
        cues = [cue(0.2, 1.5, "The motor starts."), cue(1.5, 2.5, "Rotation follows.")]
        forward, problems, _ = self.build(cues, duration_s=2.5)
        shuffled, reverse_problems, _ = self.build(cues[::-1], duration_s=2.5)
        self.assertFalse(problems or reverse_problems)
        self.assertEqual(forward, shuffled)
        self.assertIn("Dialogue: 0,0:00:00.08,0:00:01.50", shuffled)
        self.assertIn("Dialogue: 0,0:00:01.50,0:00:02.50", shuffled)
        self.assertEqual(check_script_words("The motor starts. Rotation follows.", cues[::-1]), [])
        wrong_time_order = [cue(0.2, 1.5, "Rotation follows."), cue(1.5, 2.5, "The motor starts.")]
        self.assertIn("timeline order", " ".join(check_script_words("The motor starts. Rotation follows.", wrong_time_order)))

    def test_overlapping_cues_are_rejected(self):
        _, problems, _ = self.build([cue(1.8, 2.5), cue(0.2, 2.0)])
        self.assertIn("overlaps previous cue by 0.20s", " ".join(problems))

    def test_missing_extra_repeated_and_inserted_words_are_detected(self):
        cases = [
            ("A main motor starts.", "A motor starts.", "missing or out-of-order"),
            ("A motor starts.", "A very good motor starts.", "extra or out-of-order"),
            ("A motor starts.", "A motor motor starts.", "extra or out-of-order"),
            ("A motor starts.", "A motor starts. Noise.", "extra or out-of-order"),
        ]
        for script, text, error in cases:
            with self.subTest(script=script, text=text):
                self.assertIn(error, " ".join(check_script_words(script, [cue(0, 2, text)])))

    def test_explicit_expression_tags_are_removed_but_spoken_words_remain(self):
        text = "Curious: [pause] Amazing. <excited> It turns slowly. *laughs*"
        ass, problems, _ = self.build([cue(0, 2, text)])
        self.assertEqual(problems, [])
        self.assertEqual(check_script_words("Amazing. It turns slowly.", [cue(0, 2, text)]), [])
        self.assertIn("Amazing. It turns slowly.", ass)
        for tag in ("Curious:", "pause", "excited", "laughs"):
            self.assertNotIn(tag, ass)

    def test_invalid_bounds_and_schema_are_rejected_before_ass_rendering(self):
        cases = [
            ([cue(-0.1, 2)], "start must be >= 0"),
            ([cue(2, 2)], "end <= start"),
            ([cue(2, 1)], "end <= start"),
            ([cue(1, 2.001)], "beyond the video duration"),
            ([cue(float("nan"), 2)], "finite numbers"),
            ([cue(0, float("inf"))], "finite numbers"),
            ([cue(0, 10**400)], "finite numbers"),
            ([cue(True, 2)], "finite numbers"),
            ([cue("0", 2)], "finite numbers"),
            ([{"text": "Missing timing"}], "finite numbers"),
            ([cue(0, 2, 1)], "object with text"),
            ({"text": "Not an array"}, "must be an array"),
        ]
        for cues, error in cases:
            with self.subTest(error=error):
                ass, problems, font = self.build(cues, duration_s=2)
                self.assertEqual(ass, "")
                self.assertIsNone(font)
                self.assertIn(error, " ".join(problems))

    def test_unbreakable_text_cannot_overflow_subtitle_safe_area(self):
        _, problems, _ = self.build([cue(0, 3, "W" * 180)], auto_split=True)
        self.assertIn("does not fit the two-line subtitle bottom band", " ".join(problems))

    def test_tamil_vowel_changes_fail_and_canonically_equivalent_spelling_passes(self):
        approved = "VFD வேகம் கொள்"
        similar = "VFD வேகம் கோள்"
        self.assertIn("subtitle words differ", " ".join(check_script_words(approved, [cue(0, 2, similar)])))
        decomposed = unicodedata.normalize("NFD", approved)
        self.assertNotEqual(decomposed, approved)
        self.assertEqual(check_script_words(approved, [cue(0, 2, decomposed)]), [])
        ass, problems, _ = self.build([cue(0, 2, approved)])
        self.assertEqual(problems, [])
        self.assertIn(approved, ass)

    def test_check_only_enforces_approved_words_and_explicit_duration(self):
        with tempfile.TemporaryDirectory(prefix="cs-subtitle-cli-") as directory:
            work = Path(directory)
            script, cues, output = work / "translation.txt", work / "cues.json", work / "result.mp4"
            script.write_text("Approved text.", encoding="utf-8")
            cmd = [sys.executable, str(SCRIPTS / "make_subtitles.py"), "unused.mp4", str(output),
                   "--cues", str(cues), "--script", str(script), "--check-only", "--duration", "2"]
            for data, error in ((cue(0, 2, "Approved extra text."), "extra or out-of-order"),
                                (cue(0, 2.1, "Approved text."), "beyond the video duration")):
                with self.subTest(error=error):
                    cues.write_text(json.dumps([data]), encoding="utf-8")
                    result = subprocess.run(cmd, text=True, capture_output=True, check=False)
                    self.assertEqual(result.returncode, 2, result.stderr)
                    self.assertIn(error, result.stderr)
                    self.assertFalse(output.exists())

    def test_burn_refuses_cues_outside_the_real_video_duration(self):
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg or not shutil.which("ffprobe"):
            self.skipTest("FFmpeg and ffprobe are needed for source duration check")
        with tempfile.TemporaryDirectory(prefix="cs-subtitle-source-") as directory:
            work = Path(directory)
            src, out, cues = work / "source.mp4", work / "result.mp4", work / "cues.json"
            subprocess.run([ffmpeg, "-v", "error", "-f", "lavfi", "-i", "color=c=white:s=360x640:r=30:d=1",
                            "-c:v", "libx264", "-threads", "2", str(src)], check=True)
            cues.write_text(json.dumps([cue(0, 1.2)]), encoding="utf-8")
            result = subprocess.run([sys.executable, str(SCRIPTS / "make_subtitles.py"), str(src), str(out),
                                     "--cues", str(cues), "--duration", "2"], text=True, capture_output=True)
            self.assertEqual(result.returncode, 2, result.stderr)
            self.assertIn("beyond the video duration of 1.000s", result.stderr)
            self.assertFalse(out.exists())

    def test_libass_can_find_tamil_glyphs_for_mixed_text(self):
        ffmpeg = shutil.which("ffmpeg")
        if not ffmpeg or not shutil.which("fc-match"):
            self.skipTest("libass/Fontconfig rendering probe needs FFmpeg and Fontconfig")
        if not resolve_font("tamil_body", "tamil", self.design)["path"]:
            self.skipTest("install a Tamil font for the real libass rendering probe")
        filters = subprocess.run([ffmpeg, "-hide_banner", "-filters"], text=True, capture_output=True, check=True).stdout
        if not any(line.split()[1:2] == ["ass"] for line in filters.splitlines()):
            self.skipTest("FFmpeg has no libass filter")
        ass, problems, _ = self.build([cue(0.2, 1.6, "VFD வேகம்")], duration_s=2)
        self.assertEqual(problems, [])
        with tempfile.TemporaryDirectory(prefix="cs-subtitle-tamil-") as directory:
            work = Path(directory)
            (work / "tamil.ass").write_text(ass, encoding="utf-8")
            result = subprocess.run([ffmpeg, "-hide_banner", "-v", "info", "-f", "lavfi", "-i",
                                     "color=c=white:s=360x640:r=30:d=2", "-vf", "ass=tamil.ass",
                                     "-f", "null", "-"], cwd=work, text=True, capture_output=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("fontselect:", result.stderr)
            self.assertNotIn("failed to find any fallback", result.stderr.lower())


if __name__ == "__main__":
    unittest.main(verbosity=2)
