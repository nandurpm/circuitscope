# Windows installation and use in Claude Code

## Option A: Claude Code on Windows (recommended for renders)

1. Extract the **one unified skill** folder `circuitscope-master-video` into `%USERPROFILE%\.claude\skills\circuitscope-master-video\` (keep `SKILL.md` directly inside that folder).
2. In PowerShell open that folder, or a new project, and start Claude Code. Ask: `Use the circuitscope-master-video skill to make a realistic 3D Reel about how an induction motor works. Use Tamil voice and English subtitles.`
3. Install **only what your chosen rendering lane needs**. Common tools: Python 3.10+, FFmpeg and ffprobe. Blender (for 3D); Node.js 22+ and Remotion/HyperFrames CLI (for HTML/timeline motion); Chrome/Chromium (for frame capture); externally supplied narration (never provision a TTS voice for this workflow). Each underlying source includes its specific setup instructions.
4. From the skill folder, run `python scripts/doctor.py` to see available dependencies. For a first video run `python scripts/new_project.py ./projects/motor-explainer --topic "Motor to Generator"` to generate a clean project scaffold; work with a selected specialist source and render its clips into the project folder.
5. Before any package install, external download or API use, approve it explicitly. No skill provides free unlimited TTS or paid image/video services automatically.

## Option B: Claude.ai browser upload

1. Upload `CircuitScope_Master_Video_Compact.skill` as a custom skill ZIP when custom skills are available in your account. If upload rejects the `.skill` extension, rename/copy to `.zip` first; a `.skill` file is a ZIP archive.
2. The compact edition includes the master and all specialist skill instruction files but cannot guarantee that browser-side code execution has Blender/Node/FFmpeg/network access. It does not bundle HyperFrames engine source; for this you need `npx hyperframes` or the full edition in Claude Code.
3. If the browser cannot render, request the full shot list, scene files, Tamil/English subtitle timing and exact reproducible local commands; don't accept a misleading 'generated video' claim.

## Using full edition

`CircuitScope_Master_Video_Full.skill` contains the whole original source tree from all eleven supplied archives, except font binaries. For authoring and full local source preservation, extract it to the same one-skill folder instead of the compact edition. Do not install compact and full as separate enabled skills with the same name; choose one.

## IMPORTANT — dependencies are not preinstalled

- The source libraries depend on varying Python, Node, npm, Blender, browser, GPU, FFmpeg and TTS versions. Inspect each source's instructions and scripts before installation.
- Fonts are not bundled, even where original source archives contained `.ttf/.otf/.woff` fonts. Obtain legally licensed fonts separately if a given renderer requires them.
- Video, face lip-sync and generated voices rely on external authorized tools where required. This orchestration does not add them.

## Quick test

```powershell
cd "$env:USERPROFILE\.claude\skills\circuitscope-master-video"
python scripts\doctor.py
python scripts\validate_package.py
```


## V4 fonts and tools
Install **Inter** (Bold/SemiBold/Medium) and **Noto Sans Tamil** (SIL OFL; e.g. fonts.google.com) into Windows Fonts (or `~/.fonts` on Linux/macOS). Pillow needs libraqm for correct Tamil shaping (`pip install pillow`; on Windows wheels include it). FFmpeg must include libx264, aac and libass. Verify with `python scripts/doctor.py` and `python scripts/cs_design.py fonts`.
