"""Portable installable archive with catalogued audio."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse, hashlib, json
p=argparse.ArgumentParser();p.add_argument("out");a=p.parse_args()
root=Path(__file__).resolve().parent.parent
out=Path(a.out);out.parent.mkdir(parents=True,exist_ok=True)
catalog=json.loads((root/"sfx/catalog.json").read_text(encoding="utf-8"))
allowed={"sfx/"+item["file"] for item in catalog}
if len(allowed)!=60:
    raise ValueError("Expected 60 unique sound effects")
with ZipFile(out,"w",ZIP_DEFLATED) as z:
    for f in sorted(root.rglob("*")):
        r=f.relative_to(root)
        if r.parts[0]=="sfx" and r.as_posix() not in allowed | {"sfx/README.md","sfx/catalog.json"}:
            continue
        if f.resolve() != out.resolve() and f.is_file() and not any(x in r.parts for x in ("__pycache__","dist",".git","output")) and f.suffix not in (".pyc",".ttf",".otf",".woff",".woff2"):
            z.write(f,(Path(root.name)/r).as_posix())
with ZipFile(out) as z:
    for item in catalog:
        data=z.read(root.name+"/sfx/"+item["file"])
        if hashlib.sha256(data).hexdigest()!=item["sha256"]:
            raise ValueError("SFX checksum mismatch: "+item["file"])
    assert z.testzip() is None
    assert root.name+"/SKILL.md" in z.namelist()
print(out)
