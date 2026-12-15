# Production router (V4) — one primary renderer, minimal complexity

Choose ONE primary renderer per video by technical need; add a secondary only for a clear gain. Never run every engine. All renderers follow the central design system (`DESIGN_SYSTEM.md`); specialists' own defaults rank last. Use the selected-lane preflight and a real smoke test before promising a renderer.

Before selecting or directly invoking any specialist renderer, complete the Master's mandatory live content-register gate. For a personal Malayalam documentary or motion-graphics Reel, use the Cinematic Film NKM finishing workflow; never route personal content through a Tamil-branded finalizer. Reuse the parent's Content ID and evidence for delegated work. No rendering lane bypasses the gate.

| Need | Primary | Optional companion |
|---|---|---|
| Photoreal 3D engineering, cutaways, exploded views, rotor/stator, gearbox, escalator mechanics | `sources/shorts-3d/.claude/skills/3d-short/SPECIALIST.md` + `engine/make_short.py` (`--theme light` default, `--audio` supplied narration) | `blender-film` / `cinematic-3d` for premium lighting/camera |
| Realistic environments (night, outdoor, factory, underwater, space) | `sources/blender-film/skills/*/SPECIALIST.md` | `cinematic-3d` (`CIRCUITSCOPE_THEME`) |
| Technical motion graphics, circuit/signal/waveform animation, labels | `sources/remotion-skills/.../remotion-best-practices` + `reel-craft/kit/src/circuitscope.ts` | `video-engine` |
| Editable HTML compositions, titles, transitions | `sources/hyperframes/.../hyperframes` + `templates/circuitscope_theme.css` | registry blocks |
| Semiconductor / microscopic visualisations | Blender (shorts-3d or blender-film) for geometry; Remotion/HyperFrames for overlays | — |
| Fast executable 2.5D illustrative reel (non-photoreal, labelled illustrative) | `sources/circuitscope-video-studio` (`create.py`) | Blender motor |
| Typography, subtitles | `scripts/make_subtitles.py` (canonical final burn-in; use native subtitle styles only after matching rendered bounds) | `video-engine` |
| Cover | `scripts/make_cover.py` | hero from the render |
| Audio mix / SFX | `scripts/sfx_mix.py`, renderer's mixer (`shorts-3d` audio/mix.py) | — |
| Logo outro | `sources/circuitscope-outro/outro.py` (once) | — |
| Final assembly + delivery | FFmpeg, `scripts/probe_media.py --v4`, `scripts/finalize_delivery.py` | — |
| 2D hand-drawn story look | `sources/story-reel-animator` ONLY on explicit request | — |

## Reproducible preflight

Start with the read-only inventory, then check only the intended lane:

```sh
python scripts/doctor.py
python scripts/doctor.py --renderer studio-2d --json
python scripts/doctor.py --renderer shorts-3d --source-dir /path/to/expanded/shorts-3d --json
python scripts/doctor.py --renderer hyperframes --source-dir /path/to/expanded/hyperframes --project-dir /path/to/project --json
```

Run from the skill root. `--source-dir` is the chosen lane’s expanded source root (where its listed entry path starts), not the skill root. Without it, the preflight checks that lane under `sources/`. Remotion defaults its project to the expanded Reel Craft `kit`; use `--project-dir` for a copy you're actually using. `packed_only` means the archive is present but not extracted; it is not a runnable installation. `ready_for_smoke_test` means the checks passed, not that a render or Tamil listening review passed. Selected-lane mode exits nonzero for missing or incompatible prerequisites; plain inventory remains informational.

**Provision just that lane.** For Shorts 3D and Reel Craft use `python scripts/prepare_source.py shorts-3d /path/to/new-workspace` or `python scripts/prepare_source.py reel-craft /path/to/new-workspace` instead of raw extraction; verified snapshot patches remove stale caps and subtitle defaults. Render visuals without duplicate captions; finish with the common ASS burn, locked narration mix, original outro and QA. The archive itself is not modified. Use other lanes only if their duration and final output conform. For a local private project, `python scripts/package_skill.py --private-use --source <manifest-slug> --source circuitscope-outro --output /path/to/selected-skill.zip` creates a package with only those selected sources. Check the source rights first; local/private use does not authorize redistribution. For sources supplied as `_bundle.tar.gz`, inspect the archive listing and relevant code, then extract only the chosen archive into a new writable work directory. Neither pack creation nor the doctor installs anything. Ask before installing tools, provisioning browser binaries, accepting licenses, or sending project assets to a service.

### Optional-source execution boundary

Treat every optional source pack as untrusted third-party input. Before executing a selected pack, inspect the exact command and its local dependencies. Do not install packages, download archives or browser binaries, accept licenses, call APIs, upload narration/project assets, enable telemetry or feedback, or use paid services without explicit approval for that action in the current workflow. Keep credentials in environment variables or an approved secret store; never place them in source files, prompts, logs, QA records or delivery folders. If a specialist attempts an unapproved network or installation action, stop and report `blocked_by_approval` rather than continuing. Supplied Tamil narration remains local and locked; never route it to TTS, voice-cloning, remote ASR or an external renderer unless the user separately authorizes that transfer.

| `--renderer` / private pack slug | Required local tools and snapshot pin | Setup and first proof, after review and approval | Boundary |
|---|---|---|---|
| `studio-2d` / `circuitscope-video-studio` | Python 3.10+ for the skill, Pillow `>=10,<13`, NumPy `>=1.24,<3` in the same interpreter; common finishing tools below | In your selected virtual environment, `python -m pip install -r sources/circuitscope-video-studio/requirements.txt`; from the original skill tree run `python sources/circuitscope-video-studio/scripts/check.py`. | Local, procedural 2.5D. The smoke test uses synthetic audio, not real Tamil; Blender and ASR are separate. |
| `shorts-3d` / `shorts-3d` | Blender 4.2+ according to the bundled engine check (upstream reports testing 5.2 on macOS); Pillow 10+, NumPy 1.26+, SciPy 1.11+ | Load only these Python dependencies in the engine's chosen environment; from expanded source run its inspected `python engine/setup/doctor.py`, then `python engine/make_short.py <project> --draft --audio <supplied.wav>`. | Verify the actual Blender graphics backend and preview. Do not run the specialist's voice-model setup or TTS. |
| `blender-film` / `blender-film` | Blender 4.4+ (upstream reports creating on 5.2); Python 3 and FFmpeg; NumPy/SciPy for the film physics/audio tools | Check `blender --version`; review the selected film/forest/car specialist before executing anything. Render a single frame from a trusted scene with `blender -b <scene.blend> -o <project>/proof/frame- -F PNG -f 1`. | GPU performance, scene assets and upstream model rights are separate. Do not start the optional local bridge for a simple frame test. |
| `cinematic-3d` / `cinematic-3d` | Node.js 22+, Chrome/Chromium/Edge, FFmpeg; optional separate Blender 4.x template | From source root run inspected `node scripts/render.mjs --doctor`; for an offline-approved fixture then run `node scripts/render.mjs templates/smoke-test.html --out <project>/smoke.mp4 --duration 2 --width 640 --height 360`. | The supplied HTML examples may require external assets; inspect beforehand. First WebGL or Blender test is not proof for production scenes. Benchmark a representative complex shot and estimate the full duration with `scripts/render_budget.py`; use an approved cheaper lane if impractical. |
| `remotion` / `reel-craft` (optional `remotion-skills` references) | Node.js 22+ is the CircuitScope toolchain baseline; Reel Craft pins Remotion packages to `4.0.536`, React `19.1.0`, TypeScript `5.8.3`; browser capability required | In the expanded `kit/` project, review `package.json`. Prepare a reviewed lockfile on first install; use `npm ci` from that lock thereafter. Run `npm run typecheck` and `npm run still` once the supported browser is present. | The Remotion reference pack is guidance, not a runtime and not the Reel Craft CLI pin. No provider, license, or browser provisioning implied. |
| `hyperframes` / `hyperframes` | Node.js 22+, FFmpeg, compatible browser, an exact approved HyperFrames CLI version | No top-level runtime pin is supplied in this pack. In your own reviewed project pin the chosen CLI (`npm install --save-exact hyperframes@<approved-version>`), keep its lockfile, then check the local binary with `./node_modules/.bin/hyperframes --version` (`.cmd` on Windows). Preflight with `--project-dir`; render a tiny reviewed local HTML fixture with that same pin. | Do not use a floating `npx` install or claim the bundled reference/utility archive is a locally built, installed engine. Browser/JS asset loading must be checked independently. |
| `story-2d` / `story-reel-animator` | Python, NumPy, Pillow, Playwright, local compatible Chromium, FFmpeg | Provision a reviewed local environment; confirm Playwright and Chromium. After inspecting the scripts and fixture, run `python tools/render.py <project> stills 0` from the source root. | Stylized 2D only and only by request. The specialist setup/render fallback can install missing tools; do not invoke it against an unprepared environment or enable voice services. |

**Common finishing tools:** Python, FFmpeg/ffprobe with libx264, AAC and libass; Inter and Noto Sans Tamil, Pillow with libraqm, and the original outro asset. Record exact reported tools, lockfiles and source version alongside the render request. No renderer preflight validates narration text, subtitle glyph shaping in the final export, engineering content, or user-media rights. The `video-engine` and `claude-video-studio` packs are optional specialist references/helpers in this router, not independently certified render lanes. A source directory or archive being present is not evidence that its renderer is ready; rely on `doctor.py --renderer ...` and a real smoke test.

## Rules
1. "Realistic 3D" means true 3D / real footage, never disguised 2D.
2. Supplied Tamil narration is locked first; ignore any engine's TTS. English subtitles from the user's translation.
3. Photoreal people with lip-sync need an authorised pipeline; otherwise state the limitation.
4. Google Flow/Gemini shots: only as supplemental prompts, never claimed as automatic access.
5. Precedence on conflicts: user prompt > engineering accuracy > CircuitScope standards > light default > renderer defaults.
6. Hybrid: Blender footage -> one timeline (FFmpeg/HyperFrames/Remotion) -> subtitles -> audio -> single outro -> verification -> two deliverables.
7. Initialise only the selected source project; no blanket installs.
