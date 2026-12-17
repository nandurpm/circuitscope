import json
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import production as prod
import capture


def attest(folder, account, lang):
    record = dict(workbook_id="test-sheet",
                  checked_at=datetime.now(timezone(timedelta(hours=5, minutes=30))).isoformat(),
                  account=account, topic="Test", language=lang, coverage_gaps=[],
                  reviewer="synthetic fixture", disposition="EXISTING",
                  content_id="CS-0001" if account == "circuitscope" else "PER-0001",
                  tabs_read=["Topic Register", "Personal Reels", "Publishing Log",
                             "Production Tracker", "Idea Bank", "Duplicate Review", "Upcoming Calendar"])
    path = folder / "check.json"
    path.write_text(json.dumps(record))
    return path


@patch.object(prod, "EXPECTED_WORKBOOK_HASH", prod.hashlib.sha256(b"test-sheet").hexdigest())
class ExportTests(unittest.TestCase):
    def test_long_disk_estimates(self):
        for seconds in (50, 65):
            estimate = capture.disk_budget([250000,400000,600000,300000,350000], seconds*30)
            self.assertTrue(1e9 < estimate < 6e9)
        self.assertEqual(prod.theme_for("en","motors"), "industrial")

    def test_attestation(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = attest(Path(tmp), "circuitscope", "ta")
            record = json.loads(path.read_text())
            args = path, "circuitscope", "Test", "ta"
            self.assertEqual(prod.validate_cms(*args), "CS-0001")
            for fields in [dict(content_id=x) for x in ("CSjunk", "CS-12", "PER-0001", "CS-0000")] + [
                    dict(checked_at=y+"-01-01T00:00:00+05:30") for y in ("2020", "2099")]:
                path.write_text(json.dumps({**record, **fields}))
                with self.assertRaises(ValueError):
                    prod.validate_cms(*args)

    def test_theme(self):
        for topic in ("workspace sensor", "Knight's tour"):
            self.assertEqual(prod.theme_for("en", topic), "curiofy")
        self.assertEqual(prod.theme_for("en", "Night sky"), "electric-cyan")

    def test_cache(self):
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "input"
            asset = Path(tmp) / "image"
            asset.write_text("red")
            def key(version):
                return capture.fingerprint(f, [asset], 1, 30, 1, False, None, version, None)
            f.write_text("red")
            a = key("1")
            self.assertNotEqual(a, key("2"))
            asset.write_text("blue")
            self.assertNotEqual(a, key("1"))
            asset.write_text("red")
            with patch.object(capture, "__file__", str(f)):
                self.assertNotEqual(key("1"), a)
