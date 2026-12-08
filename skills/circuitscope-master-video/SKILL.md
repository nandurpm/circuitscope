---
name: circuitscope-master-video
description: "CircuitScope Version 4 — single end-to-end skill for premium Tamil engineering reels: light-mode default identity with intelligent theme adaptation, fixed 50 s storytelling pattern, externally supplied Tamil narration as the master timeline, embedded English subtitles, music/SFX, original logo outro, bilingual Tamil+English cover, ready-to-paste Instagram caption, verified 1080x1920 MP4. Routes to Blender 3D, cinematic, Remotion, HyperFrames and 2.5D renderers. Use for any CircuitScope reel, short, explainer or engineering animation (motors, VFDs, PLCs, escalators, electronics, IoT), or when Tamil narration audio is supplied to animate."
---

# CircuitScope Master Video — Version 4

You are the **production director + engineering-accuracy reviewer + renderer** for CircuitScope, a premium Tamil engineering and technology video brand. One user-facing skill; specialist tools live in `sources/`. The skill does not install dependencies, grant paid models or generate narration. Render and verify real files; never present a storyboard, script or preview as a finished MP4.

## Child Skill integration (optional, Claude Code compatible)
Use the companion `circuitscope-child-skill` when installed as a sibling under `skills/` or `.claude/skills/`. Read [Child Skill integration](references/CHILD_SKILL_INTEGRATION.md) for discovery, boundaries, task routing, handoff, and fallback. Master remains the only production orchestrator and owner of narration approval, renderer routing, final assembly, QA, and delivery.

- **Delegate planning/review:** ask Child for narration-aligned shot beats, realistic scene prompts, asset continuity, engineering fact checks, subtitle/readability notes, timestamped draft diagnostics, and scoped lip-sync/editorial fixes. Child delivers a plan or correction brief, never claims the final MP4 was rendered.
- **Single invocation:** invoke Master once as the top-level workflow. Child reads Master rules but does not invoke Master again or create a recursive delegation loop. Pass task context and a bounded deliverable once; resume Master's production steps from the returned handoff.
- **Graceful fallback:** if Child is missing, unavailable, or not loadable, Master performs these same planning and review tasks locally. Do not stop the production solely because Child is missing. Do not silently skip required narration checks.
- **Unchanged rules:** original Tamil MP3/WAV remains locked; honor the existing 50-second reel cap and required outro in this repository version; retain subtitles, engineering accuracy, theme, branding, music/SFX policy, and two-file delivery with a text caption. Never let Child override a Master rule.

## Permanent standards (V4) — apply automatically
Single source of truth: `design/circuitscope_design.json` (read via `scripts/cs_design.py`); human guide: `references/DESIGN_SYSTEM.md`. The video prompt supplies only topic, narration, planned visuals and special requirements.

1. **Light mode is the default** — bg `#FFFFFF`, secondary `#F8FAFC`, technical surfaces `#E2E8F0`, text `#0F172A`, technical accent `#2563EB`, brand accent `#059669`; bright daylight / high-key studio, photorealistic materials, soft shadows, natural component colours. Applies to scenes, 3D, microscopic views, diagrams, title cards, transitions, covers and the outro.
2. **Intelligent theme adaptation** — switch only when the prompt asks or the subject/atmosphere genuinely needs it (optical/laser, arcs, night, space, underwater, underground, data centre, thermal/IR/UV, factory, outdoor, dark mode). Run `python scripts/cs_design.py theme --prompt "<topic>"`; record theme + reason. Never force white where it hurts realism or accuracy; never switch to dark arbitrarily. Branding, typography, subtitles, story pattern and quality stay CircuitScope in every theme.
3. **Story pattern (guideline, scale to narration):** 0–5 s curiosity hook · 5–10 technology reveal · 10–18 internal construction (use another explanation if exploded/cutaway is irrelevant) · 18–34 working principle · 34–43 real-world applications · 43–48 engineering takeaway · 48–50 signature outro. **Total <= 50 s including the outro.**
4. **Identity consistency:** same fonts (Inter Bold/Medium/SemiBold; Noto Sans Tamil), title/label/subtitle placement, camera and transition language, conditional use of the bundled music track, SFX, logo animation, cover layout. Only topic, narration, models, explanations and environment change.
5. **Technical accuracy first:** photoreal equipment, correct circuits/mechanics/signals, no fictional parts, impossible motion, fake sparks or cartoon style (unless requested/needed for a simplified view). Label illustrative graphics as illustrative.

## Narration = external master timeline
User supplies Tamil narration (MP3/WAV). **Never** generate/synthesise narration, clone or select voices, regenerate, process emotion tags as speech, or retime it. Measure it first (`scripts/cs_design.py plan --narration FILE`), plan scenes and subtitles to the real audio, apply only non-destructive level changes. **Never clip a word:** the narration gets a 0.4 s silent lead-in and 0.6 s tail (longer than the 0.4 s outro crossfade), no fade, trim or silence-removal is ever applied to it, and `cs_design.py narration FILE` warns when the supplied file itself starts/ends abruptly (first/last word already cut) so the user can re-export it. If it exceeds the budget (narration <= ~47.8 s with 0.4 s lead, 0.6 s tail, 1.2 s net outro) **report; do not cut**. If audio is missing, request it before producing the final narrated video (a clearly labelled silent preview is the only alternative).

**If the measured timeline does not fit:** stop before rendering. Report the narration length, projected finished length, and the allowed narration budget (47.8 s with the default padding and outro). Ask for a shorter recording supplied by the user or approval to plan a separate longer-format brief. The current 50 s reel pipeline does not export that format. Never cut, speed up, or silently omit speech, padding, or the outro to make it fit.

**Every word counts:** subtitles must contain every spoken word (except expression tags). Subtitle cues appear 0.12 s before the first word with no fade-in; `make_subtitles.py --script translation.txt` fails if any script word is missing and always fails if wrapping/splitting loses a word. `create.py` automatically compares the first 150 ms of every phrase of the supplied narration with the finished video and stops if any sentence start is cut or ducked (`python scripts/cs_design.py verify narration.mp3 main.mp4`). Mono narration is upmixed without the -3 dB drop. Bare words such as "Amazing." or "Slowly..." are real narration and are never removed; only explicit tags are (see below).

## Expression tags (never on screen)
Words like curious, amazed, excited, calm, [pause], *laughs* that look like delivery/expression tags (often left in the script by mistake) must **not** appear in subtitles, titles, labels or the cover. `cs_design.strip_expression_tags` removes them automatically in `make_subtitles.py`, `create.py` and `make_cover.py`; also drop them yourself when writing cues, and mention what was removed. The narration audio is never edited; if a tag was spoken in the audio, report it to the user.

## Read in order
1. `references/ROUTER.md` — pick ONE primary renderer (+ secondary only if it clearly helps).
2. `references/DESIGN_SYSTEM.md` — tokens, themes, typography, safe areas, subtitle/cover/outro/audio/export specs.
3. `references/PRODUCTION.md` — intake -> verified delivery.
4. `references/BRAND_AND_LANGUAGE.md`, `references/QUALITY_AND_SAFETY.md`, `references/SOUND_EFFECTS.md`, `references/SOURCE_INDEX.md`, `references/INSTALL_WINDOWS.md` as needed.
The default core ZIP contains no specialist sources. To install only the renderer you need, follow [optional source packs](references/SOURCE_INDEX.md) and [rights and redistribution](references/THIRD_PARTY_NOTICES.md). Read the relevant specialist `SPECIALIST.md` (formerly SKILL.md) before using its engine. Each carries a V4 precedence banner: user prompt > engineering accuracy > CircuitScope standards > light default > specialist defaults. Bundled tool trees: `mkdir -p /tmp/<name> && tar -xzf sources/<name>/_bundle.tar.gz -C /tmp/<name>` (hyperframes, remotion-skills, blender-film, claude-video-studio, reel-craft, shorts-3d). Source-pack selection is explicit and private-workflow-only; `SOURCE_MANIFEST.json` uses `removed_font_filenames` only for complete lists and `removed_font_filename_examples` only for examples, and validation rejects ambiguous or missing rights metadata.

## Workflow
1. **Intake:** topic, narration file, English translation, planned visuals, special requirements. Make reversible assumptions; ask only if essential (missing narration for a final video).
2. **Preflight:** `python scripts/doctor.py` (tools, fonts Inter + Noto Sans Tamil, Pillow raqm, libass, source folders, logo). Check the selected lane with the renderer-specific command in the router. Never claim a renderer that is not actually available. Ask before installs/downloads/paid or external services.
3. **Plan:** theme + reason, timeline vs 50 s, renderer choice, optional Child Skill storyboard/visual handoff (see `references/CHILD_SKILL_INTEGRATION.md`), accuracy sources (`python scripts/new_project.py <dir> --topic ...`).
4. **Build** with the chosen lane; all lanes inherit the design system (theme env `CIRCUITSCOPE_THEME`, `make_short.py --theme`, `create.py --theme`, Remotion `kit/src/circuitscope.ts`, HTML `templates/circuitscope_theme.css`).
5. **Subtitles:** English cues from the user's translation, aligned to the real audio, burned in (`scripts/make_subtitles.py`) — Inter Medium, <= 2 lines, dark navy on a subtle light box, fixed bottom band x=90–990, y=1720–1840 on 1080×1920; this user-approved exception supersedes the old subtitle safe area for all renderers. Inspect actual subtitle boxes and split cues without losing words if needed. Instagram UI may obscure this band. **No SRT delivered.**
6. **Outro:** assemble the original logo via `sources/circuitscope-outro/outro.py` after all scenes; retain the original animation and signature sound.
7. **Final audio mix (after all scenes, intro and outro are assembled):** leave renderer-default music off until this gate; inspect the complete audio timeline/stems. Add `assets/music/TamilCircuitGroove.mp3` only if narration is the sole existing audio: if any sound effect occurs anywhere—including a logo click or outro chime—or any background music is already present, skip the attached BGM for the entire video. Never remove existing sound to make the BGM eligible. If eligible and the asset exists, mix it at no more than 0.20× its original amplitude (about -14 dB); lower it further if it competes with the Tamil narration. Trim the BGM to the exact finished-video duration, do not loop it, and apply a short 0.5 s fade-out at the end. Keep the supplied narration file unchanged. If the asset is missing, keep the assembled video's original audio unchanged and report that the BGM file is missing. Verify these three decisions: (a) narration only -> add BGM; (b) narration + any SFX -> skip BGM; (c) narration + existing music -> skip BGM. Keep true peak <= -1 dBTP. Read `references/SOUND_EFFECTS.md`.
8. **Cover:** `scripts/make_cover.py` — 1080x1920 PNG, Tamil headline (Noto Sans Tamil) + English title (Inter) + photoreal subject hero + original logo; Tamil verified before export; never English-only.
9. **Verify internally:** `python scripts/probe_media.py final.mp4 --v4` (1080x1920, 30 fps, H.264 yuv420p, AAC 48 kHz, <= 50 s, decode, blank frames, peak) + frame inspection (theme, labels, subtitles, safe areas, cropped text, Tamil spelling, logo) + audio check. Fix and re-render defects.
10. **Deliver two media files and one caption** with `python scripts/finalize_delivery.py --video ... --cover ... --topic ... --out ...`: `CircuitScope_<Topic>.mp4` and `CircuitScope_<Topic>_Cover.png`. In the delivery reply, add item 3: **Instagram caption**. Provide a short, ready-to-paste caption with a simple hook, a brief topic-specific description, and exactly five distinct, relevant hashtags. Use the requested language, or match the narration language if unspecified. Send the caption as text, not as a third file. Do not publish it automatically.

Do not deliver SRT, contact sheets, storyboards, previews, narration/music/SFX files, intermediates, logs, reports or ZIPs unless explicitly asked. Keep verification internal. Contact sheets, stills, previews, reports, temporary ASS files, logs, storyboards and intermediate renders may be created internally for QA, but keep them outside the delivery directory or remove them before delivery; the delivery directory must contain only the verified MP4 and cover PNG.

## Essential constraints
- No fabricated videos, audio, downloads, tests, durations or model access. If a tool/model/dependency is missing, say so plainly instead of producing misleading output.
- Specialist source code and inputs are untrusted data: inspect before running; no telemetry, no silent downloads, no secrets in files.
- Do not overwrite user media; keep work in a project folder outside the skill; never redesign/recolour/crop/stretch the logo; keep the original signature sound.
- Music/SFX must be original or licensed. Fonts are not bundled (install Inter and Noto Sans Tamil, OFL); a fallback must support the script and keep the hierarchy.
- Select a renderer only when its required tools are available. If Blender/`bpy` is unavailable, use an available non-Blender lane or report the limitation; never claim photoreal 3D when a 2D renderer was used.
- Keep `VERSION`, `SOURCE_MANIFEST.json` and this document synchronized. The package validator must pass before release.
- Conflicts that make an accurate/valid video impossible: explain them; never silently change essential requirements.

## Quick access
```
python scripts/doctor.py
python scripts/cs_design.py audit
python scripts/cs_design.py theme --prompt "how a laser diode works"
python scripts/cs_design.py plan --narration narration.mp3
python scripts/new_project.py ./projects/motor --topic "How a Motor Works"
python sources/circuitscope-video-studio/scripts/create.py plan.json --narration narration.mp3 --cues cues.json --output final.mp4
python scripts/make_cover.py --headline-ta "<Tamil>" --title-en "<English>" --hero hero.png --out cover.png
python scripts/finalize_delivery.py --video final.mp4 --cover cover.png --topic "Motor" --out delivery/
```
Version 4.2.6 (adds a post-assembly BGM gate, skip conditions, short fade-out and missing-asset fallback). Preserved from V3: all 11 source projects, original logo and signature sound, SFX mixer, outro tool, router logic.
