#!/usr/bin/env python3
"""Compare transcribed Tamil speech against the intended script. Advisory, not a truth oracle."""
import argparse,difflib,importlib.util,json,pathlib,re,sys

def norm(text):
    return ' '.join(re.findall(r'[\u0b80-\u0bffa-zA-Z0-9]+',text.casefold()))

ap=argparse.ArgumentParser();ap.add_argument('plan');ap.add_argument('--voice-files',nargs='+',required=True)
ap.add_argument('--model',default='small');ap.add_argument('--allow-model-download',action='store_true');ap.add_argument('--threshold',type=float,default=.60)
a=ap.parse_args()
plan=json.loads(pathlib.Path(a.plan).read_text(encoding='utf-8'));scenes=plan['scenes']
if len(scenes)!=len(a.voice_files):ap.error('Need one voice file per scene')
if not importlib.util.find_spec('faster_whisper'):sys.exit('faster-whisper unavailable. pip install faster-whisper; model download required')
from faster_whisper import WhisperModel
model=WhisperModel(a.model,device='cpu',compute_type='int8',local_files_only=not a.allow_model_download)
results=[]
for i,(scene,voice) in enumerate(zip(scenes,a.voice_files),1):
    segments,_=model.transcribe(voice,language='ta',vad_filter=True)
    heard=' '.join(s.text.strip() for s in segments)
    expected=scene['narration_ta']
    score=difflib.SequenceMatcher(None,norm(expected),norm(heard)).ratio()
    results.append({'scene':i,'similarity':round(score,3),'script':expected,'recognized':heard,'review_required':score<a.threshold})
print(json.dumps({'advisory_only':True,'results':results},ensure_ascii=False,indent=2))
if any(r['review_required'] for r in results):
    print('WARNING: Some speech may not match the script. Inspect the supplied recording; never regenerate or replace the narration without explicit user approval.',file=sys.stderr)
    sys.exit(2)
