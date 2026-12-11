from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from package_skill import save_zip


class OptionalPackages(unittest.TestCase):
    def test_core_contains_no_sources_and_is_reproducible(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            one, two = folder / "one.zip", folder / "two.zip"
            save_zip(one, [], False)
            save_zip(two, [], False)
            self.assertEqual(one.read_bytes(), two.read_bytes())
            with ZipFile(one) as z:
                self.assertFalse(any("/sources/" in name for name in z.namelist()))
                z.extractall(folder / "core")
            self.assert_validator(folder / "core" / "circuitscope-master-video", True)
            with self.assertRaises(FileExistsError):
                save_zip(one, [], False)

    def test_private_pack_contains_only_the_requested_sources(self):
        if not (ROOT / "sources" / "circuitscope-outro").is_dir():
            self.skipTest("This optional source is not installed")
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            path = folder / "selected.zip"
            save_zip(path, ["circuitscope-outro"], True)
            with ZipFile(path) as z:
                names = [name for name in z.namelist() if "/sources/" in name]
                self.assertTrue(any(name.endswith("/logo.png") for name in names))
                self.assertTrue(all("/sources/circuitscope-outro/" in name for name in names))
                z.extractall(folder)
            self.assert_validator(folder / "circuitscope-master-video", True)

    def test_rejects_unapproved_source_pack_and_unknown_source(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "forbidden.zip"
            with self.assertRaisesRegex(ValueError, "require --private-use"):
                save_zip(path, ["circuitscope-outro"], False)
            with self.assertRaisesRegex(ValueError, "Unknown source"):
                save_zip(path, ["../../outside"], True)
            self.assertFalse(path.exists())

    def test_manifest_examples_are_checked_not_pretended_complete(self):
        with tempfile.TemporaryDirectory() as folder:
            folder = Path(folder)
            path = folder / "core.zip"
            save_zip(path, [], False)
            with ZipFile(path) as z:
                z.extractall(folder)
            skill = folder / "circuitscope-master-video"
            manifest = skill / "SOURCE_MANIFEST.json"
            data = json.loads(manifest.read_text(encoding="utf-8"))
            self.assertEqual(data["edition"], "CircuitScope Master Video V4.3.1")
            self.assertEqual(data["release_channel"], "public-development")
            self.assertTrue(data["contains_private_workflow_sources"])
            self.assertTrue(data["contains_user_assets"])
            self.assertFalse(data["public_release_ready"])
            self.assertFalse(data["redistribution_cleared"])
            source = next(row for row in data["sources"] if row["slug"] == "hyperframes")
            self.assertTrue(all(row["redistribution_status"] == "not_cleared_private_workflow_only"
                                for row in data["sources"]))
            self.assertEqual(source["font_filename_list_scope"], "examples")
            self.assertNotIn("removed_font_filenames", source)
            self.assertGreater(source["font_binaries_removed"], len(source["removed_font_filename_examples"]))
            source["font_filename_list_scope"] = "complete"
            manifest.write_text(json.dumps(data), encoding="utf-8")
            self.assertIn("invalid font-removal metadata: hyperframes", self.assert_validator(skill, False))

    def assert_validator(self, skill: Path, expected_ok: bool) -> str:
        result = subprocess.run([sys.executable, str(skill / "scripts" / "validate_package.py")],
                                capture_output=True, text=True, check=False)
        output = result.stdout + result.stderr
        self.assertEqual(result.returncode == 0, expected_ok, output)
        return output


if __name__ == "__main__":
    unittest.main()
