# Source rights and redistribution

`SOURCE_MANIFEST.json` records the license labels observed in the uploaded
archives. A top-level license does not automatically cover nested components,
sample media, fonts, narration, marks or later additions.

The `redistribution_status` field in the manifest is the owner's internal
note: these sources were collected for the owner's own workflow. This
repository is public, so the sources are visible, but visibility is not a
license. Their rights belong to the original authors.

- **MIT recorded:** shorts-3d, cinematic-3d, blender-film, claude-video-studio, video-engine.
- **Apache-2.0 recorded:** hyperframes.
- **No license recorded in the archive:** reel-craft, remotion-skills, story-reel-animator (some embedded files have independent terms).
- **CircuitScope's own work:** circuitscope-outro, circuitscope-video-studio (covered by the root `LICENSE` and the brand clause in `NOTICE`).

## For anyone reusing this repository
- Check each upstream project's terms before reuse; see `NOTICE` for links.
- Keep the original notices and attribution files in each source folder.
- Remotion has its own license terms; read them before commercial use.
- Music, sound effects, logos, narration, images and footage have their own
  rights. The CircuitScope logo and outro are limited to the CircuitScope
  workflow.
- Font binaries are not distributed. Install the separately licensed fonts locally.

## Removal requests
If you are an author of a listed source and want it removed or relicensed,
contact the owner (see the README) and the folder will be removed.

## Packaging and release guard
The default core ZIP (`scripts/package_skill.py`) omits all specialist
sources and the logo. Specialist content is included only when selected with
`--private-use`. The public draft-release workflow requires the repository
variable `CIRCUITSCOPE_RELEASE_CLEARED=true` and exports a core-only archive.
