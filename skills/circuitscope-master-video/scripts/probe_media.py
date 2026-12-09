#!/usr/bin/env python3
"""ffprobe-based validation; never pretends a missing video is complete.

  python scripts/probe_media.py final.mp4 --expect-portrait --min-width 1080 --min-height 1920
  python scripts/probe_media.py final.mp4 --v4          # full CircuitScope Version 4 export spec + decode + black-frame + peak checks
"""
from pathlib import Path
import argparse, subprocess, json, sys, re, shutil

p = argparse.ArgumentParser()
p.add_argument('video'); p.add_argument('--min-width', type=int, default=0); p.add_argument('--min-height', type=int, default=0)
p.add_argument('--expect-portrait', action='store_true'); p.add_argument('--max-seconds', type=float, default=None)
p.add_argument('--expected-seconds', type=float, default=None); p.add_argument('--v4', action='store_true', help='enforce 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, narration-driven duration, decode test, blank-frame and true-peak checks')
a = p.parse_args(); f = Path(a.video)
if not f.is_file(): print(f'ERROR: video not found: {f}', file=sys.stderr); sys.exit(2)
try:
    result = subprocess.run(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(f)], capture_output=True, text=True, check=True)
    data = json.loads(result.stdout)
except (FileNotFoundError, subprocess.CalledProcessError, json.JSONDecodeError) as e:
    print(f'ERROR: cannot probe video: {e}', file=sys.stderr); sys.exit(2)
streams = data.get('streams', []); vids = [s for s in streams if s.get('codec_type') == 'video']; aud = [s for s in streams if s.get('codec_type') == 'audio']
if not vids: print('ERROR: no video stream', file=sys.stderr); sys.exit(2)
v = vids[0]; w = int(v.get('width') or 0); h = int(v.get('height') or 0)
try: duration = float(data.get('format', {}).get('duration') or 0)
except ValueError: duration = 0
fps = v.get('avg_frame_rate') or 'unknown'
def fps_val(s):
    try:
        n, d = s.split('/'); return float(n) / float(d) if float(d) else 0.0
    except Exception: return 0.0
errors = []; checks = {}
if w < a.min_width or h < a.min_height: errors.append(f'resolution {w}x{h} is below requested {a.min_width}x{a.min_height}')
if a.expect_portrait and w >= h: errors.append(f'not portrait: {w}x{h}')
if a.max_seconds is not None and duration > a.max_seconds + 0.05: errors.append(f'duration {duration:.3f}s exceeds {a.max_seconds:.3f}s')
if a.expected_seconds is not None and abs(duration-a.expected_seconds) > 0.05: errors.append(f'duration {duration:.3f}s differs from planned {a.expected_seconds:.3f}s')
if a.v4:
    if (w, h) != (1080, 1920): errors.append(f'resolution {w}x{h} != 1080x1920')
    if abs(fps_val(fps) - 30.0) > 0.01: errors.append(f'frame rate {fps} != 30')
    if v.get('codec_name') != 'h264': errors.append(f"video codec {v.get('codec_name')} != h264")
    if v.get('pix_fmt') != 'yuv420p': errors.append(f"pix_fmt {v.get('pix_fmt')} != yuv420p")
    if not __import__('math').isfinite(duration) or duration <= 0: errors.append('invalid duration')
    if not aud: errors.append('no audio stream (narration + music required for a final CircuitScope video)')
    else:
        if aud[0].get('codec_name') != 'aac': errors.append(f"audio codec {aud[0].get('codec_name')} != aac")
        if int(aud[0].get('sample_rate') or 0) != 48000: errors.append(f"audio sample rate {aud[0].get('sample_rate')} != 48000")
    if shutil.which('ffmpeg'):
        dec = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'null', '-'], capture_output=True, text=True)
        checks['decode_ok'] = dec.returncode == 0 and not dec.stderr.strip()
        if not checks['decode_ok']: errors.append('decode test failed: ' + dec.stderr.strip()[:200])
        bd = subprocess.run(['ffmpeg', '-v', 'info', '-i', str(f), '-vf', 'blackdetect=d=0.4:pic_th=0.98', '-an', '-f', 'null', '-'], capture_output=True, text=True)
        blacks = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bd.stderr)
        checks['black_segments'] = blacks
        if blacks: errors.append(f'fully black segments (>=0.4 s) found: {blacks} - unintended blank screens? (a deliberate dark-theme scene may need review)')
        if aud:
            ln = subprocess.run(['ffmpeg', '-nostats', '-i', str(f), '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
            tp = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', ln)
            il = re.findall(r'I:\s+(-?[\d.]+) LUFS', ln)
            if not tp: errors.append('true peak measurement unavailable')
            if tp: checks['true_peak_dbfs'] = float(tp[-1])
            if il: checks['integrated_lufs'] = float(il[-1])
            if tp and float(tp[-1]) > -1.0: errors.append(f'true peak {tp[-1]} dBFS exceeds -1.0 (clipping risk)')
    else:
        errors.append('ffmpeg missing: decode/black/peak checks could not run')
print(json.dumps({'path': str(f.resolve()), 'bytes': f.stat().st_size, 'resolution': f'{w}x{h}', 'duration_s': duration, 'fps': fps, 'video_codec': v.get('codec_name'), 'pix_fmt': v.get('pix_fmt'),
                  'audio_codecs': [x.get('codec_name') for x in aud], 'audio_sample_rates': [x.get('sample_rate') for x in aud], 'checks': checks, 'errors': errors}, indent=2))
if errors: sys.exit(1)
