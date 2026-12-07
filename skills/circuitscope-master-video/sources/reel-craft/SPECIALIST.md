---
name: reel-craft
description: Make short-form vertical videos (animated story reels, voiceover montages over footage, lyric edits, captioned reels) at a proven quality bar. Use for any reel, TikTok, Short or explainer, from script to posted file.
---

<!-- CS-V4-OVERRIDE -->
> **CircuitScope Version 4 precedence (applies to this specialist):** 1) the user's current video prompt, 2) engineering accuracy, 3) permanent CircuitScope standards (`design/circuitscope_design.json`, `references/DESIGN_SYSTEM.md`), 4) light-mode default, 5) this document's own defaults. Where this document conflicts, the master rules win: **no forced dark/neon/cyberpunk/low-key look** (light mode by default; other themes only when the prompt or subject needs them), **no narration generation** (TTS/voice cloning/voice selection are not used; narration is the user's external MP3/WAV, never trimmed or sped up), **embedded English subtitles only (no SRT, contact sheet, preview or report deliverables)**, fonts Inter + Noto Sans Tamil, 1080x1920 / 30 fps / <= 50 s including the single original logo outro (do not add your own end card), and exactly two deliverables (MP4 + Tamil/English cover PNG).


# reel-craft

A production playbook for 9:16 short-form video, distilled from a few hundred rendered reels and
line-by-line reviews by a demanding creative director. One of these reels did 410k views as an
Instagram trial reel (99.9% non-followers) and sold the product it pitched.

Every rule here exists because a render broke it and got rejected. The "why" is kept so you can
judge edge cases instead of following rules blindly.

If a `LOCAL.md` sits next to this file, read it first: it maps these steps to your own tools,
voices, libraries and paths.

## The four lanes

| Lane | What it is | Build with | Read |
|---|---|---|---|
| **A. Animated story reel** | A 60-120 s story told by designed animation (2D, comic, paper, UI, isometric...). The winner lane. | Remotion (React) + `kit/` | `references/animated-reels.md` |
| **B. Voiceover montage** | A VO read over cut footage from a bank, with designed word-by-word captions. Daily volume lane. | ffmpeg / any NLE / your own renderer | `references/montage-reels.md` |
| **C. Lyric / music edit** | Footage cut to a song with lyric captions. | same as B | `references/montage-reels.md` (lyric section) |
| **D. Caption pass** | Follow-along captions burned onto any finished reel. | `tools/burn_captions.py` | `references/captions.md` |

Every lane shares: `references/scripting.md`, `references/voiceover.md`, `references/sound.md`,
`references/anti-slop.md`, `references/qa.md`, `references/delivery.md`.

## Pipeline (each gate passes before the next step)

1. **Script.** Words are final before anything is built. Hook, story, payoff, next loop, pitch,
   callback, CTA (`scripting.md`). Hand-QA every hook with the 5 questions. Gate: a stranger would
   think "what the hell?" at line 1, and nothing in line 1 explains itself.
2. **Voice.** Generate or record the read, tag it for delivery, tighten silences, get word timings
   (`voiceover.md`). Gate: listen to it end to end once. Every later timing hangs off `words.json`.
3. **Shot list.** One row per spoken line: the ONE image that acts it out, how it transitions in,
   the bed, the event sounds (`animated-reels.md`). For montages: which clips can carry each line.
   Gate: no line without a picture. If a line has no image, find one; never fill it with text.
4. **Build.** Lane A in Remotion with the kit; lane B with your cutter. Nothing appears before its
   word is spoken. Hold each image long enough to read.
5. **Sound.** Assemble all scenes and intro/outro first, then follow the CircuitScope master skill's
   final-mix BGM gate: narration-only audio may use the bundled track; any SFX anywhere (including
   logo clicks/outro chimes) or existing music means no BGM. Apply its 20% linear gain cap, trim to
   finished duration and fade out. Do not alter the supplied narration; follow the missing-asset
   fallback and the three required gate checks in the master skill.
6. **QA.** Stills on every key word, 6-frame strips across every transition, a contact sheet of
   the whole reel, watch it at speed and at 0.5x, the trope checklist, then an independent
   reviewer who did not build it scores CRAFT and WATCH (`qa.md`). Posting bar: craft 8/10.
7. **Captions.** Story reels ship with quiet follow-along captions (`captions.md`).
8. **Deliver.** Master to -14 LUFS / -1 dBTP, H.264 1080x1920, strip metadata, one reel = one post
   on one account (`delivery.md`).

## The rules that matter most (the short list)

- **Tell it with pictures, not text.** Every line is acted out by one image. On-screen words only
  for numbers, names on objects and 2-4 key words in the whole reel.
- **Nothing appears before it is spoken.** Land every word, number, card and reveal on the onset of
  its word. Pre-showing the payoff kills it.
- **Fluid, never jarring.** Scenes flow by camera move, match cut, morph or push-through. Speed-ramp
  the travel (fast middle, eased ends, blur only mid-move), then hold dead still while the voice
  lands. At most one hard shock cut per reel.
- **Clean over busy.** Text lands once and holds still. Numbers count in place. No wobble, no idle
  drift, no overshoot springs on type. One camera shake at most, on a real hit.
- **Real things, never placeholders.** Real logos, real faces, real photos, real UI content. No grey
  circles, letter avatars, grey bars, empty cards.
- **Sound at a 7-8, not a 10.** About 40-60 event sounds in a 90 s reel. Money = coins or a soft
  chime, never a cash-register ka-ching. Silence before reveals.
- **Captions build word by word,** hard 1-frame cut per word on its sound. Never whole cards at once.
- **The craft score is a gate, not a predictor.** Reach comes from the hook, the first frame and the
  loop structure. Score WATCH separately (`qa.md`).
- **Contact-sheet everything.** Metrics alone never ship a reel.

## Quick reference

| Need | File |
|---|---|
| Hooks, story shape, the winning reel's anatomy | `references/scripting.md`, `references/winning-reel.md` |
| TTS, delivery tags, silence tightening, word timings | `references/voiceover.md` |
| Animation styles, motion rules, transitions, layout | `references/animated-reels.md` |
| Footage montages, caption looks, music and beat drops, lyric edits | `references/montage-reels.md` |
| Caption mechanics and the follow-along style | `references/captions.md` |
| SFX library, levels, recipes, beds, drops, phone speakers | `references/sound.md` |
| Everything that reads as AI-made | `references/anti-slop.md` |
| QA method, reviewer brief, WATCH score | `references/qa.md` |
| Mastering, exports, metadata, posting rules | `references/delivery.md` |
| Remotion starter kit (clock, ramps, accent, counter, film, sfx) | `kit/README.md` |
| Scripts: tighten VO, captions, master, QA, sheets, SFX library | `tools/README.md` |

## How to work with a reviewer's feedback

- Fix exactly what was asked. "Make the number appear sooner" means sync it to the spoken word,
  not put it on screen from frame 0.
- When someone praises one thing in a reference ("I like the captions and timing"), they usually
  mean one dimension. Change only that dimension.
- When they question a feature nobody uses, remove it rather than adding rules to force its use.
- Log every correction as a rule with its date and the quote, in the matching reference file, the
  same day. This playbook is that log.
