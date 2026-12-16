# Index of ALL uploaded source projects and specialist instructions

> V4: every `SPECIALIST.md` carries a precedence banner (user prompt > accuracy > CircuitScope standards > light default > specialist defaults). V4-modified tools: shorts-3d (`studio.py` themes, `overlay/draw.py`, `voice/tts.py` supplied-narration only, `make_short.py --audio/--theme`), circuitscope-video-studio (`create.py`, `graphics.py`, `edit.py`, `blender_motor.py`, `voice.py` disabled), cinematic-3d templates (light default), reel-craft (`kit/src/circuitscope.ts`), circuitscope-outro (48 kHz, `--bg`).

Every entry below comes from the user's 11 uploaded archives. `sources/` is relative to this master skill. In a complete private checkout the specialist documentation remains available. A core export intentionally contains no specialist source folders; use the selected-source packaging instructions below. For a given job, open the relevant `SPECIALIST.md` (originally `SKILL.md`) and its nearby references, then use its scripts from the original source directory.

| Name | Root skill / specialist entry points | Useful assets / runtime |
| --- | --- | --- |
| 3D Shorts | `sources/shorts-3d/.claude/skills/3d-short/SPECIALIST.md` and `WORKFLOW.md` | `sources/shorts-3d/engine/make_short.py`; Blender, Python, ffmpeg, Piper |
| Claude Blender Skills (three skills) | `sources/blender-film/skills/blender-film/SPECIALIST.md`, `blender-car-film/SPECIALIST.md`, `blender-forest/SPECIALIST.md` | Blender scripting and scene references |
| Video Engine | `sources/video-engine/SPECIALIST.md` | voice alignment, Remotion, FFmpeg and reference docs |
| HyperFrames | `sources/hyperframes/skills/hyperframes/SPECIALIST.md` | `sources/hyperframes/skills/` specialized media/render skills; `.claude/skills/` internal skills; HTML/JS CLI external runtime (`npx hyperframes`) |
| Claude Video Studio | `sources/claude-video-studio/video-studio/SPECIALIST.md` | `sources/claude-video-studio/video-studio/scripts/`, templates, QA |
| Reel Craft | `sources/reel-craft/SPECIALIST.md` | `kit/` Remotion starter, `references/`, `tools/` |
| Cinematic 3D Video | `sources/cinematic-3d/SPECIALIST.md` | `references/`, Three.js/Blender templates/scripts |
| Remotion Skills | `sources/remotion-skills/skills/remotion-best-practices/SPECIALIST.md` + individual `skills/remotion-*/SPECIALIST.md` | Remotion instructions, editable animations, captions, rendering, maps |
| CircuitScope Outro | `sources/circuitscope-outro/SPECIALIST.md` | `CircuitScope_Outro_3s.mp4`, `logo.png` (static asset), `outro.py` |
| CircuitScope Video Studio | `sources/circuitscope-video-studio/SPECIALIST.md` | `scripts/create.py`, `scripts/review.py`, `scripts/blender_motor.py`, project JSON examples |
| Story Reel Animator | `sources/story-reel-animator/SPECIALIST.md` | `engine/` SVG animated story engine, `tools/render.py`, examples |

## Required integration details

- **HyperFrames:** full package contains its entire source repository under `sources/hyperframes/`, but it still requires Node/bun dependencies and a supported browser. Compact package includes all distributed skill docs, bundled utility scripts and registry block instructions; it delegates main runtime to installed `npx hyperframes`. Do not present compact as a local build of HyperFrames.
- **Remotion:** supplied `skills-main.zip` contains multiple separate Remotion SKILL files (not just one). These remain in `sources/remotion-skills/skills/` and should be read selectively, starting from `remotion-best-practices`.
- **Blender:** Blender Skills contains three separate original skills with different film scenarios. Use their techniques for engineering scenes rather than blindly importing automotive shots or forest presets.
- **3D Shorts:** original prompt-to-shot defaults include generated voices. Ignore those defaults and use the supplied CircuitScope Tamil narration as the locked master timeline; preserve engineering-accurate part labeling and output style requirements.
- **Story Reel Animator:** original style is intentionally 2D vector. Only use for 2D requests; do not advertise it as photorealistic.
- **Circuitscope-Video-Studio:** an actually executable local script renderer for 2.5D motion graphics; optional Blender motor is a separate capability. Do not invoke its disabled voice/TTS path. Run `scripts/check.py` and `scripts/review.py` to validate. Inspect local scripts before execution.
- **CircuitScope outro:** original helper defaults (dur 1.6, overlap 0.4, net 1.2) and source logo must remain; use once at end, with sufficient time budget.

See `SOURCE_MANIFEST.json` for included-source file counts, original ZIP names, license status, excluded font binaries, and sub-skill index.


## Optional source packs (private use)
For `hyperframes`, `remotion-skills`, `blender-film`, `claude-video-studio`, `reel-craft` and `shorts-3d`, scripts/templates/extra references live in `sources/<name>/_bundle.tar.gz`; the `SPECIALIST.md` files stay loose. Extract with `tar -xzf` into a writable working folder before use. Paths in the tables above are relative to the extracted tree.

### Make only the package you need

Run these commands from the skill root, using a new output filename outside the skill:

```sh
python scripts/package_skill.py --output ../CircuitScope-core.zip
python scripts/package_skill.py --private-use --source circuitscope-video-studio --source circuitscope-outro --output ../CircuitScope-private-2.5d.zip
```

- The default export has no specialist sources, logo, or renderer binaries. It is a small reference and tooling package, not a certified redistributable or complete rendering install.
- Repeat `--source <slug>` for only the components required by the chosen lane. For a final branded render, include the authorized local outro source (and logo) if the selected lane uses it. Extra modules are not added automatically. Private-use exports also include the locally available assets directory, including the bundled BGM; this is not redistribution clearance.
- Each ZIP preserves the existing `sources/<slug>/` paths. Extract a selected ZIP into an empty directory, then run `python scripts/validate_package.py` from its skill root. It checks whether the contents match the selection; renderer readiness is a separate check in [the router](ROUTER.md).
- The export command does not download, expand, execute, install, or publish any renderer. Font binaries are not distributed. See [rights and redistribution](THIRD_PARTY_NOTICES.md).
- To avoid fetching unused archives when starting from Git, privately clone with `git clone --filter=blob:none --no-checkout <authorized-repo-url>`. Use non-cone sparse checkout patterns for the core files and directories and only the desired `/skills/circuitscope-master-video/sources/<slug>/` directories before checkout. A regular full clone or GitHub ZIP still includes the existing repository content.
