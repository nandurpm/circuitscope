"""Portable core-only installable archive without external media."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse
p=argparse.ArgumentParser();p.add_argument("out");a=p.parse_args()
root=Path(__file__).resolve().parent.parent
out=Path(a.out);out.parent.mkdir(parents=True,exist_ok=True)
with ZipFile(out,"w",ZIP_DEFLATED) as z:
    for f in sorted(root.rglob("*")):
        r=f.relative_to(root)
        if f.resolve() != out.resolve() and f.is_file() and not any(x in r.parts for x in ("__pycache__","sfx",".git","output")) and f.suffix not in (".pyc",".ttf",".otf",".woff",".woff2"):
            z.write(f,(Path(root.name)/r).as_posix())
with ZipFile(out) as z:
    assert z.testzip() is None
    assert root.name+"/SKILL.md" in z.namelist()
print(out)
