#!/usr/bin/env python3
"""CircuitScope local video editor; requires FFmpeg/ffprobe, optional Pillow and Whisper."""
import argparse, json, subprocess, shutil, sys, pathlib, tempfile, re
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[3]/'scripts'))
import cs_design

def run(cmd):
    print('+', ' '.join(map(str,cmd)), flush=True)
    subprocess.run(list(map(str,cmd)), check=True)

def probe(path):
    p=subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],capture_output=True,text=True,check=True)
    return json.loads(p.stdout)

def esc_filter(path):
    return str(path.resolve()).replace('\\','/').replace(':','\\:').replace("'", "\\'").replace('[','\\[').replace(']','\\]')

def cs_style(th):
    st=cs_design.load_design()['layout']['subtitle'];ty=cs_design.load_design()['typography']['english_subtitle']
    box=cs_design.rgb_to_ass(th['subtitle']['box'],1-th['subtitle']['box_alpha'])
    return (f"FontName={ty['family']} {ty['weight']},FontSize={ty['size_px']},PrimaryColour={cs_design.rgb_to_ass(th['subtitle']['text'])},"
            f"OutlineColour={box},BackColour={box},BorderStyle=3,Outline={st['box_padding_px']},Shadow=0,Alignment=2,MarginL={st['margin_h_px']+st['box_padding_px']},MarginR={st['margin_h_px']+st['box_padding_px']},MarginV={1920-st['bottom_edge_y']+st['box_padding_px']+2}")

def main():
    ap=argparse.ArgumentParser(description='Edit and export a 1080x1920 CircuitScope reel')
    ap.add_argument('input',type=pathlib.Path)
    ap.add_argument('--output',type=pathlib.Path,default=pathlib.Path('circuitscope_final.mp4'))
    ap.add_argument('--start',type=float,default=0)
    ap.add_argument('--duration',type=float)
    ap.add_argument('--captions',type=pathlib.Path,help='Reviewed English SRT file')
    ap.add_argument('--music',type=pathlib.Path,help='Licensed background music file')
    ap.add_argument('--logo',type=pathlib.Path,help='User-provided transparent PNG')
    ap.add_argument('--logo-last',type=float,default=2)
    ap.add_argument('--music-volume',type=float,default=0.10)
    ap.add_argument('--crf',type=int,default=20)
    ap.add_argument('--mode',choices=['crop','pad'],default='pad')
    ap.add_argument('--theme',default=None,help='CircuitScope theme (default light) - sets letterbox colour and subtitle contrast')
    a=ap.parse_args()
    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'): ap.error('FFmpeg and ffprobe are required')
    for f in [a.input,a.captions,a.music,a.logo]:
        if f and not f.is_file(): ap.error(f'File not found: {f}')
    if a.output.exists(): ap.error('Output exists; choose a new path')
    if a.start<0 or (a.duration is not None and a.duration<=0):ap.error('Invalid trim range')
    if not 0<=a.music_volume<=1:ap.error('--music-volume must be 0..1')
    info=probe(a.input)
    src_duration=float(info['format']['duration'])
    duration=min(a.duration if a.duration else src_duration-a.start,src_duration-a.start)
    if duration<=0:ap.error('Trim begins after end of input')
    has_audio=any(s['codec_type']=='audio' for s in info['streams'])
    th=cs_design.theme_tokens(a.theme).copy();pad=th['bg_primary'].replace('#','0x')
    if a.mode=='crop':
        vf='scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920'
    else:
        vf=f'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color={pad}'
    vf+=',setsar=1,fps=30,format=yuv420p'
    if a.captions:
        vf+=f",subtitles=filename='{esc_filter(a.captions)}':original_size=1080x1920:force_style='{cs_style(th)}'"
    cmd=['ffmpeg','-hide_banner','-y','-ss',str(a.start),'-t',str(duration),'-i',str(a.input)]
    if a.logo: cmd+=['-loop','1','-i',str(a.logo)]
    if a.music:cmd+=['-stream_loop','-1','-i',str(a.music)]
    filters=[f'[0:v]{vf}[base]']
    if a.logo:
        logo_idx=1
        show=max(0,duration-a.logo_last)
        filters += [f'[{logo_idx}:v]scale=260:-1,format=rgba,colorchannelmixer=aa=0.95[logo]',f"[base][logo]overlay=(W-w)/2:120:enable='between(t,{show:.3f},{duration:.3f})'[v]"]
    else: filters += ['[base]null[v]']
    if a.music:
        music_idx=2 if a.logo else 1
        filters += [f'[{music_idx}:a]volume={a.music_volume},atrim=duration={duration:.3f},asetpts=PTS-STARTPTS[music]']
        if has_audio:filters += ['[0:a]aresample=async=1:first_pts=0[voice]','[voice][music]amix=inputs=2:duration=first:dropout_transition=0[a]']
        else:filters += ['[music]anull[a]']
    elif has_audio: filters+=['[0:a]aresample=async=1:first_pts=0[a]']
    cmd+=['-filter_complex',';'.join(filters),'-map','[v]']
    if has_audio or a.music:cmd+=['-map','[a]','-c:a','aac','-b:a','192k']
    else:cmd+=['-an']
    cmd+=['-c:v','libx264','-preset','medium','-crf',str(a.crf),'-pix_fmt','yuv420p','-movflags','+faststart','-t',str(duration),str(a.output)]
    a.output.parent.mkdir(parents=True,exist_ok=True)
    run(cmd)
    out=probe(a.output)
    v=next(s for s in out['streams'] if s['codec_type']=='video')
    result={'status':'review-ready; must pass central narration/subtitle/outro/cover QA before delivery','output':str(a.output),'width':v['width'],'height':v['height'],'duration_seconds':float(out['format']['duration']),'has_audio':any(s['codec_type']=='audio' for s in out['streams']),'size_mb':round(a.output.stat().st_size/1048576,2),'captions_supplied':bool(a.captions),'logo_supplied':bool(a.logo)}
    print(json.dumps(result,indent=2))
    if (v['width'],v['height'])!=(1080,1920):sys.exit('ERROR: incorrect export dimensions')
if __name__=='__main__':main()
