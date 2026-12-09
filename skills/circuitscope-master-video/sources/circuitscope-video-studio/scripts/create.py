#!/usr/bin/env python3
"""Storyboard JSON + EXTERNAL Tamil narration -> finished CircuitScope reel (visuals + embedded English subtitles + music + logo outro).

CircuitScope Version 4 rules implemented here:
  * Narration is supplied by the user (MP3/WAV) and is the MASTER timeline. It is never synthesised, cloned, sped up, trimmed or filtered
    (only decoded and resampled to 48 kHz). Duration follows narration plus padding and outro. An explicit maximum is optional.
  * Light mode is the default theme (design/circuitscope_design.json); alternative themes only by plan/--theme or subject need.
  * English subtitles are burned in (Inter Medium, max 2 lines, Reels safe area). No SRT is delivered; the ASS file is a temp artefact.
  * Output: 1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, narration-driven duration including the original CircuitScope outro (appended once).
"""
import argparse, json, pathlib, re, shutil, subprocess, sys, tempfile, hashlib, math
HERE=pathlib.Path(__file__).resolve().parent
MASTER=HERE.parents[2]
sys.path.insert(0,str(HERE));sys.path.insert(0,str(MASTER/'scripts'))
import cs_design
from graphics import render, set_theme
from music import make_music
from review import review
import make_subtitles

def call(args):
    p=subprocess.run(list(map(str,args)),capture_output=True,text=True)
    if p.returncode: raise RuntimeError(f'Command failed: {" ".join(map(str,args[:5]))} ...\n{p.stderr[-2500:]}')
    return p

def info(path):
    return json.loads(call(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,codec_name,width,height,sample_rate,avg_frame_rate','-of','json',path]).stdout)

def mean_volume_db(path):
    r=subprocess.run(['ffmpeg','-hide_banner','-i',str(path),'-af','volumedetect','-vn','-f','null','-'],capture_output=True,text=True)
    m=re.search(r'mean_volume:\s*(-?[\d.]+) dB',r.stderr)
    return float(m.group(1)) if m else None

def nar_channels(path):
    r=subprocess.run(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=channels','-of','csv=p=0',str(path)],capture_output=True,text=True)
    try:return int(r.stdout.strip())
    except ValueError:return 2

def scene_cues(scenes,lead,tail=0):
    """COARSE fallback: one cue per scene. For final videos supply --cues aligned to the real narration."""
    t=0;cues=[]
    limit=sum(float(s['duration']) for s in scenes)-tail
    for s in scenes:
        d=float(s['duration']);start=max(lead,t);end=min(limit,t+d)
        if end>start:cues.append({'start':round(start,3),'end':round(end,3),'text':s['caption_en'].strip()})
        t+=d
    return cues

def render_checkpointed(plan, output, directory, fps, theme, design):
    """Per-scene cache; incomplete clips are never accepted as checkpoints."""
    directory=directory.resolve()
    directory.mkdir(parents=True,exist_ok=True)
    manifest=[]
    elapsed=0.0
    previous=0
    for i,scene in enumerate(plan["scenes"]):
        elapsed+=float(scene["duration"])
        frames=round(elapsed*fps)-previous
        previous+=frames
        if frames<=0:raise ValueError(f"Scene {i+1}: no output frames")
        item=dict(scene,duration=frames/fps)
        assets={}
        for key in ("image","video"):
            if item.get(key):
                source=pathlib.Path(item[key]).resolve()
                item[key]=str(source)
                assets[key]=hashlib.sha256(source.read_bytes()).hexdigest()
        fingerprint=hashlib.sha256(json.dumps({"scene":item,"assets":assets,"theme":theme,"fps":fps,
             "design":design,"graphics_sha":hashlib.sha256((HERE/"graphics.py").read_bytes()).hexdigest()},
             sort_keys=True,ensure_ascii=False).encode()).hexdigest()
        clip=directory/f"scene-{i+1:03d}-{fingerprint[:20]}.mp4"
        proof=clip.with_suffix(".json")
        valid=False
        if clip.is_file() and proof.is_file():
            try:
                row=json.loads(proof.read_text())
                valid=(row["sha256"]==hashlib.sha256(clip.read_bytes()).hexdigest() and row["frames"]==frames)
            except (OSError,ValueError,KeyError):pass
        if not valid:
            partial=clip.with_name(clip.stem+".partial.mp4")
            render({"scenes":[item],"theme":theme},partial,fps=fps,theme=theme)
            actual=float(info(partial)["format"]["duration"])
            if abs(actual-frames/fps)>0.05:raise RuntimeError("Scene duration mismatch")
            partial.replace(clip)
            proof.write_text(json.dumps({"sha256":hashlib.sha256(clip.read_bytes()).hexdigest(),"frames":frames}))
        manifest.append({"file":clip.name,"frames":frames,"input_sha256":fingerprint})
        print(f"Scene {i+1}/{len(plan['scenes'])}: {'reused' if valid else 'rendered'} {frames} frames",flush=True)
    listing=directory/"concat.txt"
    listing.write_text("".join("file '"+m["file"]+"'\n" for m in manifest))
    (directory/"checkpoints.json").write_text(json.dumps(manifest,indent=2))
    call(["ffmpeg","-v","error","-y","-f","concat","-safe","1","-i",listing,"-c","copy",output])

def main():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('plan',type=pathlib.Path,help='JSON story plan (scenes with duration,title,visual,narration_ta,caption_en)')
    p.add_argument('--output',type=pathlib.Path,default=pathlib.Path('circuitscope_final.mp4'))
    p.add_argument('--narration',type=pathlib.Path,help='User-supplied Tamil narration MP3/WAV (master timeline)')
    p.add_argument('--voice-files',nargs='+',type=pathlib.Path,help='Legacy: user-supplied per-scene recordings (placed as-is, never retimed)')
    p.add_argument('--silent-preview',action='store_true',help='Allow a clearly-labelled silent render when no narration is available (NOT a final video)')
    p.add_argument('--cues',type=pathlib.Path,help='JSON [{start,end,text}] English subtitle cues aligned to the real narration (final-timeline seconds)')
    p.add_argument('--theme',help='Theme override (default light; see design/circuitscope_design.json)')
    p.add_argument('--music',type=pathlib.Path,help='Licensed/original music; otherwise bundled track or original generated bed');p.add_argument('--no-music',action='store_true')
    p.add_argument('--lead-in',type=float,default=0.4,help='silence before the first narration word (default 0.4 s, so the first word is never clipped)');p.add_argument('--tail',type=float,default=0.6,help='silence after the last word (default 0.6 s, longer than the 0.4 s outro crossfade)')
    p.add_argument('--max-duration',type=float,help='Optional user-requested total cap');p.add_argument('--script',type=pathlib.Path,help='Approved complete English translation');p.add_argument('--no-outro',action='store_true',help='Skip the CircuitScope outro (only if the user explicitly says so)')
    p.add_argument('--logo',type=pathlib.Path,help='Deprecated/ignored: the original logo is applied once by the outro step')
    p.add_argument('--work-dir',type=pathlib.Path,help='Persistent hashed scene checkpoints in a project folder');p.add_argument('--review-ready',action='store_true',help='Allow provisional cues or unverified narration; not verified final');p.add_argument('--fps',type=int,default=30,choices=[30]);p.add_argument('--keep-work',action='store_true')
    a=p.parse_args()
    for tool in ('ffmpeg','ffprobe'):
        if not shutil.which(tool):p.error(f'{tool} not installed')
    for f in [a.plan,a.narration,a.music,a.cues,a.script]:
        if f and not f.is_file():p.error(f'Missing file: {f}')
    if a.narration and not a.review_ready and (not a.script or not a.cues):p.error('Final production requires approved translation and aligned cues; use --review-ready for provisional output')
    if a.output.exists():p.error('Output already exists; choose a new filename')
    if a.logo:print('NOTE: --logo is ignored in Version 4; the original CircuitScope outro is appended once by outro.py.',file=sys.stderr)
    design=cs_design.load_design();plan=json.loads(a.plan.read_text(encoding='utf-8'))
    # ---- theme: explicit request > subject need > light default
    text_blob=' '.join([plan.get('title','')]+[s.get('title','')+' '+s.get('caption_en','') for s in plan.get('scenes',[])])
    theme,why=cs_design.resolve_theme(text_blob,a.theme or plan.get('theme'))
    plan['theme']=theme;print(f'THEME: {theme} ({why})')
    errors,warnings,_=review(plan)
    if errors:p.error('; '.join(errors))
    for w in warnings:print('WARNING:',w,file=sys.stderr)
    scenes=plan['scenes']
    # ---- expression tags like [curious] / (amazed) are never shown on screen
    for key in ('title',):
        if key in plan:
            plan[key],rm=cs_design.strip_expression_tags(plan[key])
            if rm:print(f'NOTE: expression tag(s) {rm} removed from plan {key}',file=sys.stderr)
    for sc in scenes:
        for key in ('title','caption_en','label','labels'):
            v=sc.get(key)
            if isinstance(v,str):
                sc[key],rm=cs_design.strip_expression_tags(v)
                if rm:print(f'NOTE: expression tag(s) {rm} removed from scene {key}',file=sys.stderr)
    # ---- narration = master timeline
    narr_files=[]
    if a.narration:
        D=cs_design.probe_audio_seconds(a.narration)
        for w in cs_design.narration_edge_check(a.narration):print('WARNING:',w,file=sys.stderr)
        tl=cs_design.plan_timeline(D,a.lead_in,a.tail,design,max_duration_s=a.max_duration)
        print(f'NARRATION: {D:.3f}s -> main {tl["main_s"]}s + outro {tl["outro_net_s"]}s = {tl["total_s"]}s (cap {tl["cap_s"]}s)')
        if not tl['fits']:
            sys.exit(f'REPORT: narration is {D:.2f}s; max for the requested cap including the outro is {tl["max_narration_s"]}s. Narration was NOT cut, sped up or altered. Ask the user to shorten it or approve changes.')
        plan_total=sum(float(s['duration']) for s in scenes);target=tl['main_s']
        if abs(plan_total-target)>0.05:
            k=target/plan_total
            for s in scenes:
                s['duration']=round(float(s['duration'])*k,3)
                for layer in s.get('layers',[]):
                    for field in ('start','end'):
                        if field in layer:layer[field]=round(layer[field]*k,3)
                    for key in layer.get('keyframes',[]):key['t']=round(key['t']*k,3)
            drift=target-sum(s['duration'] for s in scenes);scenes[-1]['duration']=round(scenes[-1]['duration']+drift,3)
            print(f'NOTE: scene durations rescaled x{k:.3f} to the real narration length (visual retiming only; narration untouched).')
    elif a.voice_files:
        if len(a.voice_files)!=len(scenes):p.error('Provide exactly one --voice-files file per scene')
        for f,sc in zip(a.voice_files,scenes):
            if not f.is_file():p.error(f'Missing voice file: {f}')
            if cs_design.probe_audio_seconds(f)>float(sc['duration'])-.05:p.error(f'{f.name} is longer than its scene; lengthen the scene. Narration is never trimmed or sped up.')
        narr_files=a.voice_files
    elif not a.silent_preview:
        p.error('No narration supplied. Request the user\'s Tamil narration MP3/WAV (--narration) before producing the final narrated video, or pass --silent-preview for a labelled preview.')
    total=sum(float(s['duration']) for s in scenes)
    outro_net=0 if a.no_outro else design['outro']['net_added_s']
    if a.max_duration is not None and total+outro_net>a.max_duration+1e-6:
        sys.exit(f'REPORT: planned {total:.2f}s + outro {outro_net}s exceeds requested maximum. Shorten the plan/narration; nothing was cut automatically.')
    if total<=0:p.error('Invalid duration')
    a.output.parent.mkdir(parents=True,exist_ok=True)
    work=tempfile.TemporaryDirectory(prefix='circuitscope_');ws=pathlib.Path(work.name)
    try:
        # ---- subtitles (temp ASS only)
        cues=json.loads(a.cues.read_text(encoding='utf-8')) if a.cues else scene_cues(scenes,a.lead_in if a.narration else 0,a.tail if a.narration else 0)
        if not a.cues:print('WARNING: subtitles use coarse scene-level timing. For the final video pass --cues aligned to the real narration.',file=sys.stderr)
        ass,problems,font=make_subtitles.build_ass(cues,theme,design,auto_split=True,duration_s=total)
        if a.script:
            problems.extend(make_subtitles.check_script_words(a.script.read_text(encoding='utf-8'),cues))
        elif a.narration:
            print('REVIEW PENDING: no approved English translation supplied via --script',file=sys.stderr)
        if not problems:
            problems.extend(make_subtitles.verify_rendered_bounds(ass,font,design))
        if problems:sys.exit('SUBTITLE PROBLEMS: '+'; '.join(problems))
        ass_path=ws/'subs.ass';ass_path.write_text(ass,encoding='utf-8')
        # ---- visuals
        silent=ws/'visuals.mp4'
        if a.work_dir:
            render_checkpointed(plan,silent,a.work_dir,a.fps,theme,design)
        else:render(plan,silent,fps=a.fps,theme=theme)
        # ---- audio
        cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',silent];n_in=1;voice_label=None
        filt=[]
        if a.narration:
            cmd+=['-i',a.narration];lead_ms=int(round(a.lead_in*1000))
            up_nar='pan=stereo|c0=c0|c1=c0' if nar_channels(a.narration)==1 else 'aformat=channel_layouts=stereo'  # mono -> stereo WITHOUT the -3 dB pan law
            filt.append(f'[{n_in}:a]aresample=48000,{up_nar},adelay={lead_ms}|{lead_ms},apad=whole_dur={total:.3f},atrim=duration={total:.3f}[nar]');voice_label='nar';n_in+=1
        elif narr_files:
            # place each supplied clip at its scene start, unmodified
            t=0.0;labels=[]
            for i,(f,sc) in enumerate(zip(narr_files,scenes)):
                cmd+=['-i',f];ms=int(round(t*1000))
                filt.append(f'[{n_in}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{i}]');labels.append(f'[v{i}]');n_in+=1;t+=float(sc['duration'])
            filt.append(''.join(labels)+f'amix=inputs={len(labels)}:normalize=0,apad=whole_dur={total:.3f},atrim=duration={total:.3f}[nar]');voice_label='nar'
        music=None
        if not a.no_music:
            bundled=MASTER/'assets/music/TamilCircuitGroove.mp3'
            music=a.music or (bundled if bundled.is_file() else make_music(total,ws/'original_bgm.wav'))
            cmd+=['-i',music]
            ref=a.narration or (narr_files[0] if narr_files else None)
            gain_db=-24.0
            nm=mean_volume_db(ref) if ref else None;mm=mean_volume_db(music)
            if nm is not None and mm is not None:gain_db=(nm+design['audio']['music']['level_under_voice_db'])-mm
            gain_db=min(-14.0,gain_db)
            music_end=min(total,cs_design.probe_audio_seconds(music))
            fi=min(music_end/2,design['audio']['music']['fade_in_s']);fo=min(music_end/2,design['audio']['music']['fade_out_s'])
            filt.append(f'[{n_in}:a]aresample=48000,aformat=channel_layouts=stereo,volume={gain_db:.2f}dB,atrim=duration={music_end:.3f},afade=t=in:d={fi},afade=t=out:st={max(0,music_end-fo):.3f}:d={fo},apad=whole_dur={total:.3f}[mus]')
            print(f'MUSIC: {gain_db:+.1f} dB (target {design["audio"]["music"]["level_under_voice_db"]} dB under narration, plus ducking while speech plays)')
        if voice_label and music:
            filt.append('[nar]asplit=2[n1][n2]');filt.append('[mus][n2]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=350:makeup=1[duck]')
            filt.append('[n1][duck]amix=inputs=2:duration=first:normalize=0,volume=0.84[a]')
            amap='[a]'
        elif voice_label:filt.append('[nar]alimiter=limit=0.89:level=disabled:latency=1[a]');amap='[a]'
        elif music:filt.append('[mus]anull[a]');amap='[a]'
        else:amap=None
        esc=lambda s:s.replace('\\','/').replace(':','\\:').replace("'","\\'")
        fontsdir=str(pathlib.Path(font['path']).parent)
        filt.append(f"[0:v]ass='{esc(str(ass_path))}':fontsdir='{esc(fontsdir)}'[v]")
        main_out=ws/'main.mp4' if not a.no_outro else a.output
        ex=design['export']
        cmd+=['-filter_complex',';'.join(filt),'-map','[v]']+(['-map',amap,'-c:a','aac','-b:a','192k','-ar','48000'] if amap else ['-an'])
        cmd+=['-c:v','libx264','-threads','2','-preset',ex['x264']['preset'],'-crf',str(ex['x264']['crf']),'-pix_fmt','yuv420p','-r','30','-t',f'{total:.3f}','-movflags','+faststart',str(main_out)]
        call(cmd)
        if a.narration:
            vw,vn=cs_design.verify_narration_in_output(a.narration,main_out,a.lead_in)
            print(f'NARRATION CHECK: {vn} phrase starts compared with the source; '+('none cut or ducked' if not vw else f'{len(vw)} problem(s)'))
            if vw:sys.exit('NARRATION CHECK FAILED: '+'; '.join(vw))
        # ---- original logo outro, once
        if not a.no_outro:
            outro=MASTER/'sources/circuitscope-outro/outro.py'
            call([sys.executable,outro,main_out,a.output])
        rep=info(a.output);v=next(x for x in rep['streams'] if x['codec_type']=='video');dur=float(rep['format']['duration'])
        if (v['width'],v['height'])!=(1080,1920):raise RuntimeError('Render dimension QA failed')
        if abs(dur-(total+outro_net))>0.07:raise RuntimeError(f'Final duration {dur:.3f}s differs from planned {total+outro_net:.3f}s')
        if a.max_duration is not None and dur>a.max_duration+0.05:raise RuntimeError('Final duration exceeds explicit maximum')
        if a.narration:
            vw,vn=cs_design.verify_narration_in_output(a.narration,a.output,a.lead_in)
            if vw:sys.exit('FINAL NARRATION CHECK FAILED: '+'; '.join(vw))
        if (a.narration or narr_files) and not any(s['codec_type']=='audio' for s in rep['streams']):raise RuntimeError('Narration audio missing in finished MP4')
        print(json.dumps({'file':str(a.output),'duration_seconds':round(dur,3),'resolution':'1080x1920','fps':30,'theme':theme,'narration':'external, untouched' if (a.narration or narr_files) else 'NONE (silent preview - not final)',
                          'status':'review-ready pending independent QA','subtitles':'English, burned-in (temp ASS removed)','outro':not a.no_outro,'visuals':'procedural 2.5D illustration unless real footage/3D renders were supplied as scene video/image'},ensure_ascii=False,indent=2))
        print('NEXT: verify with scripts/probe_media.py --v4, then deliver only the MP4 + cover via scripts/finalize_delivery.py')
        if a.keep_work:shutil.copytree(ws,a.output.with_suffix('').parent/(a.output.stem+'_work'),dirs_exist_ok=True)
    finally:work.cleanup()
if __name__=='__main__':main()
