# Local Antigravity production on Windows

Use a dedicated local project under Documents; do not run against personal files or overwrite an existing .blend. Install or update packages only with the user's authorization. Use the current authorized private checkout of CircuitScope; source presence is not runtime readiness. Keep secrets and supplied narration out of git, and keep archive/third-party asset rights separate.

## PowerShell preflight

```powershell
Get-Command python, ffmpeg, ffprobe, git -ErrorAction Stop
Get-Command blender -ErrorAction SilentlyContinue
# If Blender is not on PATH, point to the actual installed executable:
$Blender = (Get-Command blender -ErrorAction SilentlyContinue).Source
if (-not $Blender) { throw 'Set $Blender to the verified installed blender.exe path' }
& $Blender --version
python --version
ffmpeg -version
ffprobe -version
node --version
```

1. Open the local checkout in Antigravity (This Computer). Read skills/README.md, the selected SKILL.md, and CONTENT_CMS.md. Use the Google Sheets connector or authorized Sheets API to check both accounts and reserve/reuse Content ID; stop on missing access. Save project evidence locally. Do not put OAuth credentials or tokens into prompts or source.
2. Use a new project directory outside the repo for all inputs/output. For Master Video, enter skills/circuitscope-master-video and run `python scripts/doctor.py`, then its selected renderer-specific doctor. For Cinematic Film, use an isolated venv, install its approved requirements, run `python scripts/check_setup.py` and `python scripts/premium_check.py preflight`. For Curiofy run `python scripts/production.py doctor`. Check free storage and realistic render budget; do not assume cloud/GPU access.
3. Generate reusable illustrative models from the repo's model generator, then open the .blend in Blender. Inspect geometry and references, materials, units, naming, accurate part motion and clearances. Run a small preview (one representative frame, then 5-second test) before a long render. Do not label illustrative models manufacturer-accurate or use them for safety-critical design.
4. Render a single continuous timeline to image sequence or MP4, maintain the supplied narration and captions, use canonical finishing skill. Check frame count, encoding, color, audio, subtitle placement, and the correct original outro. For a personal Malayalam Reel use Cinematic Film's NKM V2 helper once; for Tamil use original CircuitScope helper once. Use the selected skill's final QA and update the existing CMS tracker; verify platform planner separately, no duplicate posts.

Example (from repo root, after setting verified $Blender):

```powershell
$Project = Join-Path $HOME 'Documents\CircuitScope-Model-Test'
New-Item -ItemType Directory -Force -Path $Project | Out-Null
& $Blender -b --factory-startup --python-exit-code 1 --python skills/engineering-models/build_models.py -- --out $Project --model motor
if ($LASTEXITCODE -ne 0) { throw 'Model generation failed' }
& $Blender -b (Join-Path $Project 'motor.blend') -o (Join-Path $Project 'proof-') -F PNG -f 1
if ($LASTEXITCODE -ne 0) { throw 'Render failed' }
```

Verify the actual file and frame. Record Blender version, selected render engine, seed, scene path, project ID, actual runtime and checks. Do not report that this guide alone installs or validates the laptop environment.
