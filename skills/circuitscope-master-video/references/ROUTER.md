# Production router (V4) — one primary renderer, minimal complexity

Choose ONE primary renderer per video by technical need; add a secondary only for a clear gain. Never run every engine. All renderers follow the central design system (`DESIGN_SYSTEM.md`); specialists' own defaults rank last. Claim a renderer only if its tools actually run (`scripts/doctor.py`).

| Need | Primary | Optional companion |
|---|---|---|
| Photoreal 3D engineering, cutaways, exploded views, rotor/stator, gearbox, escalator mechanics | `sources/shorts-3d/.claude/skills/3d-short/SPECIALIST.md` + `engine/make_short.py` (`--theme light` default, `--audio` supplied narration) | `blender-film` / `cinematic-3d` for premium lighting/camera |
| Realistic environments (night, outdoor, factory, underwater, space) | `sources/blender-film/skills/*/SPECIALIST.md` | `cinematic-3d` (`CIRCUITSCOPE_THEME`) |
| Technical motion graphics, circuit/signal/waveform animation, labels | `sources/remotion-skills/.../remotion-best-practices` + `reel-craft/kit/src/circuitscope.ts` | `video-engine` |
| Editable HTML compositions, titles, transitions | `sources/hyperframes/.../hyperframes` + `templates/circuitscope_theme.css` | registry blocks |
| Semiconductor / microscopic visualisations | Blender (shorts-3d or blender-film) for geometry; Remotion/HyperFrames for overlays | — |
| Fast executable 2.5D illustrative reel (non-photoreal, labelled illustrative) | `sources/circuitscope-video-studio` (`create.py`) | Blender motor |
| Typography, subtitles | `scripts/make_subtitles.py` (or Remotion `csSubtitleStyle`) | `video-engine` |
| Cover | `scripts/make_cover.py` | hero from the render |
| Audio mix / SFX | `scripts/sfx_mix.py`, renderer's mixer (`shorts-3d` audio/mix.py) | — |
| Logo outro | `sources/circuitscope-outro/outro.py` (once) | — |
| Final assembly + delivery | FFmpeg, `scripts/probe_media.py --v4`, `scripts/finalize_delivery.py` | — |
| 2D hand-drawn story look | `sources/story-reel-animator` ONLY on explicit request | — |

## Rules
1. "Realistic 3D" means true 3D / real footage, never disguised 2D.
2. Supplied Tamil narration is locked first; ignore any engine's TTS. English subtitles from the user's translation.
3. Photoreal people with lip-sync need an authorised pipeline; otherwise state the limitation.
4. Google Flow/Gemini shots: only as supplemental prompts, never claimed as automatic access.
5. Precedence on conflicts: user prompt > engineering accuracy > CircuitScope standards > light default > renderer defaults.
6. Hybrid: Blender footage -> one timeline (FFmpeg/HyperFrames/Remotion) -> subtitles -> audio -> single outro -> verification -> two deliverables.
7. Initialise only the selected source project; no blanket installs.
