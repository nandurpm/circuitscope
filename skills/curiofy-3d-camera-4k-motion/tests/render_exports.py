"""Standalone integration tests with genuine sibling helpers and synthetic inputs."""
from test_export import *
from PIL import Image
from playwright.sync_api import sync_playwright, Error
import subprocess

FONT = Path(subprocess.check_output(["fc-match", "-f", "%{file}", "Noto Sans Tamil"], text=True))
FACE = "@font-face{font-family:'Noto Sans Tamil';src:url('font.ttf')}"


class RenderTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.font = self.root / "font.ttf"
        self.font.write_bytes(FONT.read_bytes())
        self.hero = self.root / "hero.png"
        Image.new("RGB", (720, 1280), "red").save(self.hero)
        self.html = self.root / "index.html"
        options = dict(language="ta", fontsCss=FACE,
                       stationsHtml='<div id="pt" style="position:absolute;left:500px;top:600px;width:0;height:0"></div><img src="hero.png">',
                       overlayHtml='<div id="label">தமிழ்</div><div id="bar">Test</div>',
                       seekBodyJs="pinCallout('label','pt');",
                       camKeys=[[0,0,0,0,0,0],[3,200,0,0,5,0]])
        self.html.write_bytes(subprocess.check_output(["node","-e",
            "process.stdout.write(require(process.argv[1]).buildBaseShell(JSON.parse(process.argv[2])))",
            ROOT/"scripts/camera_3d_4k_engine.js", json.dumps(options)]))

    def test_assets(self):
        def frame(assets, family):
            capture.capture_chunk(self.html, self.root, [0], .5, 30, True, family, None, assets)
        with self.assertRaisesRegex(RuntimeError, 'undeclared'):
            frame([self.font], None)
        with self.assertRaises((RuntimeError, Error)):
            frame([self.hero, self.font], 'NoSuchFont123')
        frame([self.hero, self.font], 'Noto Sans Tamil')
        with patch("capture.shutil.disk_usage") as disk:
            disk.return_value.free = 0
            with self.assertRaisesRegex(OSError, 'Insufficient'):
                capture.render_frames(self.html, None, self.root/'test.mp4', 1)

    def test_replaced_image_changes_preview(self):
        self.html.write_text('<body style="margin:0"><img src="hero.png"><script>window.seek=()=>{}</script>')
        for color, channel in [("red", 0), ("blue", 2)]:
            Image.new("RGB", (720, 1280), color).save(self.hero)
            video = capture.render_frames(self.html, None, self.root/"preview.mp4",
                                          1/30, .5, workers=1, preview=True, assets=[self.hero])
            pixel = subprocess.check_output(["ffmpeg", "-v", "error", "-i", video,
                "-vf", "crop=8:8:32:32", "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"])
            self.assertGreater(pixel[channel], 220)
            self.assertLess(pixel[2-channel], 30)

    def test_overlay(self):
        with sync_playwright() as pw:
            browser = capture.launch_browser(pw.chromium)
            page = browser.new_page()
            page.goto(self.html.as_uri())
            for t in [0, 1, 2]:
                page.evaluate("t=>window.seek(t)", t)
                self.assertTrue(page.evaluate("""() => {
                  const r=label.getBoundingClientRect();
                  return !world.contains(bar) && bar.parentElement.id==='overlay' &&
                    Math.abs(r.x+r.width/2-pt.getBoundingClientRect().x)<.1;
                }"""))
            browser.close()

    def export(self, account, lang):
        root = self.root
        if lang == "ml":
            path = subprocess.check_output(["fc-match", "-f", "%{file}", "Noto Sans Malayalam"], text=True)
            self.font.write_bytes(Path(path).read_bytes())
            self.html.write_text(self.html.read_text().replace("Noto Sans Tamil","Noto Sans Malayalam").replace("தமிழ்","മലയാളം"))
        subprocess.run(["ffmpeg","-loglevel","error","-f","lavfi","-i",
                        "sine=frequency=440:duration=2.2:sample_rate=48000", root/"voice.wav"], check=True)
        text = "A motor turns."
        (root/"translation.txt").write_text(text)
        (root/"cues.json").write_text(json.dumps([dict(start=.4, end=2.5, text=text)]))
        cfg = dict(account=account, language=lang, topic="Test", narration="voice.wav",
                   cms_evidence=str(attest(root, account, lang)), workers=1,
                   html="index.html", visual_end=4, cover_hero="hero.png",
                   assets=[dict(path="font.ttf", source="Noto", license="OFL"),
                           dict(path="hero.png", source="test", license="owned")])
        if account is None:
            cfg.pop("account")
            cfg.pop("cms_evidence")
            cfg["profile"] = "generic"
        if lang == "ta":
            cfg.update(english_cues="cues.json", english_translation="translation.txt",
                       headline_ta="மின்சாரம்", title_en="Electricity")
        manifest = root/"project.json"
        manifest.write_text(json.dumps(cfg))
        try:
            with patch.object(prod, "EXPECTED_WORKBOOK_HASH", prod.hashlib.sha256(b"test-sheet").hexdigest()), patch.object(prod, "MIN_DURATION", 4):
                report = prod.render(manifest)
        except subprocess.CalledProcessError as exc:
            print(exc.stderr)
            raise
        out = root/"output"
        self.assertFalse((out/".work").exists())
        self.assertEqual(report["checks"]["social-1080"]["decode"], "pass")
        if lang == "ml":
            self.assertTrue(json.loads((out/"social-1080.outro.json").read_text()))

    def test_generic(self):
        self.export(None, "en")

    def test_tamil(self):
        self.export("circuitscope", "ta")

    def test_malayalam(self):
        self.export("personal", "ml")


if __name__ == "__main__":
    unittest.main()
