import json, subprocess, sys, tempfile, unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"scripts"))
from production import timeline, theme_for, language
from mix_audio_sfx import mix_master_audio, duration_of
from capture import workers_for

class Contract(unittest.TestCase):
    def test_minimum(self):
        for lang in ("ta","ml","en"):
            for seconds in (1,20,48,50,65):
                p=timeline(lang,seconds)
                self.assertGreaterEqual(p["final_seconds"],50)
                self.assertGreaterEqual(p["body_seconds"]+.00001,seconds+1)
    def test_tamil_outro(self):
        self.assertEqual(timeline("Tamil",65)["final_seconds"],67.2)
        self.assertEqual(timeline("ta",2)["outro_net"],1.2)
        self.assertEqual(timeline("ml",2)["outro_net"],0)
        with self.assertRaises(ValueError): timeline("ta",65,60)
    def test_theme_and_workers(self):
        self.assertEqual(theme_for("ta","motor"),"circuitscope")
        self.assertEqual(theme_for("en","historical invention"),"historical")
        self.assertIn(workers_for(0),(1,2))
    def test_audio_zero_cues_and_short_input(self):
        with tempfile.TemporaryDirectory() as tmp:
            vo=Path(tmp)/"vo.wav";out=Path(tmp)/"mix.m4a"
            subprocess.run(["ffmpeg","-v","error","-f","lavfi","-i","sine=frequency=450:duration=1","-y",vo],check=True)
            mix_master_audio(vo,out,2,[])
            self.assertAlmostEqual(duration_of(out),2,delta=.08)
            with self.assertRaises(ValueError): mix_master_audio(vo,out,.9,[])
    def test_js_shell(self):
        code="const x=require("+json.dumps(str(ROOT/"scripts/camera_3d_4k_engine.js"))+");const s=x.buildBaseShell({language:'ta'});if(!s.includes('lang=\"ta\"')||!s.includes('Noto Sans Tamil'))process.exit(1)"
        subprocess.run(["node","-e",code],check=True)

if __name__=="__main__": unittest.main()
