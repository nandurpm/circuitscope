# CircuitScope video skill maintenance

The reusable production skill lives at `skills/circuitscope-master-video/`. It is intentionally outside `public/` so the Cloudflare Pages site does not publish the bundled source trees.

## Validate the working tree

From the repository root:

```sh
python3 skills/circuitscope-master-video/scripts/validate_package.py
python3 /home/ubuntu/skills/skill-creator/scripts/quick_validate.py \
  --path skills/circuitscope-master-video
```

The package validator checks the design system, Python and JSON syntax, bundled archives, source inventory, version synchronization, broken references, portable documentation paths, and the absence of font binaries.

The deterministic execution suite lives in `skills/circuitscope-master-video/tests/`. Run it with:

```sh
python3 -m pip install -r skills/circuitscope-master-video/tests/requirements.txt
python3 -m unittest discover \
  -s skills/circuitscope-master-video/tests \
  -p 'test_*.py' -v
```

It uses synthetic inputs only and exercises design planning, project scaffolding, subtitle word checks, Tamil cover verification/rendering, media probing, and the two-file delivery gate. It does not require Blender, paid models, external services, or user media.

## Package a `.skill` archive

Package the **contents** of the skill directory, not the directory itself. The archive root must contain `SKILL.md` directly:

```sh
python3 /home/ubuntu/skills/skill-creator/scripts/package_skill.py \
  skills/circuitscope-master-video \
  /tmp/circuitscope-master-video.skill

rm -rf /tmp/circuitscope-skill-check
mkdir -p /tmp/circuitscope-skill-check
unzip -q /tmp/circuitscope-master-video.skill -d /tmp/circuitscope-skill-check
python3 /home/ubuntu/skills/skill-creator/scripts/quick_validate.py \
  --path /tmp/circuitscope-skill-check
```

The last command must find `/tmp/circuitscope-skill-check/SKILL.md`, not a nested `circuitscope-master-video/SKILL.md`.

## Continuous integration

`.github/workflows/validate-circuitscope-skill.yml` runs on every push and pull request. It runs the package validator, compiles the bundled Python sources, rejects tracked caches and font binaries, builds a clean installable archive, and verifies that `SKILL.md` is at the archive root. Successful pushes to `main` also publish the validated `.skill` archive as a short-lived GitHub Actions artifact.

Pushing a semantic version tag such as `v1.0.0` runs the same validation, publishes the archive as a workflow artifact, and creates a draft GitHub release with the validated `.skill` attached. Review and publish the draft manually after checking the generated release notes.

## Release checks

Before release, confirm that `VERSION`, `SOURCE_MANIFEST.json`, and the version line in `SKILL.md` agree. Run `scripts/doctor.py` in the target environment and test the selected renderer lane with a real supplied narration. Blender-dependent lanes require Blender or `bpy`; never describe a non-Blender render as photoreal 3D.

Contact sheets, stills, previews, reports, temporary subtitle files, logs, and intermediate renders are internal QA artifacts. A final delivery folder must contain only the verified CircuitScope MP4 and bilingual cover PNG.

See `skills/circuitscope-master-video/references/THIRD_PARTY_NOTICES.md` before redistributing the bundled source projects. Several uploaded sources had no license in their original archive and remain private-use material until permission is confirmed.
