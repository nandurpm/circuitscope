#!/usr/bin/env python3
"""Fail-closed checks for premium cinematic delivery. No automatic quality claims."""
import argparse
import json
import math
import pathlib
import re
import shutil
import subprocess
import sys
from fractions import Fraction
from cue_timing import load_measured, sha256
from append_signature_outro import PROFILES, NKM_SHA256


def run(args):
    r = subprocess.run(args, capture_output=True, text=True, timeout=120)
    if r.returncode:
        raise ValueError(f'{args[0]} failed: {r.stderr[-800:]}')
    return r


def preflight(errors):
    for tool in ('ffmpeg', 'ffprobe'):
        if not shutil.which(tool):
            errors.append(f'{tool} is unavailable')
    try:
        import skia
        import numpy
        from PIL import Image
        from engine import Renderer, Film, Doc
        s = skia.Surface(64, 64)
        s.getCanvas().clear(skia.ColorRED)
        assert s.makeImageSnapshot().toarray().shape[:2] == (64, 64)
        print(f'Skia raster smoke test passed: {skia.__version__}')
    except Exception as e:
        errors.append(f'Original Skia renderer unavailable: {type(e).__name__}: {e}')
    if shutil.which('ffmpeg'):
        try:
            filters = run(['ffmpeg','-hide_banner','-filters']).stdout
            encoders = run(['ffmpeg','-hide_banner','-encoders']).stdout
            for name in ('loudnorm','sidechaincompress','alimiter'):
                if name not in filters:
                    errors.append(f'FFmpeg missing {name}')
            if 'libx264' not in encoders:
                errors.append('FFmpeg missing libx264')
        except Exception as e:
            errors.append(str(e))


def require(ok, error, errors):
    if not ok:
        errors.append(error)


def data(path):
    return json.loads(path.read_text(encoding='utf-8'))


def check_inputs(project, errors):
    try:
        m = data(project / 'premium_manifest.json')
        require(m.get('renderer') == 'original_skia', 'Original Skia renderer not selected', errors)
        v = m.get('voice', {})
        require(v.get('type') in ('neural','human') and bool(v.get('provider')) and bool(v.get('model_or_speaker')), 'No identified neural or human narration', errors)
        require(v.get('listened_and_approved') is True, 'Narration has not been listened to and approved', errors)
        require(v.get('language') == m.get('narration_language'), 'Narration language not verified', errors)
        audio = project / 'audio' / 'narration.m4a'
        require(audio.is_file() and v.get('sha256') == sha256(audio), 'Voice approval is not bound to final audio', errors)
        t = data(project / 'audio' / 'timing.json')
        cues = load_measured(project, t)
        require(bool(cues), 'Measured narration cue sheet missing or empty', errors)
        require(bool(m.get('subtitle_language')), 'Subtitle language missing', errors)
        if m.get('subtitle_language') != m.get('narration_language'):
            require(t.get('subtitle_mode') == 'translated', 'Translated captions must use translated mode, not word-highlighting', errors)
            prev = 0.0
            for seg in t['segments']:
                subs = seg.get('subtitle_cues') or []
                require(bool(subs), f'Line {seg["id"]} lacks reviewed translated subtitle cues', errors)
                for c in subs:
                    start,end = float(c['start']),float(c['end']); txt=c['text'].strip()
                    require(bool(txt) and prev <= start < end <= t['total_duration'] and seg['start']-.1 <= start and end <= seg['end']+.25, f'Invalid subtitle times: {c}', errors)
                    require(len(txt) <= 84 and len(txt)/max(.01,end-start) <= 22, f'Subtitle too dense: {txt}', errors)
                    prev=end
        photos = data(project / 'photos.json').get('photos', [])
        if m.get('archival_required'):
            require(any(p.get('asset_type')=='archival' for p in photos), 'No genuine archival photographs', errors)
        for p in photos:
            ident=p.get('id','?'); asset_type=p.get('asset_type')
            require(asset_type in ('archival','user_owned','illustration','recreation'), f'{ident}: asset type missing', errors)
            fname=p.get('file',''); root=(project/'assets'/'photos').resolve(); src=(root/fname).resolve()
            require(bool(fname) and src.is_relative_to(root) and src.is_file(), f'{ident}: asset bytes missing', errors)
            require(p.get('rights_reviewed') is True and bool(p.get('license')) and bool(p.get('credit')) and bool(p.get('source')), f'{ident}: rights or attribution incomplete', errors)
            if asset_type=='archival':
                require(bool(p.get('license_url')) and bool(p.get('date')) and p.get('authenticity_reviewed') is True, f'{ident}: archival provenance missing', errors)
            if asset_type in ('illustration','recreation'):
                require(p.get('on_screen_label') is True, f'{ident}: illustration/recreation not visibly labeled', errors)
        require((project/'credits.md').is_file(), 'Missing credits.md', errors)
        require(m.get('audio_rights_reviewed') is True, 'Music and SFX rights not reviewed', errors)
        return m, t
    except Exception as e:
        errors.append(f'Input evidence incomplete: {e}'); return {}, {}


def check_video(video, size, duration, errors, loudness=True):
    try:
        info=json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(video)]).stdout)
        streams=info['streams']; v=next(x for x in streams if x['codec_type']=='video'); a=next(x for x in streams if x['codec_type']=='audio')
        w,h=map(int,size.split('x')); fps=float(Fraction(v['avg_frame_rate'])); actual=float(info['format']['duration'])
        require((v['width'],v['height'])==(w,h), f'Expected {w}x{h}; got {v["width"]}x{v["height"]}', errors)
        require(v.get('codec_name')=='h264' and v.get('pix_fmt')=='yuv420p', 'Expected H.264/yuv420p video', errors)
        require(23.9<=fps<=60.1, f'Unsupported frame rate: {fps}', errors)
        require(abs(actual-duration)<=.20, f'Duration {actual:.3f}s differs from target {duration:.3f}s', errors)
        vd=float(v.get('duration',actual)); ad=float(a.get('duration',actual))
        require(abs(vd-ad)<=.20, f'Audio/video length mismatch {vd:.3f}/{ad:.3f}', errors)
        require(a.get('codec_name')=='aac' and a.get('sample_rate')=='48000' and a.get('channels',0)>=2,'Expected AAC 48kHz stereo audio',errors)
        print(f'Media: {v["width"]}x{v["height"]}, {fps:.2f} fps, {actual:.3f}s')
        if loudness:
            r=run(['ffmpeg','-hide_banner','-nostats','-i',str(video),'-vn','-af','loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
            measure=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',r.stderr,re.S)[-1]); integrated=float(measure['input_i']); peak=float(measure['input_tp'])
            print(f'Audio: {integrated:.1f} LUFS, {peak:.1f} dBTP')
            require(math.isfinite(integrated) and -16<=integrated<=-14,'Integrated loudness outside -15 +/-1 LUFS',errors)
            require(math.isfinite(peak) and peak<=-1.0,'True peak above -1 dBTP',errors)
    except Exception as e:
        errors.append(f'Media inspection failed: {e}')


def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('stage',choices=['preflight','inputs','media','final']); p.add_argument('--project',type=pathlib.Path); p.add_argument('--video',type=pathlib.Path); p.add_argument('--size',default='1080x1920',choices=['1080x1920','1920x1080']); p.add_argument('--duration',type=float,default=90.0); p.add_argument('--report',type=pathlib.Path); a=p.parse_args(); errors=[]
    if a.stage in ('preflight','inputs','final'): preflight(errors)
    if a.stage in ('inputs','final'):
        if not a.project: p.error('--project required')
        manifest,timing=check_inputs(a.project,errors)
    if a.stage in ('media','final'):
        if not a.video: p.error('--video required')
        check_video(a.video,a.size,a.duration,errors)
    if a.stage=='final':
        review=manifest.get('review',{})
        for key in ('all_beats_inspected','camera_moves_inspected','phone_legibility','captions_checked','narration_listened','sync_checked','audio_mix_listened','historical_facts_checked','full_decode_checked','all_w_cues_measured'):
            require(review.get(key) is True,f'Manual review missing: {key}',errors)
        require(a.video.is_file() and review.get('final_sha256')==sha256(a.video),'Manual review not bound to final export',errors)
        require((a.project/'out'/'review.md').is_file(),'Missing visual/audio review notes',errors)
        if timing:
            profile = manifest.get('distribution_profile')
            extra = 0.0
            if profile:
                if profile not in PROFILES:
                    errors.append('Unknown Reel distribution profile')
                else:
                    lang, extra = PROFILES[profile]
                    o = manifest.get('outro') or {}
                    require(manifest.get('narration_language') == lang and o.get('profile') == profile and o.get('narration_language') == lang, 'Incorrect Reel outro profile/language', errors)
                    require(o.get('net_added_seconds') == extra and o.get('full_decode_checked') is True and o.get('unbranded_source_confirmed') is True, 'Outro evidence incomplete', errors)
                    require(o.get('final_sha256') == sha256(a.video), 'Outro evidence not bound to final video', errors)
                    if profile == 'personal-ml':
                        require(o.get('asset_sha256') == NKM_SHA256, 'Not the approved NKM V2 asset', errors)
                    else:
                        require(o.get('narration_tail_confirmed') is True and bool(o.get('generator_sha256')) and o.get('asset_sha256') == 'c7c807a046786f2f74342fa672e314edea77587e175c61ac34100f7acc963ba3', 'Approved CircuitScope video branding evidence incomplete', errors)
                    require(abs(float(o.get('actual_duration', -100))-a.duration)<=.12, 'Outro duration differs from requested duration', errors)
            require(abs(float(timing['total_duration'])+extra-a.duration)<=.2,'Narration timeline plus approved outro differs from requested duration',errors)
    for e in errors: print('BLOCKED:',e)
    result={'stage':a.stage,'passed':not errors,'errors':errors,'note':'Automated checks and recorded manual review; not independent aesthetic certification.'}
    if a.report: a.report.write_text(json.dumps(result,indent=2)+'\n')
    print('PASS' if not errors else 'NOT PREMIUM-READY'); return int(bool(errors))


if __name__=='__main__': sys.exit(main())
