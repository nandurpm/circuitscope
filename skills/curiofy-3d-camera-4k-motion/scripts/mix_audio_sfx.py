#!/usr/bin/env python3
"""Checked narration-preserving audio mixer; supports zero effects or music."""
import json, math, os, subprocess
from pathlib import Path

SKILL_SFX_DIR = Path(__file__).resolve().parent.parent / "sfx"

def run(args):
    return subprocess.run([str(a) for a in args], check=True, capture_output=True, text=True)

def duration_of(path):
    data = json.loads(run(["ffprobe","-v","error","-show_entries","format=duration","-of","json",path]).stdout)
    return float(data["format"]["duration"])

def mix_master_audio(vo_path, out_m4a, duration, cues=(), bgm_path=None, vo_speed=1.0,
                     bgm_vol=0.14, lead=0.4, tail=0.6):
    if not math.isfinite(duration) or duration <= 0 or not 0.5 <= vo_speed <= 2:
        raise ValueError("invalid duration or voice speed")
    if duration_of(vo_path)/vo_speed + lead + tail > duration + 0.015:
        raise ValueError("duration would truncate narration or required padding")
    if not 0 <= bgm_vol <= .20:
        raise ValueError("BGM volume exceeds safe policy")
    inputs = ["-i", str(vo_path)]
    # Skip WSOLA at normal speed so silent pauses and cue timing are preserved.
    speed_filter = f"atempo={vo_speed}," if vo_speed != 1.0 else ""
    fc = [f"[0:a]{speed_filter}aresample=48000,aformat=channel_layouts=stereo,adelay={round(lead*1000)}:all=1,apad,atrim=duration={duration}[vo]"]
    labels = ["[vo]"]
    if bgm_path:
        if not Path(bgm_path).is_file():
            raise FileNotFoundError(bgm_path)
        inputs += ["-i",str(bgm_path)]
        fc += ["[vo]asplit=2[voice][key]",f"[1:a]aresample=48000,aformat=channel_layouts=stereo,volume={bgm_vol},apad,atrim=duration={duration},afade=t=in:d=0.4,afade=t=out:st={max(0,duration-.5)}:d=0.5[music]","[music][key]sidechaincompress=threshold=0.025:ratio=6:attack=15:release=250[duck]"]
        labels = ["[voice]","[duck]"]
    for i,(start,name,volume,max_dur) in enumerate(cues):
        if not all(math.isfinite(v) for v in (start,volume,max_dur)) or not (0 <= start < duration and 0 <= volume <= .20 and max_dur > 0):
            raise ValueError("invalid SFX cue")
        source = Path(name)
        if not source.is_absolute():
            source = SKILL_SFX_DIR / source
        if not source.is_file():
            raise FileNotFoundError(source)
        idx = len(inputs)//2
        inputs += ["-i", str(source)]
        label = f"s{i}"
        length = min(max_dur,duration-start)
        fade = min(.12,length)
        fc.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=duration={length},afade=t=out:st={length-fade}:d={fade},volume={volume},adelay={round(start*1000)}:all=1,apad,atrim=duration={duration}[{label}]")
        labels.append(f"[{label}]")
    if len(labels)>1:
        fc.append("".join(labels)+f"amix=inputs={len(labels)}:duration=first:normalize=0[mix]")
        src="[mix]"
    else:
        src=labels[0]
    # Leave headroom for AAC encoding and the unchanged signature audio.
    fc.append(src+f"loudnorm=I=-14:TP=-2.5:LRA=9,aresample=48000,apad,atrim=duration={duration}[out]")
    run(["ffmpeg","-hide_banner","-loglevel","error","-y",*inputs,"-filter_complex_threads","1","-filter_complex",";".join(fc),"-map","[out]","-c:a","aac","-b:a","192k","-ar","48000","-ac","2",str(out_m4a)])
    if abs(duration_of(out_m4a)-duration)>.08:
        raise RuntimeError("mixed audio duration mismatch")
