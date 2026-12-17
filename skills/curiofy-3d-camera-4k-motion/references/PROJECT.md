# Project manifest and commands

Install Node.js, Python 3.10+, FFmpeg/ffprobe, requirements.txt and a Chromium browser. On Windows use CHROME_BIN and PYTHON as needed. Run from a project outside the skill directory; do not overwrite source assets.

Example project.json:
```json
{
  "language": "ta", "account": "circuitscope", "cms_evidence": "cms-check.json", "topic": "Example topic",
  "narration": "narration.wav", "html": "scene.html",
  "visual_end": 50.0, "theme": "auto",
  "english_cues": "cues.json", "english_translation": "translation.txt",
  "headline_ta": "மின்சாரம்", "title_en": "Electricity",
  "cover_hero": "hero.png", "master_root": "../circuitscope-master-video",
  "font_family": "Noto Sans Tamil",
  "assets": [{"path":"font.ttf","source":"Noto Sans Tamil","license":"OFL"}, {"path":"hero.png","source":"self-created","license":"owned"}],
  "sfx": [], "workers": 0
}
```
Managed final exports use `account` (`circuitscope` or `personal`) and `cms_evidence` (a local JSON attestation). Supply `workbook_id`, `content_id`, `account`, `topic`, `language` (`ta`, `ml`, `en`), `checked_at` (ISO 8601 in IST), `tabs_read`, `coverage_gaps`, `reviewer`, and `disposition` (`EXISTING`, `ADAPTATION`, or `NEW`). Create this record from the authenticated lookup and verified CMS readback before rendering. The CLI checks the attestation against the project and does not contact Sheets itself. Keep private evidence out of the repository.

Personal Malayalam uses the bundled approved 3-second NKM V2 outro through the sibling Cinematic Film helper (or set `cinematic_root`). Use `plan --account personal --language ml` for its timing. Only `social-1080.mp4` is the branded final for this profile.

All paths relative to project.json or absolute. Set visual_end to the actual planned body length (at least the duration reported by plan). The scene must remain meaningful until that timestamp. For Tamil use the existing Master Video make_subtitles.py cue JSON format (inspect its script); cues are on the final body timeline including 0.4 s lead-in, and translation is mandatory. The production wrapper validates and burns them via that script. Cover hero and both titles mandatory for Tamil. For other languages supply cover_hero or use an inspected representative frame. Optional bgm must be listed in assets with license; optional sfx entries have path, start, volume, duration, and asset provenance. Volume is amplitude; cap effects at 0.20, background at 0.20. No automatic looping or external downloads.
Each HTML asset (including CSS/JS/font/video files) must be declared in assets for cache invalidation and license traceability. The local HTML is trusted project code; no remote requests. Implement window.seek(t) as a deterministic function or async function; use time-based CSS animation seeking. For HTML video tags declare data-start and optionally data-source-start; they are paused and explicitly sought before screenshots. Use decoded local files and validate the result.
workers=0 selects one or two workers based on memory/CPU; override 1 or 2. Frame cache fingerprints HTML and asset bytes, scale and frame count. Resume interrupted captures; remove cache when no longer needed. PNG master, JPEG preview; default 30 fps. Preview is silent, 540x960 and uses `visual_end` as its duration. It can run without narration, account or CMS evidence. Final render requires narration. Outputs under project/output; use a new project or explicitly remove stale final outputs before re-running.

The `doctor` command launches Chromium. If an automatically detected system installation fails, the renderer tries Playwright-managed Chromium. For a portable installation pass the working executable via `CHROME_BIN` (use PowerShell `$env:CHROME_BIN = 'C:\path\to\chrome.exe'` on Windows). An explicit override surfaces its launch error if unusable.

For Malayalam or English, provide both `english_cues` and `english_translation` to burn English subtitles with the Master Video subtitle helper. The same validated bottom band applies to both export sizes. End cues by the narration endpoint and keep the branding outro caption-free.

## Export requirements

Supply an IST timestamp no older than 24 hours and an account ID such as CS-0001 or PER-0001 (four digits, 0001–9999). This self-reported attestation cannot prove a Sheets lookup.

For Tamil, include `@font-face { font-family: "Noto Sans Tamil"; src: url("font.ttf"); }` in fontsCss. Declare the file in assets. Each face needs a single local URL. Set font_family to match the CSS. Use relative URLs and declare every dependency.

Pass upright labels and the fixed subtitle bar in overlayHtml. Place a zero-size positioned marker with id="point" inside stationsHtml and an absolute label with id="label" in overlayHtml. Call `pinCallout('label','point',0,-48)` in seekBodyJs after object transforms. Keep subtitles unpinned.

Use the matching Master Video subtitle helper with --lossless-intermediate. Final capture removes its own frame cache after encoding. Preview frames remain resumable. Personal Malayalam exports retain social-1080.outro.json.

## Profiles and storage

Managed is the default. Keep it for both owner accounts. Unrelated unbranded English or Malayalam users can set `"profile": "generic"` and omit account and cms_evidence. The same quality gates apply. Tamil always uses the managed branding workflow. For Malayalam declare a local Noto Sans Malayalam face and its file in assets, including previews.

The renderer samples up to five evenly spaced frames, budgets for compressed frames and intermediate videos and credits existing cached data. Unusually complex shots can exceed the estimate. Successful verification and output moves remove .work/curiofy-render and the empty parent. Failed runs retain resumable data. Older unrelated work files are left intact.

requested_theme records selection only. Fixed CSS colors remain unchanged unless the scene consumes the palette.
