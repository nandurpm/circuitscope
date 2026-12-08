# CircuitScope design system (V4)

Authoritative data: `design/circuitscope_design.json`; loader and checks: `scripts/cs_design.py` (`audit`, `theme`, `plan`, `fonts`). Renderers inherit it: Python tools import `cs_design`; Blender lanes read `CIRCUITSCOPE_THEME` / `--theme`; Remotion uses `reel-craft/kit/src/circuitscope.ts`; HTML/HyperFrames use `templates/circuitscope_theme.css`.

## Light mode (permanent default)
| Token | Value | Use |
|---|---|---|
| bg_primary | #FFFFFF | main background |
| bg_secondary | #F8FAFC | gradients, panels |
| surface | #E2E8F0 | technical surfaces, grids |
| text | #0F172A | typography |
| accent_technical | #2563EB | technical highlights, arrows, active signal |
| accent_brand | #059669 | CircuitScope brand accent |
Scenes: bright daylight / high-key studio, white and light-grey environments, matte floors (no dark reflective floors), soft realistic shadows, photoreal materials, restrained accents, real components keep natural colours. Avoid cyberpunk, excessive neon, dramatic low-key lighting.

## Theme adaptation
Priority: explicit prompt > scientific/physical need > light default. Themes in the JSON: dark_cinematic, night, lab_lowlight, industrial, underwater, space, underground, datacentre, optical_dark, arc_dark, thermal, infrared_uv, outdoor. Examples: space -> hard single-source sunlight; underwater -> absorption/caustics; optics -> controlled dark so beams show; thermal -> proper colour map + scale; arcs -> darker bay, physically plausible arc; night apps keep night atmosphere. Do not use white where it breaks realism; do not use dark arbitrarily. Subtitles/typography/layout/branding stay identical; only subtitle colours adapt for contrast (always dark navy text on a light box in the defaults).

## Typography and layout (1080x1920)
Inter Bold 84 (titles), Inter SemiBold/Medium 40 (labels), Inter Medium 46 (subtitles), Noto Sans Tamil Bold (cover headline up to 150 px, auto-fit). Safe area: left/right 65 px, top 270 px, bottom 400 px. Title zone y 270–560, technical zone 560–1180, subtitle zone 1720–1840 (bottom edge y=1840), x=90–990; explicit exception to the Instagram safe area. Max two text blocks besides subtitles; no clutter or distracting text animation. Font fallbacks keep script support (Tamil: Noto Serif Tamil, Lohit Tamil, Nirmala UI, Latha).

## Subtitles
Burned in, Inter Medium 46, max 2 lines (~30 chars/line), balanced wrap, 0.12 s fade, dark-navy text on a subtle light box (adapt per theme only for contrast, >= 7:1), within the fixed bottom band, not covering key components; Instagram UI may obscure this user-approved placement. Inspect actual rendered one- and two-line boxes; split cues without losing words if needed. Built by `scripts/make_subtitles.py` from cues aligned to the real narration; ASS is temporary; no SRT delivered.

## Animation, camera, transitions
Language: cinematic reveal, smooth orbit (<= 14 deg/s, smoothstep), macro, microscopic zoom, exploded view (1.6 s), cross-section, cutaway, labels (in 0.28 s, stagger 0.45 s), subtle directional arrows, accurate signals/fields/optics/thermal. Transitions: fade 0.4 s default, cutaway-reveal 0.8 s, zoom-through 0.8 s, soft-push 0.35 s. No unnecessary animation.

## Audio
48 kHz AAC 192 kbps. Keep renderer-generated BGM off until the final mix decision. Decide after assembling all scenes, intro and outro. Use `assets/music/TamilCircuitGroove.mp3` only for narration-only audio; any SFX anywhere (including logo clicks/outro chimes) or existing music means omit it for the entire video. Eligible BGM: <= 0.20× original amplitude (about -14 dB), quieter if it competes with Tamil narration; trim to final duration, no looping, 0.5 s fade-out. Keep source narration unchanged. If the asset is missing, retain original audio and report it. Verify narration-only adds BGM, narration + SFX skips, and narration + existing music skips. SFX peak -16 dBFS, >= 16 dB below narration, < 35 cues/min, none in the outro; true peak <= -1 dBTP; narration only ever level-changed.

## Cover
1080x1920 PNG; safe box x 80–1000, y 285–1635 (4:5 crop); Tamil headline inside the 1:1 band (y 420–1500); hero render y 540–1075; logo top-centre; emerald+blue accent bar; English title below. `scripts/make_cover.py` verifies Tamil text before export.

## Outro and export
Original logo, white background default, 1.6 s with 0.4 s dissolve (+1.2 s net), approved sting. Export: MP4, 1080x1920, 30 fps, H.264 yuv420p (CRF 18), AAC 48 kHz, <= 50 s including the outro.
