#!/usr/bin/env python3
"""Validate documentary inventory structure and exact local hashes, not legal/factual clearance."""
import argparse
import hashlib
import json
from pathlib import Path
import re

REQUIRED = ("id", "path", "type", "subject", "date", "source_url", "creator",
            "retrieved", "provenance", "rights_holder", "license", "license_url",
            "credit", "transformations", "sha256", "status")
TYPES = {"archival", "owned", "illustration", "recreation", "footage", "audio", "ai_reconstruction"}

def verify(project):
    root = Path(project).resolve()
    doc = json.loads((root / "asset_evidence.json").read_text(encoding="utf-8"))
    rows = doc.get("assets")
    if not isinstance(rows, list) or not rows:
        raise ValueError("Asset inventory is empty")
    if not (root / "credits.md").is_file():
        raise ValueError("credits.md is missing")
    ids = set()
    for r in rows:
        for key in REQUIRED:
            if not isinstance(r.get(key), str) or not r[key].strip():
                raise ValueError(f"{r.get('id', '?')}: missing {key}")
        ident = r["id"]
        if ident in ids:
            raise ValueError(f"Duplicate asset ID: {ident}")
        ids.add(ident)
        if r["type"] not in TYPES or r["status"] != "cleared" or r.get("commercial_use_reviewed") is not True:
            raise ValueError(f"{ident}: asset type or rights review incomplete")
        if not r["source_url"].startswith(("https://", "http://")) or not r["license_url"].startswith(("https://", "http://")):
            raise ValueError(f"{ident}: source/rights URL missing")
        if r["type"] == "archival" and not r.get("catalog_id"):
            raise ValueError(f"{ident}: archive item identification missing")
        if r["type"] in {"illustration", "recreation", "ai_reconstruction"} and not r.get("disclosure", "").strip():
            raise ValueError(f"{ident}: reconstruction disclosure missing")
        p = (root / r["path"]).resolve()
        if not p.is_relative_to(root) or not p.is_file():
            raise ValueError(f"{ident}: missing/outside-project file")
        h = hashlib.sha256()
        with p.open("rb") as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                h.update(chunk)
        if not re.fullmatch(r"[0-9a-fA-F]{64}", r["sha256"]) or h.hexdigest() != r["sha256"].lower():
            raise ValueError(f"{ident}: SHA-256 mismatch")
    return len(rows)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    args = parser.parse_args()
    try:
        n = verify(args.project)
    except (OSError, ValueError, TypeError, AttributeError) as exc:
        parser.exit(1, f"BLOCKED: {exc}\n")
    print(f"PASS: {n} inventory entries and local hashes; manual factual/rights/visual review still required.")

if __name__ == "__main__":
    main()
