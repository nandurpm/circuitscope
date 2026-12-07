# Unified CircuitScope production (V4) — intake to verified delivery

## 1. Preparation
Create a project folder outside the skill (`python scripts/new_project.py <dir> --topic "..."`). Preserve inputs (record sha256 of narration, images, footage). Run `python scripts/doctor.py`. Ask before downloads, paid/remote services or sending user media anywhere.

## 2. Narration first
Run `python scripts/cs_design.py plan --narration narration.mp3` before storyboarding or rendering. The standard reel has a 50 s total cap, including the original outro. With the default 0.4 s lead-in, 0.6 s tail and 1.2 s net outro, the raw narration budget is 47.8 s. Use the same lead-in and tail settings when planning and assembling, and check the projected total against any stricter cap requested for the job.

- **Fits:** Keep the recording as the master timeline. Align the scenes and subtitles to it. Run `python scripts/cs_design.py narration FILE` to check for an already clipped start or end; ask for a new export if confirmed. Strip explicit expression tags such as `[curious]` or `(amazed)` from on-screen text only.
- **Over budget:** Stop before rendering if the planner returns `fits: false` (exit code 3), or if the projected total exceeds a stricter requested cap. Report the measured narration duration, projected finished duration and allowed narration length. Ask the user to supply a shorter take, or to approve planning a separate longer-format deliverable. The standard reel renderer cannot export that longer format; do not claim it can until a suitable workflow has been confirmed. If neither option is approved, leave production paused. Never trim, fade, accelerate, synthesise or remove silence from the recording, or silently drop the padding or outro to squeeze it in.
- **Missing:** Request the user's narration. A silent preview is allowed only if clearly labelled and is not a final narrated reel.

## 3. Theme and plan
`python scripts/cs_design.py theme --prompt "<topic + requests>"`; log theme + reason. Build `timeline/storyboard.json`: scenes mapped to the story pattern (hook, reveal, construction/alternative, principle, applications, takeaway, outro) scaled to the real audio, with fact sources, visuals, labels, SFX cues and producer. Engineering facts verified (no invented measurements/efficiencies; no perpetual motion; safety interlocks not misrepresented; correct polarity, direction, symbols).

## 4. Build
Selected lane only (see ROUTER). Draft low-res first, inspect stills, then final. Normalise clips to 1080x1920, 30 fps, SAR 1. Real-component colours stay natural. Commands (run after setup):
```sh
python sources/circuitscope-video-studio/scripts/create.py plan.json --narration narration.mp3 --cues cues.json --output final.mp4
# 3D lane (extract bundle first): python engine/make_short.py projects/<slug> --audio narration.mp3 --times times.json --theme light
```

## 5. Subtitles, audio, outro
Cues from the user's translation aligned to the real audio (`make_subtitles.py`). Music -22 dB under voice with ducking; subtle relevant SFX (`sfx_mix.py`); true peak <= -1 dBTP. Outro once via `outro.py` (create.py does it). Cover via `make_cover.py` with a hero frame.

## 6. Internal verification (do not deliver the evidence)
`python scripts/probe_media.py final.mp4 --v4` plus inspect: first frames, transitions, theme, labels, subtitle sync/safe area/obstruction, cropped text, blank frames, Tamil spelling on the cover, logo, audio clarity, music balance, SFX relevance. Re-render defects. Record limits honestly.

## 7. Deliver
`python scripts/finalize_delivery.py --video final.mp4 --cover cover.png --topic "<Topic>" --out delivery/` -> only `CircuitScope_<Topic>.mp4` and `CircuitScope_<Topic>_Cover.png`.

**Every-word rule (V4.2):** subtitles carry every spoken word (check with `make_subtitles.py --script`), cues start 0.12 s early with no fade-in, and `cs_design.py verify narration.mp3 main.mp4` must pass (no sentence start cut or ducked) before delivery. Only explicit expression tags are removed from text; bare words are never deleted.
