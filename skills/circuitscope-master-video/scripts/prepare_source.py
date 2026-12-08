#!/usr/bin/env python3
"""Apply CircuitScope V4.3 compatibility patches to selected private source archives.

Extract only inspected local source packs; do not download, execute or publish them.
"""
import argparse, hashlib, json, re, shutil, tarfile
from pathlib import Path
from cs_design import load_design

ROOT = Path(__file__).resolve().parents[1]
PACKS = {
    "shorts-3d": "b3db1e7af1d36114b736423ab3c1b7523ea59528",
    "reel-craft": "4647cbc71f9fcefbe74d5c65bc6053a550889f4e",
}

def replace_exact(path, old, new):
    source = path.read_text(encoding="utf-8")
    if source.count(old) != 1:
        raise ValueError(f"Unexpected source version: {path}, missing or duplicate patch target")
    path.write_text(source.replace(old,new), encoding="utf-8")

def prepare(slug, destination, root=ROOT):
    archive = root / "sources" / slug / "_bundle.tar.gz"
    if slug not in PACKS:
        raise ValueError("Only supported compatibility patches: " + ", ".join(PACKS))
    payload = archive.read_bytes()
    sha = hashlib.sha1(f"blob {len(payload)}\0".encode()+payload).hexdigest()
    if sha != PACKS[slug]:
        raise ValueError("Archive differs from audited snapshot; inspect and update patch")
    destination.mkdir(parents=True, exist_ok=False)
    try:
        with tarfile.open(archive) as tar:
            for member in tar:
                target = (destination / member.name).resolve()
                if not target.is_relative_to(destination.resolve()) or not (member.isdir() or member.isfile()):
                    raise ValueError(f"Unsafe archive member: {member.name}")
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                else:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with tar.extractfile(member) as source, target.open("xb") as dest:
                        shutil.copyfileobj(source, dest)
        if slug == "shorts-3d":
            engine = destination / "engine"
            replace_exact(engine/"voice/tts.py", '    if total + 1.2 > 50.0:\n        sys.exit(f"REPORT: narration {dur:.2f}s -> {total:.2f}s + 1.2s outro exceeds the 50 s limit. Narration NOT cut or sped up; ask the user.")\n', '')
            replace_exact(engine/"make_short.py", '    if total + 1.2 > 50.0:\n        print(f"  warning: total {total:.1f}s + 1.2s outro exceeds the 50 s CircuitScope maximum")\n', '')
            replace_exact(engine/"make_short.py", '3 <= dur <= 50', 'dur > 0')
            replace_exact(engine/"make_short.py", 'length outside 3-50 s (V4 cap)', 'invalid duration')
            replace_exact(engine/"overlay/draw.py", '        self._caption(layer, t_global)', '        # V4.3: central ASS subtitle burn-in after rendering; no duplicate captions.')
        else:
            design = load_design()
            st = design["layout"]["subtitle"]
            ts = destination/"kit/src/circuitscope.ts"
            replace_exact(ts, "subtitleBottomEdgeY: 1480", f"subtitleBottomEdgeY: {st['bottom_edge_y']}")
            replace_exact(ts, "lineHeight: 1.3", "lineHeight: 1.08")
            replace_exact(ts, 'padding: "14px 22px"', f'padding: "{st["box_padding_px"]}px", boxSizing: "border-box" as const, maxHeight: 120')
        (destination/".circuitscope-v4.3.json").write_text(json.dumps({"slug":slug,"archive_git_sha":sha,"patched":True},indent=2)+"\n")
    except BaseException:
        shutil.rmtree(destination)
        raise
    return destination

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("slug", choices=PACKS)
    p.add_argument("destination", type=Path)
    a=p.parse_args()
    print(prepare(a.slug,a.destination))
