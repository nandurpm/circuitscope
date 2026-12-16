---
name: circuitscope-video-studio
description: Execute CircuitScope motion-graphics reels from a JSON storyboard plus the user's externally supplied Tamil narration (MP3/WAV): light-mode default visuals, embedded English subtitles, original music bed, original logo outro, verified 1080x1920 MP4. Also optional Blender motor, review/QA and edit helpers. Never generates narration.
---

<!-- CS-V4-OVERRIDE -->
> **CircuitScope Version 4 precedence (applies to this specialist):** 1) the user's current video prompt, 2) engineering accuracy, 3) permanent CircuitScope standards (`design/circuitscope_design.json`, `references/DESIGN_SYSTEM.md`), 4) light-mode default, 5) this document's own defaults. Where this document conflicts, the master rules win: **no forced dark/neon/cyberpunk/low-key look** (light mode by default; other themes only when the prompt or subject needs them), **no narration generation** (TTS/voice cloning/voice selection are not used; narration is the user's external MP3/WAV, never trimmed or sped up), **embedded English subtitles only (no SRT, contact sheet, preview or report deliverables)**, fonts Inter + Noto Sans Tamil, 1080x1920 / 30 fps / adaptive duration including the single original logo outro (do not add your own end card), and exactly two deliverables (MP4 + Tamil/English cover PNG).

# CircuitScope Video Studio — storyboard-to-video executor (Version 4)

Part of the CircuitScope Master Video skill. Precedence: user video prompt > engineering accuracy > permanent CircuitScope standards (`../../design/circuitscope_design.json`, `../../references/DESIGN_SYSTEM.md`) > light-mode default > this tool's defaults.

## What changed in V4 (read first)
- **Narration is external.** The user supplies the Tamil MP3/WAV. This tool never generates/synthesises/clones voices (`scripts/voice.py` is disabled; Edge-TTS/ElevenLabs removed). The supplied audio is the master timeline: it is measured first, scenes are retimed to it, and it is never trimmed, sped up or filtered (only decoded/resampled to 48 kHz and level-ducked music/SFX around it). Duration follows the original recording plus padding and outro; report only an explicitly requested maximum conflict.
- **Light mode by default** (`#FFFFFF/#F8FAFC/#E2E8F0`, text `#0F172A`, accents `#2563EB`/`#059669`). `--theme dark_cinematic` (or any theme in the design file) only when the prompt asks or the subject needs it.
- **Burned-in English subtitles** from the user's English translation (`--cues cues.json`, aligned to the real audio); Inter Medium, max 2 lines, fixed bottom band y=1720–1840. No SRT is delivered.
- **Logo**: appended once by `../circuitscope-outro/outro.py` inside `create.py` (no separate in-render logo). 30 fps, H.264 yuv420p, AAC 48 kHz, adaptive duration.
- Visuals here are **procedural 2.5D illustrations** (clearly illustrative). For photoreal footage use the Blender/cinematic lanes and pass the result as scene `video`/`image`.

## Workflow
1. Receive topic + planned visuals + **narration file** + English translation. If narration is missing, ask for it (do not produce a final narrated video without it).
2. Write the storyboard JSON (`examples/motor_30s.json` shape): per scene `duration`, `title`, `visual` (`motor|pcb|iot|automation|energy|custom` or a `video`/`image` path), `narration_ta` (reference transcript), `caption_en` (reference translation). Optional `"theme"`.
3. `python scripts/review.py plan.json` — engineering red flags, timing, caption length.
4. Align the English subtitles to the real audio (transcribe with `scripts/transcribe.py` if useful, then fix by ear) and write `cues.json`: `[{"start":0.6,"end":3.9,"text":"..."}]` on the FINAL timeline (narration starts at 0.4 s).
5. `python scripts/create.py plan.json --narration narration.mp3 --cues cues.json --script translation.txt --work-dir work/ --output final.mp4` (add `--theme ...` only when justified).
6. Verify: `python ../../scripts/probe_media.py final.mp4 --v4`; inspect frames; then `../../scripts/make_cover.py` and `../../scripts/finalize_delivery.py` with --qa containing actual review evidence.

## Files
- `scripts/create.py` build; `graphics.py` themed procedural graphics; `music.py` original bed; `review.py` QA; `edit.py` edit existing footage (themed pad + v4 subtitle style); `check.py` smoke test; `transcribe.py`/`audit_voice.py` optional ASR checks of SUPPLIED audio; `blender_motor.py --theme light|dark_cinematic` optional true-3D motor; `voice.py` disabled.

## Honesty
No API credentials, voices, GPUs or Blender are provided by the skill. State what could not be rendered. Never call a script, storyboard or silent preview a delivered video.


## CMS gate for direct use

Before proposing a new topic or starting a new/re-rendered Reel, identify the destination account and narration language. Read the current authenticated [CircuitScope Content Topic Register](https://docs.google.com/spreadsheets/d/1cznA0HcM_T5KrgXXK5zEuHOlsCKgGrGzTg29CjBMxX8/edit); use the corrected workbook ID, not cached chat or an offline export. Follow the [shared CMS contract](https://github.com/nandurpm/circuitscope/blob/main/skills/CONTENT_CMS.md) when available. Search the Topic Register, Personal Reels, Publishing Log, Production Tracker, Idea Bank, Duplicate Review and Upcoming Calendar for title variants (Tamil/Malayalam/English), keywords, primary concept, learning objective/story angle and relevant visual approaches. Search both accounts; account/language differences alone do not prove originality. Compare matches, including planned, in-progress, scheduled and published items. Review private personal history only through authorized access; do not copy it into the shared workbook. Reuse an existing Content ID for an approved production or revision, or record an intentional remake/adaptation with its related ID and distinct angle. For a genuinely new item, reserve or confirm the appropriate CS/PER record before expensive rendering; re-read after writes to avoid parallel duplication.

Record checked timestamp (IST), searched tabs, matched IDs, disposition, account, skill/version and related record in local project evidence and the appropriate public-safe CMS row. If the connector or authorized local Google Sheets API is unavailable, or necessary history is inaccessible, report the coverage gap; no unchecked new-topic approval or final branded delivery. A requested clearly labelled provisional plan/silent preview is allowed. Never claim a duplicate check or successful write without readback. Before publishing, separately verify actual platform planner/destination and reuse the existing placement; do not create another post. After production, update the existing Production Tracker record with verified assets/stage and skill; only record Scheduled/Published in Publishing Log from actual platform evidence. Do not change existing posts, schedules, permissions, or private analytics.

