#!/usr/bin/env python3
"""Create an editable V4 project scaffold (no renderer is executed).
  python scripts/new_project.py ./projects/motor --topic "How a Motor Works" [--narration narration.mp3] [--prompt "extra requests"]
Picks the theme (light default) and, if narration is given, plans the timeline from the measured narration."""
from pathlib import Path
import argparse, json, sys, hashlib
sys.path.insert(0, str(Path(__file__).resolve().parent))
import cs_design
p = argparse.ArgumentParser()
p.add_argument('directory'); p.add_argument('--topic', default='Untitled CircuitScope Reel'); p.add_argument('--narration'); p.add_argument('--prompt', default='')
p.add_argument('--theme'); p.add_argument('--overwrite', action='store_true')
a = p.parse_args()
base = Path(a.directory).expanduser().resolve(); base.mkdir(parents=True, exist_ok=True)
for d in ['input', 'narration', 'scenes', 'timeline', 'subtitles', 'work', 'delivery']: (base / d).mkdir(exist_ok=True)
theme, why = cs_design.resolve_theme(a.topic + ' ' + a.prompt, a.theme)
d = cs_design.load_design()
timeline = None; nar = None
if a.narration:
    f = Path(a.narration).expanduser()
    if f.is_file():
        dur = cs_design.probe_audio_seconds(f); timeline = cs_design.plan_timeline(dur)
        nar = {'file': str(f), 'duration_s': dur, 'sha256': hashlib.sha256(f.read_bytes()).hexdigest()}
    else: print('WARNING: narration file not found:', f, file=sys.stderr)
plan = {'title': a.topic, 'version': (Path(__file__).resolve().parents[1] / 'VERSION').read_text().strip(), 'theme': theme, 'theme_reason': why,
        'target': d['export'], 'narration': nar or {'file': None, 'note': 'REQUEST the user\'s Tamil narration (MP3/WAV) before the final narrated video; never generate it'},
        'timeline': timeline, 'story_pattern': d['story_pattern']['segments'],
        'scenes': [{'id': '01_hook', 'goal': 'Curiosity hook', 'duration': 5, 'title': '', 'visual': 'generic', 'tamil_reference': '', 'caption_en': '', 'fact_source': '', 'producer': 'Blender / Remotion / HyperFrames / video-studio'}],
        'outro': {'script': 'sources/circuitscope-outro/outro.py', 'applied': False},
        'internal_qa': {'narration_synced': False, 'subtitles_synced': False, 'engineering_checked': False, 'probe_v4_passed': False, 'tamil_cover_verified': False},
        'deliverables': ['CircuitScope_<Topic>.mp4', 'CircuitScope_<Topic>_Cover.png']}
files = {'timeline/storyboard.json': json.dumps(plan, ensure_ascii=False, indent=2) + '\n', 'subtitles/cues.json': '[]\n'}
for n, c in files.items():
    f = base / n
    if not f.exists() or a.overwrite: f.write_text(c, encoding='utf-8')
print('Project scaffold:', base); print('Theme:', theme, '-', why)
if timeline: print('Timeline: total %.2fs, fits=%s' % (timeline['total_s'], timeline['fits']))
print('No video is rendered by this command.')
