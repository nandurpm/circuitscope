#!/usr/bin/env python3
"""Read-only structural validation of the V4 skill: required files, design system, script syntax, broken references, bundles, conflicts."""
from pathlib import Path
import json, sys, re, py_compile, tarfile
P = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(P / 'scripts'))
import cs_design
errors, warns = [], []
manifest = json.loads((P / 'SOURCE_MANIFEST.json').read_text())
rows = manifest['sources']
known_sources = {row['slug'] for row in rows}
source_root = P / 'sources'
actual_sources = {entry.name for entry in source_root.iterdir() if entry.is_dir()} if source_root.is_dir() else set()
selected = known_sources
selection_path = P / 'PACKAGE_SELECTION.json'
if selection_path.is_file():
    try:
        selection = json.loads(selection_path.read_text(encoding='utf-8'))
        names = selection['sources']
        if not isinstance(names, list) or not all(isinstance(name, str) for name in names):
            raise ValueError('sources must be a list of slugs')
        selected = set(names)
        if len(names) != len(selected) or not selected <= known_sources:
            raise ValueError('unknown or repeated source')
        if selection['schema'] != 1 or selection['kind'] != ('private-selected-sources' if names else 'core-only'):
            raise ValueError('invalid package selection')
        if selection['redistribution_clearance'] != 'not asserted':
            raise ValueError('a package selection cannot assert redistribution clearance')
    except (ValueError, KeyError, TypeError) as exc:
        errors.append(f'invalid package selection: {exc}')
if actual_sources != selected:
    errors.append(f'source selection mismatch: expected {sorted(selected)}, got {sorted(actual_sources)}')
if source_root.is_dir() and any(not e.is_dir() or e.is_symlink() for e in source_root.iterdir()):
    errors.append('sources must contain only regular source directories')
if len(known_sources) != len(rows) or manifest.get('source_count') != len(rows):
    errors.append('invalid manifest source count or duplicate source slugs')
for row in rows:
    slug = row['slug']
    count = row.get('font_binaries_removed')
    scope = row.get('font_filename_list_scope')
    field = 'removed_font_filenames' if scope == 'complete' else 'removed_font_filename_examples' if scope == 'examples' else None
    names = row.get(field) if field else None
    if row.get('redistribution_status') != 'not_cleared_private_workflow_only':
        errors.append('source redistribution boundary missing or too permissive: ' + slug)
    if (type(count) is not int or count < 0 or not isinstance(names, list)
            or not all(isinstance(n, str) and n.strip() for n in names)
            or len(names) != len(set(names))):
        errors.append('invalid font-removal metadata: ' + slug)
        continue
    if not ((scope == 'complete' and len(names) == count)
            or (scope == 'examples' and 0 < len(names) < count)):
        errors.append('font-removal scope/count mismatch: ' + slug)
    if manifest['inventory'].get(slug, {}).get('omitted_fonts') != count:
        errors.append('font-removal inventory/count mismatch: ' + slug)

req = ['SKILL.md', 'VERSION', 'design/circuitscope_design.json', 'references/ROUTER.md', 'references/SOURCE_INDEX.md', 'references/INSTALL_WINDOWS.md', 'references/DESIGN_SYSTEM.md',
       'references/BRAND_AND_LANGUAGE.md', 'references/PRODUCTION.md', 'references/QUALITY_AND_SAFETY.md', 'references/SOUND_EFFECTS.md', 'scripts/doctor.py', 'scripts/sfx_mix.py', 'scripts/cs_design.py',
       'scripts/make_cover.py', 'scripts/make_subtitles.py', 'scripts/finalize_delivery.py', 'scripts/probe_media.py', 'scripts/new_project.py', 'templates/circuitscope_theme.css',
       'scripts/package_skill.py', 'references/THIRD_PARTY_NOTICES.md', 'references/CHILD_SKILL_INTEGRATION.md', 'references/RELIABILITY.md', 'scripts/intake.py', 'scripts/render_budget.py', 'scripts/prepare_source.py', 'scripts/narration_review.py', 'templates/qa_example.json']
if 'circuitscope-outro' in selected:
    req += ['sources/circuitscope-outro/logo.png', 'sources/circuitscope-outro/outro.py', 'sources/circuitscope-outro/CircuitScope_Outro_3s.mp4']
for f in req:
    if not (P / f).is_file(): errors.append('missing ' + f)
# SKILL.md frontmatter + single SKILL.md
sk = (P / 'SKILL.md').read_text(encoding='utf-8')
if not re.match(r'---\nname: circuitscope-master-video\n', sk): errors.append('SKILL.md frontmatter/name wrong')
if len(list(P.rglob('SKILL.md'))) != 1: errors.append('package must contain exactly one SKILL.md')
if (P / 'README.md').exists(): errors.append('root README.md is not part of the skill package; keep maintainer docs outside the skill root')
version_file = (P / 'VERSION').read_text(encoding='utf-8').strip()
manifest_version = str(manifest.get('version', '')).strip()
skill_versions = re.findall(r'Version\s+(\d+\.\d+\.\d+)', sk)
if not manifest_version or manifest_version != version_file: errors.append(f'version mismatch: VERSION={version_file!r}, manifest={manifest_version!r}')
if not skill_versions or skill_versions[-1] != version_file: errors.append(f'SKILL.md version does not match VERSION={version_file!r}')
# design system
e, _ = cs_design.audit(); errors += ['design: ' + x for x in e]
# script syntax
for f in list(P.rglob('*.py')):
    try: compile(f.read_text(encoding='utf-8'), str(f), 'exec')
    except Exception as ex: errors.append(f'syntax {f.relative_to(P)}: {ex}')
for f in P.rglob('*.json'):
    try: json.loads(f.read_text(encoding='utf-8'))
    except Exception as ex: errors.append(f'json {f.relative_to(P)}: {ex}')
# sources
for row in rows:
    if row['slug'] not in selected: continue
    s = P / 'sources' / row['slug']
    if not s.is_dir(): errors.append('source missing ' + row['slug']); continue
    sk_ = list(s.rglob('SPECIALIST.md'))
    if not sk_: errors.append('no SPECIALIST.md: ' + row['slug'])
    for item in sk_:
        t = item.read_text(encoding='utf-8', errors='replace')
        if not t.lstrip().startswith('---'): errors.append('SPECIALIST lacks frontmatter: ' + str(item.relative_to(P)))
        if 'circuitscope-outro' not in str(item) and 'CS-V4-OVERRIDE' not in t and 'circuitscope-video-studio' not in str(item): warns.append('no V4 banner: ' + str(item.relative_to(P)))
    for b in s.glob('_bundle.tar.gz'):
        try:
            with tarfile.open(b) as t: t.getmembers()
        except Exception as ex: errors.append(f'bundle unreadable {b.relative_to(P)}: {ex}')
for ext in ['.ttf', '.otf', '.woff', '.woff2', '.eot', '.ttc']:
    u = list(P.rglob('*' + ext))
    if u: errors.append('font binaries bundled: ' + str(u[0]))
# broken references in SKILL/references (backticked paths)
for md in [P / 'SKILL.md'] + [m for m in (P / 'references').glob('*.md') if m.name != 'SOURCE_INDEX.md']:
    for ref in re.findall(r'`((?:scripts|design|templates|references|sources)/[A-Za-z0-9_./\-]+\.(?:py|json|md|css|png|txt))`', md.read_text(encoding='utf-8')):
        parts = Path(ref).parts
        if parts[0] == 'sources' and parts[1] in known_sources - selected: continue
        if not (P / ref).exists(): errors.append(f'broken reference in {md.name}: {ref}')
# Portability: documentation must not depend on one machine's skill mount or home directory.
for md in P.rglob('*.md'):
    text = md.read_text(encoding='utf-8', errors='replace')
    for pat in ['/mnt/skills/', '/home/ubuntu/', '/Users/']:
        if pat in text: errors.append(f'non-portable path {pat} in {md.relative_to(P)}')
# conflicting legacy instructions
bad = [(r'captions_en\.srt', 'delivers SRT'), (r'contact sheet', 'contact sheet'), (r'voice-provider edge', 'TTS command'), (r'--auto-pace', 'narration acceleration')]
for md in [P / 'SKILL.md'] + list((P / 'references').glob('*.md')) + [P / 'sources/circuitscope-video-studio/SPECIALIST.md']:
    if md.parts[-2:] == ('circuitscope-video-studio', 'SPECIALIST.md') and 'circuitscope-video-studio' not in selected:
        continue
    t = md.read_text(encoding='utf-8')
    for pat, why in bad:
        for m in re.finditer(pat, t, re.I):
            ctx = t[max(0, m.start() - 90):m.end() + 60].lower()
            if not re.search(r'(not|never|no |only|without|internal|removed|do not|don.t)', ctx): errors.append(f'{md.name}: possible conflicting instruction ({why})')
print('CircuitScope package V%s:' % (P / 'VERSION').read_text().strip(), 'modules:', len(selected), 'of', len(rows))
for w in warns[:10]: print('WARN:', w)
if errors:
    for x in errors: print('ERROR:', x)
    sys.exit(1)
print('PASS: required files, single SKILL.md, design system, script/JSON syntax, bundles, references, no font binaries, no conflicting legacy instructions.')
print('NOTE: structural validation only; it does not prove external runtimes or renders work.')
