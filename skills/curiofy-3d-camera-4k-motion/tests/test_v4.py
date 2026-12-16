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

    def test_camera_stays_steady_without_losing_keyframed_motion(self):
        engine = str(ROOT / "scripts/camera_3d_4k_engine.js")
        code = r'''
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {buildBaseShell} = require(process.argv[1]);

function scene(options) {
  const elements = new Map();
  const sandbox = {window: {}, document: {getElementById(id) {
    if (!elements.has(id)) elements.set(id, {style: {}});
    return elements.get(id);
  }}};
  const html = buildBaseShell(options);
  vm.runInNewContext(html.split('<script>')[1].split('</script>')[0], sandbox);
  return async t => {
    await sandbox.window.seek(t);
    return elements.get('world').style.transform;
  };
}

(async () => {
  const hold = scene({camKeys: [[0, 3, 8, 20, 2, 1], [4, 3, 8, 20, 2, 1]]});
  assert.equal(await hold(0), await hold(0.73));
  assert.equal(await hold(0), await hold(4));
  const move = scene({camKeys: [[0, 0, 0, 0, 0, 0], [2, 40, 20, 80, 6, 4]]});
  assert.equal(await move(1), 'translateZ(40px) rotateY(3deg) rotateX(2deg) translate3d(-20px, -10px, 0px)');
  assert.notEqual(await move(0.033), await move(0));
  assert.equal(await move(2), await move(3));
  const floating = scene({cameraFloat: true});
  assert.notEqual(await floating(0), await floating(0.73));
})().catch(error => { console.error(error); process.exitCode = 1; });
'''
        subprocess.run(["node", "-e", code, engine], check=True)

if __name__=="__main__": unittest.main()
