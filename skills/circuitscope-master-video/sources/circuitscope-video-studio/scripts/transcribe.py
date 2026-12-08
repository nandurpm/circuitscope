#!/usr/bin/env python3
"""Optional faster-whisper transcription in Tamil (or another specified language).
Creates timecode text and optional machine-readable JSON / same-language SRT.
Translation to English must be separately reviewed; ASR may make mistakes.
"""
import argparse, importlib.util, json, pathlib, sys
p=argparse.ArgumentParser()
p.add_argument('video');p.add_argument('--language',default='ta');p.add_argument('--model',default='small')
p.add_argument('--allow-model-download',action='store_true',help='Only with explicit approval; default is local cached model only');p.add_argument('--output',default='transcript.txt');p.add_argument('--json-output');p.add_argument('--srt-output')
a=p.parse_args()
if not importlib.util.find_spec('faster_whisper'):
    sys.exit('Optional dependency missing: pip install faster-whisper (first use requires downloading the speech model)')
from faster_whisper import WhisperModel
model=WhisperModel(a.model,device='cpu',compute_type='int8',local_files_only=not a.allow_model_download)
segments,meta=model.transcribe(a.video,language=a.language,vad_filter=False,word_timestamps=True)
rows=[{'start':round(s.start,3),'end':round(s.end,3),'text':s.text.strip(),'words':[{'start':w.start,'end':w.end,'word':w.word} for w in (s.words or [])]} for s in segments]
pathlib.Path(a.output).write_text('\n'.join(f"[{x['start']:.2f} - {x['end']:.2f}] {x['text']}" for x in rows)+'\n',encoding='utf-8')
if a.json_output:pathlib.Path(a.json_output).write_text(json.dumps({'language':a.language,'segments':rows},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
if a.srt_output:
    def stamp(x):
        n=round(x*1000);h,n=divmod(n,3600000);m,n=divmod(n,60000);s,ms=divmod(n,1000)
        return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
    pathlib.Path(a.srt_output).write_text('\n'.join(f"{i}\n{stamp(r['start'])} --> {stamp(r['end'])}\n{r['text']}\n" for i,r in enumerate(rows,1)),encoding='utf-8')
print(f'Wrote {a.output} ({len(rows)} segments). Review the audio; this is NOT verified Tamil-to-English translation.')
