#!/usr/bin/env python3
"""Reusable -14 LUFS Voiceover + Ducked BGM + Bundled Pro/Gulu-Gulu SFX Mixer."""
import os, subprocess

SKILL_SFX_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'sfx'))

def mix_master_audio(vo_path, out_m4a, duration, cues, bgm_path=None, vo_speed=1.12, bgm_vol=0.11):
    """
    cues: list of (start_sec, sfx_filename_in_sfx_dir, volume, max_dur_sec)
      Available bundled SFX files in ../sfx/:
        - Granular.wav, Hit.wav, Swoosh_woosh.wav, Warps.wav,
          Bass_Dive.wav, Ripple_Textures.wav, Impact_Bass.wav
        - 01_GuluGulu_Cascade_2.mp3, 02_GuluGulu_Cascade_4.wav,
          03_GuluGulu_Digital_3.wav, 04_GuluGulu_Digital_4.wav, 05_GuluGulu_Cyber_Hit_2.wav
    """
    inputs = ['-i', vo_path]
    has_bgm = bgm_path and os.path.exists(bgm_path)
    if has_bgm:
        inputs += ['-i', bgm_path]
    sfx_offset = 2 if has_bgm else 1
    for _, fname, _, _ in cues:
        inputs += ['-i', os.path.join(SKILL_SFX_DIR, fname)]

    fc = [f'[0:a]atempo={vo_speed:.2f},highpass=f=85,aresample=48000,apad=whole_dur={duration:.2f},atrim=0:{duration:.2f}[vo]']
    if has_bgm:
        fc.append(f'[1:a]aresample=48000,aloop=loop=-1:size=2e+09,atrim=0:{duration:.2f},afade=t=in:st=0:d=0.6,afade=t=out:st={max(0,duration-1.4):.2f}:d=1.4,volume={bgm_vol:.2f}[bgm]')

    sfx_labels = []
    for idx, (st, _, vol, maxd) in enumerate(cues):
        ms = int(round(st * 1000))
        lbl = f's{idx}'
        fc.append(f'[{idx+sfx_offset}:a]aresample=48000,atrim=0:{maxd:.2f},afade=t=out:st={max(0,maxd-0.12):.2f}:d=0.12,volume={vol:.2f},adelay={ms}|{ms}[{lbl}]')
        sfx_labels.append(f'[{lbl}]')

    fc.append(''.join(sfx_labels) + f'amix=inputs={len(cues)}:duration=longest:normalize=0,atrim=0:{duration:.2f},apad=whole_dur={duration:.2f}[sfx]')
    mix_in = '[vo][bgm][sfx]' if has_bgm else '[vo][sfx]'
    n_in = 3 if has_bgm else 2
    fc.append(f'{mix_in}amix=inputs={n_in}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.0:LRA=7[out]')

    cmd = ['ffmpeg', '-y'] + inputs + [
        '-filter_complex', ';'.join(fc),
        '-map', '[out]', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-ac', '2', out_m4a
    ]
    subprocess.run(cmd, check=True)
    print(f'Mastered {out_m4a} (-14 LUFS)')
