"""Selected-lane doctor contract: no real executables, browsers, or package installs."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import doctor


class SelectedRendererTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.inv = {
            "skill_root": str(self.root), "python": "3.12.1", "design_system_errors": [],
            "original_logo_present": True,
            "commands": dict.fromkeys(doctor.COMMANDS),
            "python_modules": dict.fromkeys(doctor.MODULES, True),
            "capabilities": {
                key: True for key in ("libass_subtitles", "libx264", "aac", "pillow_raqm_tamil_shaping")
            },
            "fonts": {"noto_sans_tamil": {"path": "/example/NotoTamil.ttf", "fallback": False}},
        }
        versions = {
            "ffmpeg": "ffmpeg version 7.1.1", "ffprobe": "ffprobe version 7.1.1",
            "blender": "Blender 4.3.2", "node": "v22.16.0",
        }
        for tool in versions:
            self.inv["commands"][tool] = tool
        probe = patch.object(doctor, "version_line", side_effect=lambda cmd, flag: versions.get(cmd, ""))
        self.addCleanup(probe.stop)
        self.probe = probe.start()
        browser = patch.object(doctor, "browser_path", return_value="/example/chrome")
        self.addCleanup(browser.stop)
        browser.start()
        self.versions = {"numpy": "2.2.0", "Pillow": "12.0.0", "scipy": "1.16.0", "playwright": "1.57.0"}
        packages = patch.object(doctor, "package_version", side_effect=self.versions.get)
        self.addCleanup(packages.stop)
        packages.start()

    def write_entry(self, lane, root=None):
        slug, entry = doctor.LANES[lane]
        source = root or self.root / "sources" / slug
        file = source / entry
        file.parent.mkdir(parents=True, exist_ok=True)
        file.touch()
        return source

    @staticmethod
    def write_package(project, name, version):
        file = project / "node_modules" / name / "package.json"
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps({"name": name, "version": version}), encoding="utf-8")

    def test_minimal_pack_is_distinguished_from_existing_archive_and_expanded_runtime(self):
        first = doctor.selected_renderer(self.inv, "shorts-3d")
        self.assertEqual(first["source_state"], "missing")
        source = self.root / "sources" / "shorts-3d"
        source.mkdir(parents=True)
        (source / "_bundle.tar.gz").touch()
        second = doctor.selected_renderer(self.inv, "shorts-3d")
        self.assertEqual(second["source_state"], "packed_only")
        self.assertTrue(second["source_exists"])
        self.assertEqual(second["source_status"], "packed_only")
        self.assertEqual(second["renderer_status"], "not_ready")
        self.assertEqual(second["status"], "blocked")
        expanded = self.write_entry("shorts-3d", self.root / "expanded")
        result = doctor.selected_renderer(self.inv, "shorts-3d", expanded)
        self.assertEqual(result["source_state"], "entry_present")
        self.assertTrue(result["source_exists"])
        self.assertEqual(result["source_status"], "present")
        self.assertEqual(result["renderer_status"], "ready_for_smoke_test")
        self.assertEqual(result["status"], "ready_for_smoke_test")

    def test_selected_preflight_does_not_probe_other_renderer_binaries(self):
        self.write_entry("studio-2d")
        result = doctor.selected_renderer(self.inv, "studio-2d")
        self.assertEqual(result["status"], "ready_for_smoke_test")
        self.assertEqual({call.args[0] for call in self.probe.call_args_list}, {"ffmpeg", "ffprobe"})

    def test_blender_lane_uses_its_own_minimum(self):
        self.write_entry("blender-film")
        result = doctor.selected_renderer(self.inv, "blender-film")
        self.assertIn("Blender missing or below the selected lane's minimum version", result["checks_failed"])

    def test_remotion_uses_installed_local_snapshot_versions_without_running_npm(self):
        source = self.write_entry("remotion")
        project = source / "kit"
        self.write_package(project, "remotion", "4.0.536")
        self.write_package(project, "@remotion/cli", "4.0.536")
        result = doctor.selected_renderer(self.inv, "remotion")
        self.assertEqual(result["status"], "ready_for_smoke_test")
        self.assertEqual(result["tool_versions"]["node"], "v22.16.0")
        self.assertEqual(result["tool_versions"]["@remotion/cli"], "4.0.536")
        self.write_package(project, "@remotion/cli", "4.0.545")
        self.assertEqual(doctor.selected_renderer(self.inv, "remotion")["status"], "blocked")
        self.assertNotIn("npm", {call.args[0] for call in self.probe.call_args_list})

    def test_hyperframes_guidance_does_not_imply_a_runtime(self):
        self.write_entry("hyperframes")
        result = doctor.selected_renderer(self.inv, "hyperframes")
        self.assertEqual(result["status"], "blocked")
        self.assertTrue(any("--project-dir" in failure for failure in result["checks_failed"]))
        project = self.root / "project"
        self.write_package(project, "hyperframes", "0.7.8")
        result = doctor.selected_renderer(self.inv, "hyperframes", project_dir=project)
        self.assertEqual(result["status"], "ready_for_smoke_test")
        self.assertEqual(result["tool_versions"]["hyperframes"], "0.7.8")

    def test_studio_reports_declared_dependency_version_conflict(self):
        self.write_entry("studio-2d")
        self.versions["Pillow"] = "13.0.0"
        result = doctor.selected_renderer(self.inv, "studio-2d")
        self.assertEqual(result["status"], "blocked")
        self.assertTrue(any("Pillow 13.0.0" in failure for failure in result["checks_failed"]))

    def test_missing_libass_and_missing_tamil_shaping_are_clear_preflight_blockers(self):
        self.write_entry("studio-2d")
        self.inv["capabilities"].update(libass_subtitles=False, pillow_raqm_tamil_shaping=False)
        result = doctor.selected_renderer(self.inv, "studio-2d")
        self.assertTrue(any("libass_subtitles" in failure for failure in result["checks_failed"]))
        self.assertTrue(any("pillow_raqm_tamil_shaping" in failure for failure in result["checks_failed"]))
        self.assertEqual(result["status"], "blocked")

    def test_missing_noto_sans_tamil_is_a_clear_preflight_blocker(self):
        self.write_entry("studio-2d")
        self.inv["fonts"]["noto_sans_tamil"]["path"] = None
        result = doctor.selected_renderer(self.inv, "studio-2d")
        self.assertTrue(any("Noto Sans Tamil" in failure for failure in result["checks_failed"]))
        self.assertEqual(result["status"], "blocked")


if __name__ == "__main__":
    unittest.main()
