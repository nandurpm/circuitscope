# CircuitScope Video Studio — workflow (Version 4)

A skill is instructions + code, not a video model, voice model or paid API. Requires FFmpeg/ffprobe (libx264, libass), Python >= 3.10, Pillow (with raqm for Tamil text on covers), numpy. Fonts (Inter, Noto Sans Tamil; both OFL) are installed locally, never bundled.

1. **Intake** — topic, planned visuals, special creative requirements, **user-supplied Tamil narration (MP3/WAV)** and English translation. No narration -> ask for it.
2. **Measure** — `python ../../scripts/cs_design.py plan --narration narration.mp3` shows the timeline and whether it fits 50 s (outro included). Too long -> report; never cut or accelerate.
3. **Theme** — `python ../../scripts/cs_design.py theme --prompt "..."`; light unless the prompt/subject justifies another environment. Write the reason in the storyboard.
4. **Storyboard + review** — `scripts/review.py`.
5. **Subtitle cues** — translation aligned to the actual audio (`cues.json`).
6. **Render** — `scripts/create.py ... --narration ... --cues ...` (visuals, subtitles, music with ducking, outro, 48 kHz AAC).
7. **Cover** — `../../scripts/make_cover.py` (Tamil headline + English title + hero frame + original logo).
8. **Verify + deliver** — `../../scripts/probe_media.py --v4`, frame inspection, `../../scripts/finalize_delivery.py` -> exactly two files.

## Existing footage
`scripts/transcribe.py` (optional faster-whisper) can transcribe SUPPLIED Tamil speech to help align subtitles; ASR is fallible, so verify by ear. Never re-voice or replace speech. Edit with `scripts/edit.py` (`--theme`, `--captions` reviewed SRT used only as a temp input).

## Troubleshooting
- Narration longer than slot: lengthen scenes (create.py rescales to the audio automatically) or shorten the plan; never trim speech.
- Subtitle too long: cues auto-split to <= 2 lines; shorten the translation if cues become too fast.
- Tamil cover glyph errors: install Noto Sans Tamil and Pillow with libraqm; `make_cover.py --verify-only` checks.
- Blender missing: report; use the 2.5D illustration lane only if the user accepts non-photoreal visuals.
