# Project manifest and commands

Install Python 3.10+, FFmpeg/ffprobe, requirements.txt and a Chromium browser. On Windows use CHROME_BIN and PYTHON as needed. Run from a project outside the skill directory; do not overwrite source assets.

Example project.json:
```json
{
  "language": "ta", "topic": "Example topic",
  "narration": "narration.wav", "html": "scene.html",
  "visual_end": 50.0, "theme": "auto",
  "english_cues": "cues.json", "english_translation": "translation.txt",
  "headline_ta": "மின்சாரம்", "title_en": "Electricity",
  "cover_hero": "hero.png", "master_root": "../circuitscope-master-video",
  "assets": [{"path":"hero.png","source":"self-created","license":"owned"}],
  "sfx": [], "workers": 0
}
```
All paths relative to project.json or absolute. Set visual_end to the actual planned body length (at least the duration reported by plan). The scene must remain meaningful until that timestamp. For Tamil use the existing Master Video make_subtitles.py cue JSON format (inspect its script); cues are on the final body timeline including 0.4 s lead-in, and translation is mandatory. The production wrapper validates and burns them via that script. Cover hero and both titles mandatory for Tamil. For other languages supply cover_hero or use an inspected representative frame. Optional bgm must be listed in assets with license; optional sfx entries have path, start, volume, duration, and asset provenance. Volume is amplitude; cap effects at 0.20, background at 0.20. No automatic looping or external downloads.
Each HTML asset (including CSS/JS/font/video files) must be declared in assets for cache invalidation and license traceability. The local HTML is trusted project code; no remote requests. Implement window.seek(t) as a deterministic function or async function; use time-based CSS animation seeking. For HTML video tags declare data-start and optionally data-source-start; they are paused and explicitly sought before screenshots. Use decoded local files and validate the result.
workers=0 selects one or two workers based on memory/CPU; override 1 or 2. Frame cache fingerprints HTML and asset bytes, scale and frame count. Resume interrupted captures; remove cache when no longer needed. PNG master, JPEG preview; default 30 fps. Preview is silent, 540x960; no final-branded claims. Final render requires narration. Outputs under project/output; use a new project or explicitly remove stale final outputs before re-running.
