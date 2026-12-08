#!/usr/bin/env python3
"""Create a deterministic CircuitScope ZIP, with no specialist sources by default."""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "circuitscope-master-video"
TOP_FILES = ("SKILL.md", "VERSION", "SOURCE_MANIFEST.json")
CORE_DIRS = ("design", "references", "scripts", "templates", "tests")
SKIP_PARTS = {".git", "__pycache__", ".pytest_cache", ".mypy_cache", ".venv", "node_modules"}
SKIP_SUFFIXES = {".pyc", ".pyo", ".ttf", ".otf", ".woff", ".woff2", ".eot", ".ttc"}


def members(directory: Path, root: Path):
    for path in sorted(directory.iterdir()):
        if path.name in SKIP_PARTS or path.suffix.lower() in SKIP_SUFFIXES:
            continue
        if path.is_symlink():
            raise ValueError(f"Refusing symbolic link: {path.relative_to(root)}")
        if path.is_dir():
            yield from members(path, root)
        elif path.is_file():
            yield path
        else:
            raise ValueError(f"Not a regular file: {path.relative_to(root)}")


def save_zip(out: Path, sources: list[str], private_use: bool, root: Path = ROOT) -> None:
    root = root.resolve()
    manifest = json.loads((root / "SOURCE_MANIFEST.json").read_text(encoding="utf-8"))
    known = {row["slug"] for row in manifest["sources"]}
    chosen = sorted(set(sources))
    if set(chosen) - known:
        raise ValueError("Unknown source: " + ", ".join(sorted(set(chosen) - known)))
    if chosen and not private_use:
        raise ValueError("Source packs require --private-use; inventory labels do not grant redistribution rights.")
    folders = [root / d for d in CORE_DIRS] + [root / "sources" / slug for slug in chosen]
    # Media assets require the same explicit private-use acknowledgement as source packs.
    if private_use and (root / "assets").is_dir():
        folders.append(root / "assets")
    paths = [root / name for name in TOP_FILES]
    for folder in folders:
        if not folder.is_dir() or folder.is_symlink() or not folder.is_relative_to(root) or folder.resolve() != folder:
            raise ValueError(f"Missing or unsafe source directory: {folder.relative_to(root)}")
        paths.extend(members(folder, root))
    for path in paths:
        if not path.is_file() or path.is_symlink():
            raise ValueError(f"Missing or unsafe file: {path.relative_to(root)}")
    if out.suffix.lower() != ".zip" or out.resolve().is_relative_to(root):
        raise ValueError("Use a .zip output path outside the skill source directory.")
    selection = {
        "schema": 1,
        "kind": "private-selected-sources" if chosen else "core-only",
        "sources": chosen,
        "redistribution_clearance": "not asserted",
    }
    # Exclusive creation: never replace a previous export or follow an output link.
    with out.open("xb") as stream:
        try:
            with ZipFile(stream, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
                def add(name, data):
                    entry = ZipInfo(f"{PREFIX}/{name}", date_time=(1980, 1, 1, 0, 0, 0))
                    entry.create_system = 3
                    entry.external_attr = 0o100644 << 16
                    archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
                for path in sorted(paths):
                    add(path.relative_to(root).as_posix(), path.read_bytes())
                add("PACKAGE_SELECTION.json", (json.dumps(selection, sort_keys=True, indent=2) + "\n").encode())
        except BaseException:
            stream.close()
            os.unlink(out)
            raise


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True, help="New ZIP outside the skill folder")
    parser.add_argument("--source", action="append", default=[], metavar="SLUG", help="Explicit specialist source to include; repeat as needed")
    parser.add_argument("--private-use", action="store_true", help="Acknowledge that selected sources are only for the authorized private workflow")
    args = parser.parse_args()
    try:
        save_zip(args.output, args.source, args.private_use)
    except (OSError, ValueError) as exc:
        print(f"Package not created: {exc}", file=sys.stderr)
        return 2
    print(f"Created {args.output} ({args.output.stat().st_size:,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
