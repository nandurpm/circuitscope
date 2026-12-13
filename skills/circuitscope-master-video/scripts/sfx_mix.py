#!/usr/bin/env python3
"""Add synthesized sound effects to a finished reel WITHOUT touching the narration.

usage:
  python3 sfx_mix.py in.mp4 out.mp4 --cues cues.json [--vo vo.wav --vo-offset 0.3]
                     [--peak -16] [--duck 9] [--list]

cues.json: [{"t": 1.1, "sfx": "power_down"}, {"t": 6.0, "sfx": "whoosh", "gain": -3}, ...]
  t    = seconds on the FINAL video timeline (video time, not voice-over time)
  gain = optional extra dB for that cue (negative = quieter)

Guarantees (this is the whole point):
  * The original audio track (narration + music bed) is never filtered, ducked or re-leveled.
    Output audio = original + sfx_track, sample for sample. SFX are added UNDER it.
  * SFX are synthesized (no copyrighted samples), peak at --peak dBFS (default -16) and are
    automatically ducked by --duck dB (default 9) wherever the narrator is speaking.
  * The script measures the narration-to-SFX ratio during speech and refuses to write the file
    if it falls under 16 dB, or if the sum would clip (it lowers SFX instead, never the voice).
  * Video stream is copied untouched (-c:v copy).
Cues inside the original-logo outro are skipped (the outro has its own sting).
"""
import argparse, json, subprocess, sys, tempfile, os
import numpy as np

SR = 44100
rng = np.random.default_rng(7)

def env_ad(n, a=.005, d=.2):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1) * np.exp(-t / max(d, 1e-4))
    return e

def lp(x, cutoff):
    """one-pole low-pass, cutoff scalar or array (Hz)"""
    cutoff = np.broadcast_to(cutoff, x.shape).astype(float)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y

def hp(x, cutoff):
    return x - lp(x, cutoff)

def tone(f, d, shape=None):
    t = np.arange(int(d * SR)) / SR
    f = np.broadcast_to(f, t.shape) if np.ndim(f) else np.full_like(t, f)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

def norm(x): return x / (np.max(np.abs(x)) + 1e-9)

# ---------------- the library ----------------
def whoosh(d=.7):
    n = int(d * SR); x = rng.standard_normal(n); t = np.linspace(0, 1, n)
    y = lp(x, 300 + 5200 * np.sin(np.pi * t) ** 2); y = lp(y, 6000)
    return norm(y * np.sin(np.pi * t) ** 2)
def click():
    n = int(.06 * SR); x = hp(rng.standard_normal(n), 1500) * env_ad(n, .0005, .006)
    return norm(x + .6 * tone(1800, .06) * env_ad(n, .0005, .01))
def tick():
    n = int(.04 * SR); return norm(tone(2600, .04) * env_ad(n, .0003, .008))
def relay():
    n = int(.25 * SR); y = np.zeros(n)
    for off, g in ((0, 1), (int(.035 * SR), .7)):
        c = click(); y[off:off + len(c)] += g * c
    th = tone(95, .25) * env_ad(n, .002, .07); return norm(y + .9 * th)
def beep(f=1000, d=.12):
    n = int(d * SR); return norm(tone(f, d) * np.minimum(np.linspace(0, 1, n) * 40, 1) * np.minimum((1 - np.linspace(0, 1, n)) * 40, 1))
def chime(f=1320, d=.9):
    n = int(d * SR); y = tone(f, d) + .4 * tone(f * 1.5, d) + .2 * tone(f * 2.01, d)
    return norm(y * env_ad(n, .004, .28))
def success():
    a = chime(880, .7); b = chime(1320, 1.0); y = np.zeros(int(1.2 * SR)); y[:len(a)] += a; y[int(.13 * SR):int(.13 * SR) + len(b)] += b; return norm(y)
def power_down():
    d = .9; n = int(d * SR); f = 260 * np.exp(-np.linspace(0, 1, n) * 3.2)
    y = tone(f, d) * env_ad(n, .003, .3); th = lp(rng.standard_normal(n), 400) * env_ad(n, .001, .05)
    return norm(y + .7 * th)
def warn():
    d = .45; n = int(d * SR); t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * 180 * t)) * (0.6 + .4 * np.sign(np.sin(2 * np.pi * 14 * t)))
    return norm(lp(sq, 1800) * np.minimum((1 - t / d) * 6, 1))
def hit():
    d = 1.1; n = int(d * SR); b = tone(58, d) * env_ad(n, .002, .35); s = lp(rng.standard_normal(n), 900) * env_ad(n, .001, .06)
    return norm(b + .5 * s)
def riser(d=1.6):
    n = int(d * SR); t = np.linspace(0, 1, n); f = 180 + 1300 * t ** 2
    return norm((tone(f, d) + .5 * lp(rng.standard_normal(n), 2000 * t + 200)) * t ** 1.5 * np.minimum((1 - t) * 12, 1))
def whine(d=2.0):
    n = int(d * SR); t = np.linspace(0, 1, n); f = 420 + 260 * t + 8 * np.sin(2 * np.pi * 6 * t * d)
    return norm(tone(f, d) * np.sin(np.pi * t) ** 1.5)
def hum(d=1.5):
    n = int(d * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 50 * t) + .5 * np.sin(2 * np.pi * 100 * t) + .25 * np.sin(2 * np.pi * 150 * t)
    return norm(y * np.sin(np.pi * np.linspace(0, 1, n)))
def pop():
    d = .12; n = int(d * SR); f = 700 * np.exp(-np.linspace(0, 1, n) * 1.2)
    return norm(tone(f, d) * env_ad(n, .001, .03))
def spark():
    d = .4; n = int(d * SR); y = np.zeros(n)
    for _ in range(9):
        o = int(rng.uniform(0, .8) * n); l = int(rng.uniform(.004, .02) * SR); y[o:o + l] += hp(rng.standard_normal(l), 2500) * np.hanning(l)
    return norm(y)

def thunder(d=2.6):
    n = int(d * SR); t = np.arange(n) / SR; x = lp(rng.standard_normal(n), 140 + 60 * np.exp(-t * 2))
    e = (1 - np.exp(-t / .06)) * np.exp(-t / .9) * (1 + .25 * np.sin(2 * np.pi * 3.1 * t))
    cr = np.zeros(n); l = int(.12 * SR); cr[:l] = hp(rng.standard_normal(l), 1800) * np.hanning(l) * .35
    return norm(x * e + cr)

def motor_start(d=1.25):
    n = int(d * SR); t = np.arange(n) / SR; p = t / d
    f = 62 + 145 * (1 - np.exp(-3.5 * p)) + 3 * np.sin(2 * np.pi * 7 * t)
    y = .72 * tone(f, d) + .27 * tone(f * 2.01, d) + .10 * lp(rng.standard_normal(n), 1100)
    env = np.minimum(p * 5, 1) * np.minimum((1 - p) * 8, 1)
    return norm(y * env)

def motor_stop(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR; p = t / d
    f = 205 - 145 * p + 4 * np.sin(2 * np.pi * 5 * t)
    y = .78 * tone(f, d) + .22 * tone(f * 2, d)
    return norm(y * np.exp(-2.4 * p) * np.minimum((1 - p) * 8, 1))

def air_hiss(d=.75):
    n = int(d * SR); t = np.arange(n) / SR
    noise = lp(hp(rng.standard_normal(n), 180), 8500)
    env = np.minimum(t / .025, 1) * np.exp(-t / .48) * np.minimum((d - t) / .04, 1)
    return norm(noise * np.maximum(env, 0))

def metal_clank(d=.42):
    n = int(d * SR); t = np.arange(n) / SR
    modes = (tone(690, d) + .62 * tone(1170, d) + .31 * tone(1930, d) + .15 * tone(2780, d))
    impact = hp(rng.standard_normal(n), 1300) * np.exp(-t / .012)
    ring = np.exp(-t * 10) * (modes + .16 * impact)
    return norm(ring * np.minimum(t / .0015, 1))

def servo_move(d=.62):
    n = int(d * SR); t = np.arange(n) / SR; p = t / d
    f = 230 + 250 * p + 18 * np.sin(2 * np.pi * 7 * t)
    grit = lp(rng.standard_normal(n), 2400) * (.08 + .12 * np.sin(np.pi * p) ** 2)
    env = np.sin(np.pi * p) ** .7
    return norm((.72 * tone(f, d) + .22 * tone(f * 2.03, d) + grit) * env)

def data_burst():
    d = .68; n = int(d * SR); y = np.zeros(n)
    for start, length, f in ((.025, .10, 1280), (.24, .085, 1880), (.44, .15, 1510)):
        count = int(length * SR); t = np.arange(count) / SR; p = t / length
        sweep = f * (1 + .12 * (p - .5))
        env = np.sin(np.pi * p) ** .7
        signal = tone(sweep, length) * env
        offset = int(start * SR); y[offset:offset + count] += signal
    return norm(y)

def static_burst(d=.38):
    n = int(d * SR); noise = lp(hp(rng.standard_normal(n), 700), 7200)
    gate = np.zeros(n)
    for start, length in ((.025, .075), (.145, .055), (.245, .10)):
        offset = int(start * SR); count = min(int(length * SR), n - offset)
        if count > 1: gate[offset:offset + count] = np.hanning(count)
    return norm(noise * gate)

def alarm():
    d = .82; n = int(d * SR); y = np.zeros(n)
    for start, length, f in ((0, .19, 880), (.29, .19, 1175), (.58, .19, 880)):
        count = int(length * SR); t = np.arange(count) / SR; p = t / length
        env = np.sin(np.pi * p) ** .45
        signal = (tone(f, length) + .22 * tone(f * 1.5, length)) * env
        offset = int(start * SR); y[offset:offset + count] += signal
    return norm(y)

def voltage_sweep(d=.55):
    n = int(d * SR); t = np.arange(n) / SR; p = t / d
    f = 480 + 2050 * p ** 1.25
    env = np.sin(np.pi * p) ** .8
    return norm((tone(f, d) + .18 * tone(f * 2, d)) * env)

def capacitor_charge(d=.65):
    n = int(d * SR); t = np.arange(n) / SR; p = t / d
    f = 300 + 1300 * p ** 2
    env = np.sin(np.pi * p) ** 1.1
    signal = tone(f, d) + .18 * tone(f * 2.02, d)
    return norm(signal * env)

LIB = dict(thunder=thunder, whoosh=whoosh, click=click, tick=tick, relay=relay, beep=beep, chime=chime, success=success,
           power_down=power_down, warn=warn, hit=hit, riser=riser, whine=whine, hum=hum, pop=pop, spark=spark,
           motor_start=motor_start, motor_stop=motor_stop, air_hiss=air_hiss, metal_clank=metal_clank,
           servo_move=servo_move, data_burst=data_burst, static_burst=static_burst, alarm=alarm,
           voltage_sweep=voltage_sweep, capacitor_charge=capacitor_charge)

# ---------------- audio io ----------------
def probe_dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)
def read_audio(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def speech_env(a, win=.03):
    m = np.abs(a).mean(1); k = int(win * SR); e = np.sqrt(np.convolve(m ** 2, np.ones(k) / k, 'same'))
    return e

def main():
    p = argparse.ArgumentParser(); p.add_argument('inp', nargs='?'); p.add_argument('out', nargs='?')
    p.add_argument('--cues'); p.add_argument('--vo'); p.add_argument('--vo-offset', type=float, default=0.0)
    p.add_argument('--peak', type=float, default=-16.0, help='SFX peak in dBFS (default -16)')
    p.add_argument('--duck', type=float, default=9.0, help='extra attenuation (dB) while the narrator speaks')
    p.add_argument('--outro-sec', type=float, default=1.2, help='length of the logo outro to keep SFX-free')
    p.add_argument('--list', action='store_true'); a = p.parse_args()
    if a.list: print(', '.join(sorted(LIB))); return
    if not (a.inp and a.out and a.cues): p.error('inp, out and --cues are required')
    cues = json.load(open(a.cues)); orig = read_audio(a.inp); n = len(orig); dur = n / SR
    sfx = np.zeros((n, 2)); skipped = []
    for c in cues:
        if c['sfx'] not in LIB: sys.exit(f"unknown sfx '{c['sfx']}'. available: {', '.join(sorted(LIB))}")
        t = float(c['t'])
        if t >= dur - a.outro_sec or t < 0: skipped.append(t); continue
        s = LIB[c['sfx']](); s = s * 10 ** (c.get('gain', 0) / 20); o = int(t * SR); e = min(n, o + len(s))
        pan = c.get('pan', 0.0); sfx[o:e, 0] += s[:e - o] * (1 - max(pan, 0)); sfx[o:e, 1] += s[:e - o] * (1 + min(pan, 0))
    pk = np.max(np.abs(sfx)) + 1e-9; sfx *= 10 ** (a.peak / 20) / pk
    # duck under narration (envelope from the isolated VO when given, otherwise from the track)
    if a.vo:
        vo = read_audio(a.vo); pad = int(a.vo_offset * SR); ref = np.zeros((n, 2)); L = min(len(vo), max(0, n - pad)); ref[pad:pad + L] = vo[:L]
    else: ref = orig
    env = speech_env(ref); thr = max(np.percentile(env, 95) * .12, 1e-4); speaking = (env > thr).astype(float)
    k = int(.08 * SR); speaking = np.clip(np.convolve(speaking, np.ones(k) / k, 'same') * 1.6, 0, 1)
    g = 1 - speaking * (1 - 10 ** (-a.duck / 20)); sfx *= g[:, None]
    # verification 1: speech-to-SFX ratio (the narration is the reference, untouched)
    sp = speaking > .9
    if sp.any():
        ratio = 20 * np.log10((np.sqrt((ref[sp] ** 2).mean()) + 1e-9) / (np.sqrt((sfx[sp] ** 2).mean()) + 1e-9))
    else: ratio = 99.0
    # verification 2: no clipping; lower SFX (never the voice) if needed
    s = 1.0
    while np.max(np.abs(orig + sfx * s)) > .98 and s > .05: s *= .9
    sfx *= s; mix = orig + sfx
    print(f'cues applied: {len(cues) - len(skipped)}  skipped(in outro/out of range): {len(skipped)}')
    print(f'narration-to-SFX ratio during speech: {ratio:.1f} dB  (min required 16)  sfx scaled x{s:.2f}')
    if ratio < 16: sys.exit('REFUSED: SFX too loud against narration. Lower --peak or raise --duck.')
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, 'mix.f32'); mix.astype(np.float32).tofile(raw)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', a.inp, '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw, '-map', '0:v:0', '-map', '1:a:0',
                        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', a.out], check=True)
    print('wrote', a.out)

if __name__ == '__main__': main()
