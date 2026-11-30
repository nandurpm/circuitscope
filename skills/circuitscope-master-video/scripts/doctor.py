#!/usr/bin/env python3
"""Read-only dependency diagnostic (V4): tools, fonts, Pillow raqm, libass, source folders, logo. Installs nothing."""
import shutil, sys, json, importlib.util, platform, argparse, subprocess
from pathlib import Path
P = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import cs_design
parser = argparse.ArgumentParser(); parser.add_argument('--json', action='store_true'); a = parser.parse_args()
commands = {'ffmpeg': 'ffmpeg', 'ffprobe': 'ffprobe', 'blender': 'blender', 'node': 'node', 'npm': 'npm', 'npx': 'npx', 'git': 'git', 'chrome': 'chrome', 'chromium': 'chromium', 'bun': 'bun'}
found = {k: shutil.which(v) for k, v in commands.items()}
mods = {k: importlib.util.find_spec(k) is not None for k in ['PIL', 'numpy', 'fontTools', 'cv2', 'playwright', 'faster_whisper', 'bpy']}
def ff(args):
    try: return subprocess.run(['ffmpeg', '-hide_banner'] + args, capture_output=True, text=True).stdout + ''
    except Exception: return ''
filters = ff(['-filters']); encs = ff(['-encoders'])
caps = {'libass_subtitles': ' ass ' in filters, 'libx264': 'libx264' in encs, 'aac': ' aac ' in encs}
try:
    from PIL import features; caps['pillow_raqm_tamil_shaping'] = bool(features.check('raqm'))
except Exception: caps['pillow_raqm_tamil_shaping'] = False
fonts = {'inter_bold': cs_design.resolve_font('title'), 'inter_medium': cs_design.resolve_font('subtitle'), 'noto_sans_tamil': cs_design.resolve_font('tamil_title', 'tamil')}
modules = ['shorts-3d', 'blender-film', 'video-engine', 'hyperframes', 'claude-video-studio', 'reel-craft', 'cinematic-3d', 'remotion-skills', 'circuitscope-outro', 'circuitscope-video-studio', 'story-reel-animator']
errs, notes = cs_design.audit()
res = {'system': platform.platform(), 'python': sys.version.split()[0], 'skill_root': str(P), 'version': (P / 'VERSION').read_text().strip() if (P / 'VERSION').exists() else '?',
       'commands': found, 'python_modules': mods, 'capabilities': caps, 'fonts': {k: {'path': v['path'], 'fallback': v['fallback']} for k, v in fonts.items()},
       'source_folders': {k: (P / 'sources' / k).is_dir() for k in modules}, 'original_logo_present': (P / 'sources/circuitscope-outro/logo.png').is_file(), 'design_system_errors': errs}
if a.json: print(json.dumps(res, indent=2))
else:
    print('CircuitScope Master Video V%s - dependency check (nothing installed or downloaded)' % res['version'])
    for k, v in found.items(): print(f'  {k:10} {"FOUND: " + v if v else "not found"}')
    print('Python modules:', ', '.join(f'{k}={"yes" if v else "no"}' for k, v in mods.items()))
    print('FFmpeg/Pillow capabilities:', ', '.join(f'{k}={"yes" if v else "NO"}' for k, v in caps.items()))
    for k, v in fonts.items(): print(f'  font {k:16}', (v['path'] + (' (FALLBACK: ' + v['family'] + ')' if v['fallback'] else '')) if v['path'] else 'MISSING - install Inter / Noto Sans Tamil')
    print('Source projects:', sum(res['source_folders'].values()), 'of', len(modules)); print('Original logo:', 'found' if res['original_logo_present'] else 'MISSING')
    print('Design system:', 'OK' if not errs else 'ERRORS: ' + '; '.join(errs))
    print('Blender/3D lanes need Blender (or bpy); say so if absent. Only install what the chosen lane needs, with permission.')
