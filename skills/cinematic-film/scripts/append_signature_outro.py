#!/usr/bin/env python3
"""Append the approved language-specific Reel outro once, after finished captions/audio."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from fractions import Fraction

ROOT = Path(__file__).resolve().parents[1]
NKM = ROOT / 'assets/outros/NKM_Signature_Outro_V2.mp4'
NKM_SHA256 = 'fbce4392edb2f5d6faef2d503832845d9fe5163bcffa3108132bb6c8a14f6366'
CS_GENERATOR = ROOT.parent / 'circuitscope-master-video/sources/circuitscope-outro/outro.py'
PROFILES = {'personal-ml': ('ml', 3.0), 'circuitscope-ta': ('ta', 1.2)}


def sha256(path):
    h = hashlib.sha256()
    with Path(path).open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def run(args):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)


def probe(path):
    info = json.loads(run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)]).stdout)
    v = next(s for s in info['streams'] if s['codec_type'] == 'video')
    a = next(s for s in info['streams'] if s['codec_type'] == 'audio')
    if (v['width'], v['height'], Fraction(v['avg_frame_rate'])) != (1080, 1920, Fraction(30)):
        raise ValueError(f'{path}: must be a native 1080x1920, 30 fps video')
    if v.get('codec_name') != 'h264' or v.get('pix_fmt') != 'yuv420p' or a.get('codec_name') != 'aac' or a.get('sample_rate') != '48000':
        raise ValueError(f'{path}: expected H.264/yuv420p and AAC 48 kHz')
    vd, ad = float(v['duration']), float(a['duration'])
    if not math.isfinite(vd) or not math.isfinite(ad) or min(vd, ad) <= 0 or abs(vd-ad) > .10:
        raise ValueError(f'{path}: invalid or mismatched stream duration')
    return vd, ad, float(info['format']['duration']), int(a['channels'])


def join_nkm(src, out, vd, ad):
    if sha256(NKM) != NKM_SHA256:
        raise ValueError('Approved NKM V2 asset missing or hash mismatch; do not substitute')
    nv, na, nd, _ = probe(NKM)
    if abs(nd - 3.0) > 1/30 or abs(nv - 3.0) > 1/30:
        raise ValueError('NKM asset must be the approved 3-second clip')
    # Extend the last source frame if the audio container runs slightly longer.
    # Never cut source narration to force a shorter duration. Keep the entire sting.
    source_frames = math.ceil(max(vd, ad)*30 - 1e-4)
    base = source_frames/30
    pad = max(0., base-vd)
    fc = (f'[0:v]fps=30,setsar=1,format=yuv420p,setpts=PTS-STARTPTS,'
          f'tpad=stop_mode=clone:stop_duration={pad:.9f},trim=duration={base:.9f},setpts=PTS-STARTPTS[v0];'
          f'[0:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,'
          f'apad=whole_dur={base:.9f},atrim=duration={base:.9f}[a0];'
          '[1:v]fps=30,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v1];'
          '[1:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,'
          'apad=whole_dur=3,atrim=duration=3[a1];'
          '[v0][v1]concat=n=2:v=1:a=0[v];[a0][a1]concat=n=2:v=0:a=1[a]')
    run(['ffmpeg','-nostdin','-v','error','-i',str(src),'-i',str(NKM),'-filter_complex_threads','1',
         '-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-threads','2','-preset','fast',
         '-crf','18','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','192k','-ar','48000',
         '-movflags','+faststart','-y',str(out)])
    return base, NKM_SHA256


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('input', type=Path)
    p.add_argument('output', type=Path)
    p.add_argument('--profile', required=True, choices=PROFILES)
    p.add_argument('--project', type=Path, help='Project with existing premium_manifest.json')
    p.add_argument('--cs-generator', type=Path, default=CS_GENERATOR)
    p.add_argument('--confirm-unbranded', action='store_true', help='Confirm the finished source has no outro')
    p.add_argument('--confirm-tamil-tail', action='store_true', help='Confirm narration ends at least 0.6 s before the source ends')
    args = p.parse_args()
    src, out = args.input.resolve(), args.output.resolve()
    sidecar = out.with_suffix('.outro.json')
    if not args.confirm_unbranded:
        p.error('Inspect source end and supply --confirm-unbranded; never append twice')
    if not src.is_file() or src == out or out.exists() or sidecar.exists():
        p.error('Source must exist; choose a new output MP4 and report path')
    if src.with_suffix('.outro.json').exists():
        p.error('Source already has outro evidence; use the original unbranded master')
    if out.suffix.lower() != '.mp4':
        p.error('Output must be MP4')
    if args.profile == 'circuitscope-ta' and not args.confirm_tamil_tail:
        p.error('Original CircuitScope dissolve needs --confirm-tamil-tail after narration review')
    lang, net = PROFILES[args.profile]
    manifest_path = args.project / 'premium_manifest.json' if args.project else None
    m = None
    if manifest_path:
        m = json.loads(manifest_path.read_text(encoding='utf-8'))
        if m.get('outro') or m.get('distribution_profile') not in (None, args.profile):
            p.error('Manifest already branded or conflicting profile')
        if m.get('narration_language') != lang:
            p.error('Narration language and requested outro profile disagree')
    vd, ad, source_duration, _ = probe(src)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        pending = Path(tmp) / 'branded.mp4'
        if args.profile == 'personal-ml':
            base, asset_hash = join_nkm(src, pending, vd, ad)
        else:
            gen = args.cs_generator.resolve()
            asset = gen.with_name('CircuitScope_Outro_3s.mp4')
            if not gen.is_file() or not asset.is_file():
                p.error('Approved CircuitScope video outro/helper unavailable; do not recreate or substitute')
            base = source_duration
            asset_hash = sha256(asset)
            if asset_hash != 'c7c807a046786f2f74342fa672e314edea77587e175c61ac34100f7acc963ba3':
                p.error('Approved CircuitScope outro hash mismatch')
            run([sys.executable, str(gen), str(src), str(pending)])
        _, _, duration, channels = probe(pending)
        expected = base + net
        if abs(duration-expected) > .12 or channels != 2:
            raise ValueError(f'Branded export duration/audio mismatch: {duration:.3f} vs {expected:.3f}s; channels={channels}')
        run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(pending),'-map','0:v','-map','0:a','-f','null','-'])
        report = dict(profile=args.profile, narration_language=lang, source_sha256=sha256(src),
                      asset_sha256=asset_hash, source_duration=source_duration,
                      expected_duration=expected, actual_duration=duration, net_added_seconds=net,
                      final_sha256=sha256(pending), full_decode_checked=True,
                      unbranded_source_confirmed=True)
        if args.profile == 'circuitscope-ta':
            report.update(generator_sha256=sha256(gen), narration_tail_confirmed=True)
        os.replace(pending, out)
    sidecar.write_text(json.dumps(report, indent=2)+'\n', encoding='utf-8')
    if manifest_path:
        m['distribution_profile'] = args.profile
        m['outro'] = report
        # Previous approval belongs to the unbranded master, not the new video.
        m['review'] = {}
        manifest_tmp = manifest_path.with_suffix('.json.tmp')
        manifest_tmp.write_text(json.dumps(m, indent=2, ensure_ascii=False)+'\n', encoding='utf-8')
        os.replace(manifest_tmp, manifest_path)
    print(f'Wrote {out}: {duration:.3f}s ({args.profile})')
    print(f'Outro evidence: {sidecar}; inspect final visual/audio and bind review to its hash.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, StopIteration, OSError, subprocess.CalledProcessError) as e:
        print(f'BLOCKED: {e}', file=sys.stderr)
        if isinstance(e, subprocess.CalledProcessError):
            print(e.stderr[-1500:], file=sys.stderr)
        sys.exit(1)
