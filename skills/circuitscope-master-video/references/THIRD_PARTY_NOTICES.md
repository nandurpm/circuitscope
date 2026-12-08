# Source rights and redistribution

`SOURCE_MANIFEST.json` records **license labels observed in the uploaded archives**, not clearance for the entire bundle. A top-level license does not automatically cover nested components, sample media, fonts, narration, marks, or later additions. Every source is explicitly marked `not_cleared_private_workflow_only`; that field is a stop signal, not a license grant.

- **MIT recorded:** shorts-3d, cinematic-3d, blender-film, claude-video-studio, and video-engine.
- **Apache-2.0 recorded:** hyperframes.
- **No applicable archive or top-level license recorded:** circuitscope-outro, circuitscope-video-studio, reel-craft, remotion-skills, and story-reel-animator. Some embedded files may have independent terms; that does not clear the rest of their archive.

The existing checkout and archive files are unchanged by the packaging tool. Treat upstream third-party sources and the CircuitScope brand assets as material for the owner's authorized private workflow. **Do not publish or share any specialist pack externally based only on a manifest label.** Verify permission and applicable per-file terms, retain original notices and attribution, and exclude unclear or unauthorized content before any external sharing. A private-use flag is not access control and does not make files already in a repository private.

The default core ZIP omits all specialist sources and the logo. It does not assert a redistribution license for the remaining core. The package tool includes specialist content only when individually selected with `--private-use`.

Font binaries remain excluded. Complete font-removal inventories use `removed_font_filenames`; abbreviated inventories use `removed_font_filename_examples` and are validated as examples rather than complete lists. Install the separately licensed fonts locally. Music, sound effects, logos, narration, images, and footage have their own rights. The CircuitScope logo and outro remain limited to the authorized CircuitScope workflow.

## Release guard (V4.3)
The public draft-release workflow requires repository variable CIRCUITSCOPE_RELEASE_CLEARED=true (owner must document applicable clearance first) and exports a core-only archive, excluding private source packs and media. Existing public history and archives have not been cleared or relocated. Inventory rights and arrange authorized private backup/migration before removing restricted files or changing repository visibility; do not assume this gate clears prior distribution.
