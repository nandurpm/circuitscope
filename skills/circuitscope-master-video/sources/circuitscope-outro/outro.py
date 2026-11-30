#!/usr/bin/env python3
"""Append the CircuitScope logo outro to any 1080x1920 video.
usage: python3 outro.py in.mp4 out.mp4 [--dur 1.6] [--overlap 0.4] [--logo logo.png] [--bg white]
Works on videos with or without an audio track. The logo is fitted to width on white (never redesigned/cropped).
Version 4: light-mode outro (white) is the permanent default and the approved signature. --bg only changes the letterbox colour around the
untouched logo raster (the shipped logo.png carries its own white field, so white stays the safest choice). Output is 48 kHz AAC."""
import argparse, subprocess, json, os
p = argparse.ArgumentParser(); p.add_argument('inp'); p.add_argument('out')
p.add_argument('--dur', type=float, default=1.6); p.add_argument('--overlap', type=float, default=0.4)
p.add_argument('--logo', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logo.png')); p.add_argument('--bg', default='white'); a = p.parse_args()
def probe(f, entry):
    return subprocess.run(['ffprobe','-v','error','-show_entries',entry,'-of','csv=p=0',f],capture_output=True,text=True).stdout.strip()
D = float(probe(a.inp, 'format=duration')); has_audio = bool(probe(a.inp, 'stream=codec_type').count('audio'))
fps = probe(a.inp, 'stream=r_frame_rate').split()[0] if probe(a.inp,'stream=r_frame_rate') else '30/1'
ov = a.overlap; total = D + a.dur - ov; off = D - ov
fc = (f"[1:v]scale=1080:-2,pad=1080:1920:0:(oh-ih)/2:{a.bg},setsar=1,fps=30,format=yuv420p[lg];"
      f"[0:v]fps=30,format=yuv420p[v0];[v0][lg]xfade=transition=fade:duration={ov}:offset={off}[v];"
      # sting: soft rising sweep + low thump, starting at the logo reveal
      f"aevalsrc='0.10*sin(2*PI*(500*t+650*t*t/{a.dur}))*sin(PI*t/{a.dur})*sin(PI*t/{a.dur})+0.18*sin(2*PI*65*t)*exp(-t*3)':d={a.dur}:s=44100,adelay={int(off*1000)}|{int(off*1000)}[st];")
if has_audio:
    fc += f"[0:a]apad=pad_dur={a.dur}[a0];[a0][st]amix=inputs=2:duration=first:normalize=0,afade=t=out:st={total-0.6}:d=0.6[aout]"
else:
    fc += f"[st]apad=whole_dur={total},afade=t=out:st={total-0.6}:d=0.6[aout]"
cmd = ['ffmpeg','-y','-v','error','-i',a.inp,'-loop','1','-t',str(a.dur+0.5),'-i',a.logo,'-filter_complex',fc,'-map','[v]','-map','[aout]',
       '-t',f'{total:.3f}','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-r','30','-movflags','+faststart',a.out]
subprocess.run(cmd, check=True); print(f'wrote {a.out}  ({total:.2f} s)')
