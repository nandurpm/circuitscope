"""Short deterministic two-worker capture; not a full production quality test."""
import sys,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/"scripts"))
from capture import render_frames
from production import probe
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    html=root/"scene.html"
    html.write_text('<body style="margin:0;background:#fff"><div id="box" style="position:absolute;width:400px;height:400px;background:#2563eb"></div><script>window.seek=t=>document.querySelector("#box").style.left=(100+t*500)+"px"</script>')
    out=render_frames(html,None,root/"preview.mp4",.4,.5,workers=2,preview=True)
    v=probe(out)["streams"][0]
    assert (v["width"],v["height"])==(540,960)
    assert int(v["nb_frames"])==12
    render_frames(html,None,root/"preview.mp4",.4,.5,workers=2,preview=True)
    print("12-frame two-worker capture and cache resume passed")
