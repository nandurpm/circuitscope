#!/usr/bin/env python3
"""Read-only tool inventory and selected-renderer preflight. Never installs or renders."""
import argparse
import importlib.metadata
import importlib.util
import json
import os
import platform
import re
import shutil
import subprocess
import sys
from pathlib import Path

import cs_design

P = Path(__file__).resolve().parents[1]
COMMANDS = ("ffmpeg", "ffprobe", "blender", "node", "npm", "npx", "git", "chrome", "chromium", "bun")
MODULES = {
    "PIL": "Pillow", "numpy": "numpy", "scipy": "scipy", "fontTools": "fonttools",
    "cv2": "opencv-python", "playwright": "playwright", "faster_whisper": "faster-whisper", "bpy": "bpy",
}
SOURCES = (
    "shorts-3d", "blender-film", "video-engine", "hyperframes", "claude-video-studio",
    "reel-craft", "cinematic-3d", "remotion-skills", "circuitscope-outro",
    "circuitscope-video-studio", "story-reel-animator",
)
LANES = {
    "studio-2d": ("circuitscope-video-studio", "scripts/create.py"),
    "shorts-3d": ("shorts-3d", "engine/make_short.py"),
    "blender-film": ("blender-film", "skills/blender-film/tools/bridge.py"),
    "cinematic-3d": ("cinematic-3d", "scripts/render.mjs"),
    "remotion": ("reel-craft", "kit/package.json"),
    "hyperframes": ("hyperframes", "skills/hyperframes/scripts/plugin-cli.mjs"),
    "story-2d": ("story-reel-animator", "tools/render.py"),
}
# These checks do not make a claim about the upper end of supported releases.
MINIMUMS = {"node": (22,), "shorts-3d": (4, 2), "blender-film": (4, 4)}


def capture(binary, args):
    if not binary:
        return ""
    try:
        result = subprocess.run(
            [binary, *args], capture_output=True, text=True, errors="replace", timeout=8,
        )
        return result.stdout if result.returncode == 0 else ""
    except (OSError, subprocess.TimeoutExpired):
        return ""


def version_line(binary, flag):
    return next(iter(capture(binary, [flag]).splitlines()), "")


def version_parts(value):
    match = re.search(r"(?<![\d.])(\d+)\.(\d+)(?:\.(\d+))?", value)
    return tuple(int(p or 0) for p in match.groups()) if match else ()


def package_version(name):
    try:
        return importlib.metadata.version(name)
    except importlib.metadata.PackageNotFoundError:
        return None


def installed_node_package(project, name):
    """Read local package metadata; never let npm resolve or download a CLI."""
    try:
        data = json.loads((project / "node_modules" / name / "package.json").read_text(encoding="utf-8"))
        if data.get("name") != name:
            return None
        version = data.get("version")
        return version if isinstance(version, str) and re.fullmatch(
            r"\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]+)?", version
        ) else None
    except (OSError, UnicodeError, ValueError, AttributeError):
        return None


def browser_path():
    override = os.environ.get("CHROME_PATH")
    if override and Path(override).is_file():
        return override
    for name in ("google-chrome", "google-chrome-stable", "chrome", "chromium", "chromium-browser", "microsoft-edge", "msedge"):
        path = shutil.which(name)
        if path:
            return path
    local = [
        Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
        Path("/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge"),
    ]
    for var in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        if os.environ.get(var):
            base = Path(os.environ[var])
            local.extend([base / "Google/Chrome/Application/chrome.exe", base / "Microsoft/Edge/Application/msedge.exe"])
    return next((str(p) for p in local if p.is_file()), None)


def gather(root):
    commands = {name: shutil.which(name) for name in COMMANDS}
    mods = {name: importlib.util.find_spec(name) is not None for name in MODULES}
    filters = capture(commands["ffmpeg"], ["-hide_banner", "-filters"])
    encoders = capture(commands["ffmpeg"], ["-hide_banner", "-encoders"])
    caps = {
        "libass_subtitles": bool(re.search(r"(?m)^\s*\S+\s+ass\s+", filters)),
        "libx264": bool(re.search(r"(?m)^\s*\S+\s+libx264\s+", encoders)),
        "aac": bool(re.search(r"(?m)^\s*\S+\s+aac\s+", encoders)),
    }
    try:
        from PIL import features
        caps["pillow_raqm_tamil_shaping"] = bool(features.check("raqm"))
    except (ImportError, OSError):
        caps["pillow_raqm_tamil_shaping"] = False
    fonts = {
        "inter_bold": cs_design.resolve_font("title"),
        "inter_medium": cs_design.resolve_font("subtitle"),
        "noto_sans_tamil": cs_design.resolve_font("tamil_title", "tamil"),
    }
    font_checks = {
        "noto_sans_tamil": bool(fonts["noto_sans_tamil"]["path"]),
    }
    errors, _ = cs_design.audit()
    version_file = root / "VERSION"
    return {
        "system": platform.platform(), "python": platform.python_version(), "skill_root": str(root),
        "version": version_file.read_text(encoding="utf-8").strip() if version_file.is_file() else "?",
        "commands": commands, "python_modules": mods, "capabilities": caps, "fonts": fonts,
        "font_checks": font_checks,
        "source_folders": {name: (root / "sources" / name).is_dir() for name in SOURCES},
        "original_logo_present": (root / "sources/circuitscope-outro/logo.png").is_file(),
        "design_system_errors": errors,
    }


def selected_renderer(inv, lane, source_dir=None, project_dir=None):
    root = Path(inv["skill_root"])
    slug, entry = LANES[lane]
    source = source_dir.resolve() if source_dir else root / "sources" / slug
    if (source / entry).is_file():
        source_state = "entry_present"
    elif (source / "_bundle.tar.gz").is_file():
        source_state = "packed_only"
    elif source.is_dir():
        source_state = "entry_missing"
    else:
        source_state = "missing"
    errors, notes, versions = [], [], {}
    if source_state != "entry_present":
        errors.append(f"{slug}: {source_state}; locate and inspect the selected source pack, then pass --source-dir")
    if version_parts(inv["python"]) < (3, 10):
        errors.append("Python 3.10+ is required for the CircuitScope tooling")
    for tool in ("ffmpeg", "ffprobe"):
        stamp = version_line(inv["commands"][tool], "-version")
        if stamp:
            versions[tool] = stamp
        else:
            errors.append(f"{tool} not found or its version command failed")
    for cap, present in inv["capabilities"].items():
        if not present:
            errors.append(f"Final assembly capability missing: {cap}")
    for name, font in inv["fonts"].items():
        if not font["path"]:
            errors.append(f"No usable font resolved for {name}")
        elif font["fallback"]:
            notes.append(f"{name}: fallback in use; inspect rendered glyphs and layout")
    tamil_ok = inv.get("font_checks", {}).get(
        "noto_sans_tamil", bool(inv["fonts"].get("noto_sans_tamil", {}).get("path"))
    )
    if not tamil_ok:
        errors.append("Noto Sans Tamil font check failed")
    if inv["design_system_errors"]:
        errors.append("Central design audit failed")
    if not inv["original_logo_present"]:
        errors.append("Original outro logo is missing")

    if not inv['python_modules']['numpy']:
        errors.append('NumPy is required for final narration integrity checks')
    required_python = {
        "studio-2d": ("numpy", "PIL"),
        "shorts-3d": ("numpy", "scipy", "PIL"),
        "blender-film": ("numpy", "scipy"),
        "story-2d": ("numpy", "PIL", "playwright"),
    }.get(lane, ())
    for module in required_python:
        if not inv["python_modules"][module]:
            errors.append(f"Python dependency missing in the current interpreter: {MODULES[module]}")
        elif (version := package_version(MODULES[module])):
            versions[MODULES[module]] = version
            limits = {
                ("studio-2d", "PIL"): ((10, 0), (13, 0)),
                ("studio-2d", "numpy"): ((1, 24), (3, 0)),
                ("shorts-3d", "PIL"): ((10, 0), None),
                ("shorts-3d", "numpy"): ((1, 26), None),
                ("shorts-3d", "scipy"): ((1, 11), None),
            }
            low, high = limits.get((lane, module), (None, None))
            parts = version_parts(version)
            if (low and (not parts or parts[:2] < low)) or (high and parts[:2] >= high):
                errors.append(f"{MODULES[module]} {version} is outside the selected source's declared range")
    if lane in ("shorts-3d", "blender-film"):
        stamp = version_line(inv["commands"]["blender"], "--version")
        versions["blender"] = stamp or None
        if version_parts(stamp) < MINIMUMS[lane]:
            errors.append("Blender missing or below the selected lane's minimum version")
        notes.append("Actual GPU/backend, scene scripts and first render remain unverified.")
    if lane in ("cinematic-3d", "remotion", "hyperframes"):
        stamp = version_line(inv["commands"]["node"], "--version")
        versions["node"] = stamp or None
        if version_parts(stamp) < MINIMUMS["node"]:
            errors.append("Node.js 22+ missing or its version could not be verified")
        browser = browser_path()
        if lane == "cinematic-3d" and not browser:
            errors.append("Chrome/Chromium/Edge not found (or set CHROME_PATH)")
        elif not browser:
            notes.append("No browser found on PATH or standard locations; separately verify the renderer's managed browser.")
        notes.append("Browser/WebGL execution and render output still require a local smoke test.")
    if lane in ("remotion", "hyperframes"):
        project = project_dir.resolve() if project_dir else source / "kit" if lane == "remotion" else None
        if project is None:
            errors.append("Pass --project-dir for the existing HyperFrames project and its installed, pinned CLI")
        else:
            names = ("remotion", "@remotion/cli") if lane == "remotion" else ("hyperframes",)
            for package in names:
                version = installed_node_package(project, package)
                versions[package] = version
                if not version:
                    errors.append(f"Local {package} metadata missing at {project}/node_modules")
                elif lane == "remotion" and version != "4.0.536":
                    errors.append(f"{package} {version} differs from the Reel Craft snapshot pin 4.0.536")
            if not (project / "package-lock.json").is_file():
                notes.append("No npm lockfile found; save the reviewed dependency lock for a reproducible repeat.")
    if lane == "story-2d":
        notes.append("Confirm a compatible local Chromium via Playwright before render; avoid the specialist auto-installer.")
    if lane == "studio-2d":
        notes.append("2.5D illustrative only; the synthetic smoke test is not validation of Tamil narration.")
    renderer_status = "ready_for_smoke_test" if not errors else "not_ready"
    source_exists = source_state in ("entry_present", "entry_missing", "packed_only")
    return {
        "renderer": lane, "source_dir": str(source), "source_state": source_state, "entry": entry,
        "source_exists": source_exists,
        "source_status": "present" if source_state == "entry_present" else source_state,
        "renderer_status": renderer_status,
        "status": "blocked" if errors else "ready_for_smoke_test",
        "tool_versions": versions, "checks_failed": errors, "limitations": notes,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true")
    parser.add_argument("--renderer", choices=LANES, help="Check prerequisites of exactly one renderer")
    parser.add_argument("--source-dir", type=Path, help="Expanded root of the selected source pack")
    parser.add_argument("--project-dir", type=Path, help="Remotion or HyperFrames project with local node_modules")
    args = parser.parse_args()
    if (args.source_dir or args.project_dir) and not args.renderer:
        parser.error("--source-dir and --project-dir require --renderer")
    if args.project_dir and args.renderer not in ("remotion", "hyperframes"):
        parser.error("--project-dir only applies to Remotion and HyperFrames")
    res = gather(P)
    lane = selected_renderer(res, args.renderer, args.source_dir, args.project_dir) if args.renderer else None
    if lane:
        res["preflight"] = lane
    if args.json:
        # Keep the existing inventory shape for consumers even though display uses family.
        res["fonts"] = {k: {"path": v["path"], "fallback": v["fallback"]} for k, v in res["fonts"].items()}
        print(json.dumps(res, indent=2))
    else:
        print(f'CircuitScope Master Video {res["version"]} - read-only dependency check')
        for k, v in res["commands"].items():
            print(f"  {k:10} {v or 'not found'}")
        print("Python modules:", ", ".join(f"{k}={'yes' if v else 'no'}" for k, v in res["python_modules"].items()))
        print("FFmpeg/Pillow:", ", ".join(f"{k}={'yes' if v else 'NO'}" for k, v in res["capabilities"].items()))
        print("Noto Sans Tamil:", "OK" if res["font_checks"]["noto_sans_tamil"] else "MISSING")
        for k, v in res["fonts"].items():
            fallback = f' (fallback: {v["family"]})' if v["path"] and v["fallback"] else ""
            print(f'  font {k:16} {v["path"] or "MISSING"}{fallback}')
        print("Source folders:", sum(res["source_folders"].values()), "of", len(SOURCES))
        print("Original logo:", "found" if res["original_logo_present"] else "MISSING")
        print("Design system:", "OK" if not res["design_system_errors"] else "; ".join(res["design_system_errors"]))
        if lane:
            print(
                f'{lane["renderer"]}: {lane["renderer_status"]}; '
                f'source {lane["source_status"]} '
                f'(exists={str(lane["source_exists"]).lower()}): {lane["source_dir"]}'
            )
            for tool, version in lane["tool_versions"].items():
                print(f"  {tool}: {version or 'not verified'}")
            for reason in lane["checks_failed"]:
                print(f"  BLOCKED: {reason}")
            for note in lane["limitations"]:
                print(f"  NOTE: {note}")
    return 1 if lane and lane["checks_failed"] else 0


if __name__ == "__main__":
    sys.exit(main())
