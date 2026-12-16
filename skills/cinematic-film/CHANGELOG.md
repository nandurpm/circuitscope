## Content governance follow-up (2026-12-15)

- Add live CMS duplicate and production-status gate for both accounts; preserve approved outro routing and original renderer.
- Strengthen archival provenance and rights review guidance.

## CircuitScope / NKM customization - 2026-12-15

- Add exact NKM V2 personal Malayalam outro and route Tamil Reels through the existing original CircuitScope generator.
- Add a fail-closed append helper, duration/evidence checks, and final branded-review instructions. Preserve the original renderer and license.

# Local premium workflow revision 1.1.0

- Added fail-closed preflight and final delivery checks.
- Corrected ASCII-only timing for Tamil and other scripts; support measured cue times bound to final narration.
- Added translated English subtitles and portrait clean-caption sizing.
- Added premium narration, archival rights, native Full HD and review requirements.
- Original Skia scene renderer retained; runtime rendering is untested until skia-python is installed.

# Changelog

## 1.0.1 (2026-11-09)

- `get_fonts.py` fetches open-licensed fonts (Bebas Neue, Homemade Apple) for text roles that Linux and Windows cannot match, so labels, stamps and handwriting keep their look. `check_setup.py` points to it.

## 1.0.0 (2026-11-09)

First release: `cinematic-film`, narrated cinematic films drawn entirely in code, on any subject.

- **Engine.** One continuous camera with motion blur and handheld drift, a spotlight, shakes and auto sound cues.
  - Items: prints and torn clippings, typeset documents, cards, big type, counters, stamps, pen marks, string, maps with region fills, routes and markers.
  - Seven looks.
- **Voice.** Scratch voice for timing, any-TTS take splitting with flagged cuts, and a narration track with a timing file.
- **Story.** Beat table with a chronology lint.
- **Images.** Wikimedia Commons fetcher that records licences and refuses non-free files; a map builder for any country; one-look grading.
- **Sound and finish.**
  - Synthesised sound effects.
  - A ducked, loudness-normalised mix.
  - A memory-aware parallel render.
  - Four caption styles and SRT.
- **Projects.** "Twelve Seconds", a 90 second documentary from seven public-domain photos, and a starter explainer.
