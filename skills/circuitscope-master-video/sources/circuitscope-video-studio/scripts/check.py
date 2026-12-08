#!/usr/bin/env python3
"""Built-in smoke test (Version 4): light-mode render + external-narration integration + subtitles + outro, plus one alternate theme.
Uses a SYNTHETIC tone as 'narration'. Does NOT test real Tamil speech, Blender, ASR or the 3D lanes."""
import json, pathlib, shutil, subprocess, sys, tempfile
root=pathlib.Path(__file__).resolve().parent
for exe in ('ffmpeg','ffprobe'):
    if not shutil.which(exe):sys.exit(f'MISSING {exe}')
try:import PIL,numpy
except ImportError as e:sys.exit(f'MISSING core Python requirement: {e}')
def run(theme):
    with tempfile.TemporaryDirectory() as t:
        t=pathlib.Path(t)
        plan={'scenes':[{'duration':3,'title':'MOTOR + ENERGY','visual':'motor','narration_ta':'மோட்டார் மின் ஆற்றலை மாற்றுகிறது.','caption_en':'A motor converts electrical energy.'},
                        {'duration':3,'title':'CONTROL ELECTRONICS','visual':'pcb','narration_ta':'கட்டுப்பாட்டு மின்னணு.','caption_en':'Control electronics manage it.'}]}
        (t/'plan.json').write_text(json.dumps(plan,ensure_ascii=False))
        subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i','sine=frequency=190:sample_rate=44100:duration=5.5','-ac','1',str(t/'narration.wav')],check=True)
        out=t/'render.mp4'
        args=[sys.executable,str(root/'create.py'),str(t/'plan.json'),'--narration',str(t/'narration.wav'),'--review-ready','--output',str(out)]
        if theme:args+=['--theme',theme]
        subprocess.run(args,check=True,stdout=subprocess.DEVNULL)
        r=subprocess.run([sys.executable,str(root.parents[2]/'scripts/probe_media.py'),str(out),'--v4'],capture_output=True,text=True)
        assert r.returncode==0,r.stdout+r.stderr
for th in (None,'dark_cinematic'):
    run(th);print(f'PASS ({th or "default light"}): 1080x1920 / 30 fps / H.264 / AAC 48 kHz / adaptive duration incl. outro / decode OK.')
print('NOT TESTED: real Tamil narration, Blender 3D lanes, ASR, Remotion/HyperFrames.')
