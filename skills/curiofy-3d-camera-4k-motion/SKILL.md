---
name: curiofy-3d-camera-4k-motion
description: Produce original multilingual 9:16 kinetic motion-graphics videos using Curiofy-style continuous 3D camera movement, HTML/CSS/SVG or suitable real 3D assets, Tamil/Malayalam/English narration, adaptive themes, deterministic parallel capture and verified 50-second-minimum exports. Use for Curiofy-style reels, Antigravity motion graphics, or when this renderer is selected for CircuitScope Tamil engineering content. Tamil final videos always use the original CircuitScope outro, English subtitles and brand-aware design.
---

# Curiofy 3D Motion V4 — Multilingual Edition

Preserve the gifted V3 visual language and attribution. The original style guide is in `references/ORIGINAL_V3.md`; V4 rules override any conflicting V3 instruction. Do not replace the separate CircuitScope Master Video skill.

## Mandatory production contract
- Inputs: topic, chosen language (ta/ml/en), supplied narration recording, verified facts, timed scene plan, approved local assets. Ask only for genuinely missing inputs. If narration is not supplied, deliver a clearly labelled silent preview or a script, not a final narrated video.
- Every final video must be at least 50.0 seconds, including the outro. Target 50–65 seconds, extend for longer narration. Never loop narration, speed it up, trim words or artificially freeze frames to reach the minimum. Add meaningful visual explanation, demonstrations or recap for short recordings. Keep 0.4 s lead-in and 0.6 s tail. If an explicit maximum conflicts, stop and explain.
- Tamil always uses CircuitScope branding, unchanged original logo/outro animation and signature sound from the sibling Master Video skill, English subtitles aligned to the supplied translation, Noto Sans Tamil and Inter, and a bilingual cover. Missing required assets or subtitles block final export; never invent a replacement. Malayalam/English default to the independent Curiofy visual style without CircuitScope branding unless requested.
- Use topic-adaptive themes without asking by default. Honor explicit palette overrides. See `references/DESIGN.md`.
- Check the CircuitScope Topic Register before new CircuitScope ideas. Verify technical facts and physically plausible engineering visuals. Reuse brand assets and accurate engineering models but avoid repeated unrelated decorative props.
- Use only owned, original or appropriately licensed assets. Public Drive access is not permission to redistribute or monetize. Do not automatically use the commercial Timeless track, third-party proprietary fonts or unverified SFX. Record source and license; keep external asset downloads opt-in. Do not publish or schedule from this skill.

## Build and verify
1. Run `python scripts/production.py doctor`. Install dependencies from requirements.txt, and use installed Chrome/Chromium or Playwright Chromium; set CHROME_BIN if necessary. Check fonts and disk budget. Use Node 22+ for the optional original JS shell.
2. Run `python scripts/production.py plan --language ta --narration narration.wav`. Use the resulting body duration as the scene timeline. Align actual spoken phrases and meaningful beats; subtitles follow narration plus 0.4 s lead-in.
3. Write a local HTML scene using `scripts/camera_3d_4k_engine.js` or bespoke HTML. Implement deterministic async `window.seek(t)`; no wall-clock animation, remote resources or random unseeded motion. Use real 3D/Blender cutaways or keyed clips when technically useful. See `references/PROJECT.md` for the project manifest, media timing and caching rules. Render a low-resolution preview first.
4. Run `python scripts/production.py render project.json --preview` and inspect composition/timing. Fix errors and re-render.
5. Run `python scripts/production.py render project.json`. The production command owns final duration, subtitles, audio and branding. It generates 2160x3840 native body frames, a quality-first 4K MP4 and 1080x1920 social MP4, cover and QA sheets. Do not use the low-level renderer as final delivery. Original logo raster may be scaled to fit 4K without changing its design. No arbitrary 20 MB cap.
6. Inspect contact sheets, first/last frames, subtitle safe areas, Tamil shaping, visual correctness, outro and audio; listen to the full preview or final. Repair genuine issues, retry transient failures, never claim a passing check not performed. Supply both MP4s, cover and verification report. No final delivery when hard checks fail.

## Assets and provenance
The gifted SFX directory is retained in the repository; the files are opt-in only after license verification. For portability, the original CircuitScope Master Video skill (including its authorized logo and scripts) must be installed beside this skill or referenced with master_root in the project manifest. Never include font binaries, credentials, private user files or uncleared third-party assets in a distributable archive.
