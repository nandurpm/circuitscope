import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"scripts"))
import cs_design
from intake import extract
from render_budget import estimate
from make_subtitles import build_ass, verify_rendered_bounds
from prepare_source import prepare, PACKS

class ReliabilityTests(unittest.TestCase):
    def test_prompt_includes_both_scripts(self):
        result=extract("# Topic\n## 3. Original Tamil narration script\nவணக்கம்.\n## 4. Complete English subtitle translation\n1. Hello.\n\nUse the complete translation.\n## 5. Render\nRules")
        self.assertEqual(result,{"ta":"வணக்கம்.","en":"Hello."})

    def test_slow_renderer_is_not_ready_for_one_command(self):
        result=estimate(79,67.2)
        self.assertFalse(result["fits_one_command"])
        self.assertEqual(result["frames"],2016)

    def test_missing_tail_and_substituted_audio_rejected(self):
        sr=16000
        rng=np.random.default_rng(2)
        speech=rng.normal(0,.05,sr*3)
        original=np.concatenate([np.zeros(sr//2),speech,np.zeros(sr//2)])
        output=np.concatenate([np.zeros(int(sr*.4)),original,np.zeros(sr)])
        with patch.object(cs_design,"_decode_mono",side_effect=[original,output]):
            self.assertFalse(cs_design.verify_narration_in_output("a","b",.4)[0])
        with patch.object(cs_design,"_decode_mono",side_effect=[original,output[:sr*2]]):
            self.assertTrue(cs_design.verify_narration_in_output("a","b",.4)[0])
        with patch.object(cs_design,"_decode_mono",side_effect=[original,np.ones_like(output)*.05]):
            self.assertTrue(cs_design.verify_narration_in_output("a","b",.4)[0])

    @unittest.skipUnless(shutil.which("ffmpeg"),"ffmpeg required")
    def test_subtitle_pixels_within_requested_band(self):
        design=cs_design.load_design()
        cues=[{"start":.1,"end":2,"text":"The motor starts."},{"start":2,"end":5,"text":"The motor converts energy into mechanical motion."}]
        ass,problems,font=build_ass(cues,"light",design)
        self.assertFalse(problems,problems)
        self.assertFalse(verify_rendered_bounds(ass,font,design),verify_rendered_bounds(ass,font,design))

    def test_selected_archive_patches(self):
        with tempfile.TemporaryDirectory() as td:
            for slug in PACKS:
                if not (ROOT/"sources"/slug/"_bundle.tar.gz").is_file():
                    continue
                out=prepare(slug,Path(td)/slug)
                self.assertTrue((out/".circuitscope-v4.3.json").is_file())
                if slug=="shorts-3d":
                    self.assertNotIn("total + 1.2 > 50.0",(out/"engine/voice/tts.py").read_text())
                else:
                    self.assertIn("subtitleBottomEdgeY: 1840",(out/"kit/src/circuitscope.ts").read_text())
