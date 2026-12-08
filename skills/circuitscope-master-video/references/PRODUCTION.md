# Unified CircuitScope production (V4) — intake to verified delivery

## 1. Preparation
Create a project folder outside the skill (`python scripts/new_project.py <dir> --topic "..."`). Preserve inputs (record sha256 of narration, images, footage). Run `python scripts/doctor.py`. Ask before downloads, paid/remote services or sending user media anywhere.

## 2. Narration first
Run `python scripts/cs_design.py plan --narration narration.mp3` before storyboarding or rendering. The standard reel follows the measured narration, with 0.4 s lead, 0.6 s tail and 1.2 s net outro (65 s → 67.2 s). There is no default duration cap. Pass `--max-duration` only when the user specifies a maximum.

- **Fits:** preserve the original recording, align scenes and subtitles to it, run the narration edge check and independently verify Tamil when possible.
- **Explicit cap conflict:** report the measured narration, projected total and requested limit before rendering. Never trim, fade, accelerate, synthesise or remove silence from the recording or omit padding/outro.
- **Missing:** Request the user's narration. A silent preview is allowed only if clearly labelled and is not a final narrated reel.

## 3. Theme and plan
`python scripts/cs_design.py theme --prompt "<topic + requests>"`; log theme + reason. Build `timeline/storyboard.json`: scenes mapped to the story pattern (hook, reveal, construction/alternative, principle, applications, takeaway, outro) scaled to the real audio, with fact sources, visuals, labels, SFX cues and producer. Engineering facts verified (no invented measurements/efficiencies; no perpetual motion; safety interlocks not misrepresented; correct polarity, direction, symbols).

## 4. Build
Selected lane only (see ROUTER). Draft low-res first, inspect stills, then final. Normalise clips to 1080x1920, 30 fps, SAR 1. Real-component colours stay natural. Commands (run after setup):
```sh
python sources/circuitscope-video-studio/scripts/create.py plan.json --narration narration.mp3 --cues cues.json --script translation.txt --work-dir work/ --output final.mp4
# 3D lane (extract bundle first): python engine/make_short.py projects/<slug> --audio narration.mp3 --times times.json --theme light
```

## 5. Subtitles, audio, outro
Cues from the user's translation aligned to the real audio (`make_subtitles.py`). One BGM track -22 dB under voice with ducking and subtle relevant SFX (`sfx_mix.py`); true peak <= -1 dBTP. Outro once via `outro.py` (create.py does it). Cover via `make_cover.py` with a hero frame.

## 6. Internal verification (do not deliver the evidence)
`python scripts/probe_media.py final.mp4 --v4` plus inspect: first frames, transitions, theme, labels, subtitle sync/safe area/obstruction, cropped text, blank frames, Tamil spelling on the cover, logo, audio clarity, music balance, SFX relevance. Re-render defects. Record limits honestly.

## 7. Deliver
`python scripts/finalize_delivery.py --video final.mp4 --cover cover.png --topic "<Topic>" --qa qa.json --out delivery/` -> only `CircuitScope_<Topic>.mp4` and `CircuitScope_<Topic>_Cover.png`.

**Every-word rule (V4.2):** subtitles carry every spoken word (check with `make_subtitles.py --script`), cues start 0.12 s early with no fade-in, and `cs_design.py verify narration.mp3 main.mp4` must pass (no sentence start cut or ducked) before delivery. Only explicit expression tags are removed from text; bare words are never deleted.
