"""Language-aware timing for scratch tracks; validated measured cues for final renders."""
import hashlib
import json
import math
import unicodedata


def letter_count(text):
    return sum(unicodedata.category(c)[0] == 'L' for c in unicodedata.normalize('NFC', text))


def norm(text):
    return unicodedata.normalize('NFC', str(text)).casefold()


def cue_key(line, word, nth=0):
    return (str(line), norm(word), int(nth))


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def load_measured(project, timing):
    """Return None for scratch projects; fail closed for an invalid measured cue file."""
    path = project / 'audio' / 'word_cues.json'
    if not path.exists():
        return None
    data = json.loads(path.read_text(encoding='utf-8'))
    if data.get('method') not in ('forced_alignment_reviewed', 'manual_audio_reviewed', 'tts_alignment_reviewed'):
        raise ValueError('word_cues.json needs a measured and reviewed method')
    audio = project / 'audio' / 'narration.m4a'
    if not audio.is_file() or data.get('narration_sha256') != sha256(audio):
        raise ValueError('Measured word cues do not match final narration.m4a; realign')
    segments = {str(s['id']): s for s in timing['segments']}
    result = {}
    for c in data['cues']:
        k = cue_key(c['line'], c['word'], c.get('nth', 0)); t = float(c['time'])
        s = segments.get(k[0]); vo = norm(s['vo']) if s else ''
        if not s or not k[1] or vo.count(k[1]) <= k[2] or k[2] < 0 or not math.isfinite(t) or not float(s['start']) <= t <= float(s['end']):
            raise ValueError(f'Invalid measured cue {c}')
        if k in result:
            raise ValueError(f'Duplicate measured cue {k}')
        result[k] = t
    return result


def word_time(seg, word, nth=0, measured=None):
    if measured is not None:
        k = cue_key(seg['id'], word, nth)
        if k not in measured:
            raise ValueError(f'Missing measured cue {k}; do not guess final timing')
        return measured[k]
    vo, word = norm(seg['vo']), norm(word)
    if not word or nth < 0:
        raise ValueError('Empty word or negative occurrence')
    idx, start = -1, 0
    for _ in range(nth + 1):
        idx = vo.find(word, start)
        if idx < 0:
            raise ValueError(f'{word!r} occurrence {nth} absent from {vo!r}')
        start = idx + len(word)
    return min(seg['end'], seg['start'] + (seg['end'] - seg['start']) * letter_count(vo[:idx]) / max(1, letter_count(vo)) + .04)
