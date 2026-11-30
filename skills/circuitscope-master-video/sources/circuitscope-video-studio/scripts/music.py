#!/usr/bin/env python3
"""Synthesize original (non-copyrighted) quiet electronic underscore and short transitions."""
import argparse, pathlib, wave
import numpy as np

def make_music(duration,out,sr=24000):
    n=int(duration*sr); t=np.arange(n,dtype=np.float64)/sr
    # Original restrained underscore: warm pad, arpeggiated plucks, subtle transition risers.
    chords=[(110.0,164.81,220.0),(98,146.83,196),(130.81,196,261.63),(110,164.81,220)]
    y=np.zeros(n,dtype=np.float64)
    chord_time=6.0
    for ch_idx,ch in enumerate(chords):
        start=ch_idx*chord_time; stop=min(duration,start+chord_time)
        if start>=duration:break
        i0=int(start*sr);i1=int(stop*sr);seg=t[i0:i1]-start
        gain=np.minimum(1,np.minimum(seg/0.8,np.maximum(0,stop-start-seg)/0.8))
        tone=sum(np.sin(2*np.pi*f*seg)*0.011+np.sin(2*np.pi*2*f*seg)*0.002 for f in ch)
        y[i0:i1]+=tone*gain
    # Repeat chord progression if runtime >24s.
    if duration>24:
        base=y[:min(int(24*sr),len(y))].copy()
        for start in range(24,int(duration),24):
            q=min(len(base),len(y)-start*sr)
            if q>0:y[start*sr:start*sr+q]+=base[:q]*.8
    for sec in np.arange(0,duration,.5):
        i0=int(sec*sr); length=min(int(.21*sr),n-i0)
        if length<=0:break
        tt=np.arange(length)/sr
        freq=[329.6,392,493.9,392,293.66,392,440,392][int(sec*2)%8]
        y[i0:i0+length]+=0.012*np.exp(-tt*22)*np.sin(2*np.pi*freq*tt)
    for sec in np.arange(0,duration,2):
        i0=int(sec*sr);length=min(int(.35*sr),n-i0)
        if length<=0:break
        tt=np.arange(length)/sr
        y[i0:i0+length]+=0.010*np.exp(-tt*15)*np.sin(2*np.pi*(90*tt-42*tt*tt))
    fade=np.minimum(1,np.minimum(t/0.55,np.maximum(0,duration-t)/0.9))
    y=np.clip(y*fade,-.9,.9)
    p=pathlib.Path(out);p.parent.mkdir(parents=True,exist_ok=True)
    with wave.open(str(p),'wb') as wf:
        wf.setnchannels(1);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes((y*32767).astype('<i2').tobytes())
    return p

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--duration',type=float,required=True);ap.add_argument('--out',default='original_bgm.wav');a=ap.parse_args();print(make_music(a.duration,a.out))
