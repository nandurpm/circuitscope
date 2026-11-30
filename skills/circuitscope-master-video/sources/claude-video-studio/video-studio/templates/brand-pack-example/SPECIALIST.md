---
name: larkspur-reels
description: FICTIONAL EXAMPLE brand pack (Larkspur Tea Co. is made up). Shows what a filled-in pack looks like. Copy this folder to ~/.claude/skills/<yourbrand>-reels/, rename, and replace every value with your brand's real ones. Load together with /video-studio whenever a video is made for the brand.
---

<!-- CS-V4-OVERRIDE -->
> **CircuitScope Version 4 precedence (applies to this specialist):** 1) the user's current video prompt, 2) engineering accuracy, 3) permanent CircuitScope standards (`design/circuitscope_design.json`, `references/DESIGN_SYSTEM.md`), 4) light-mode default, 5) this document's own defaults. Where this document conflicts, the master rules win: **no forced dark/neon/cyberpunk/low-key look** (light mode by default; other themes only when the prompt or subject needs them), **no narration generation** (TTS/voice cloning/voice selection are not used; narration is the user's external MP3/WAV, never trimmed or sped up), **embedded English subtitles only (no SRT, contact sheet, preview or report deliverables)**, fonts Inter + Noto Sans Tamil, 1080x1920 / 30 fps / <= 50 s including the single original logo outro (do not add your own end card), and exactly two deliverables (MP4 + Tamil/English cover PNG).


# Larkspur Tea Co. reels (EXAMPLE brand pack, fictional)

Load `/video-studio` first: pipeline, toolchain, retention playbook, QC gate and the self-improvement rule live
there. This pack holds only what is specific to the brand.

| File | |
|---|---|
| `brand.md` | Who the brand is, audience, tone, languages, logos, voices, the presenter |
| `MOTION.md` | Colours, fonts, type scale, motion personality, allowed and banned looks, captions, sound |
| `topics.md` | Topic bank with scores, pillars, the brand calendar, series ideas |
| `hooks.md` | Hook shapes that fit, re-ranked by results |
| `compliance.md` | Claims rules and the disclaimer slot |
| `performance.md` | Posted videos and their real numbers |

Studio folder: `~/video-projects/larkspur-reels/` (one sub-folder per video).

## Hard rules for this brand
- No health claims about tea (no "detox", "cures", "boosts immunity"); see compliance.md.
- Look: warm, light, botanical, full frames. Never dark-minimal.
- No em dashes on screen. English only.
- The presenter "Mira" is an invented mascot (no real person), drawn on the pose-library route.
