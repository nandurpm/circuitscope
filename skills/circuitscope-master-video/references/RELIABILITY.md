# V4.3 reliability workflow

## One MP3 + one production prompt
The user supplies only a recording and complete prompt. Extract the Tamil narration and English translation from their headings, remove list numbering only, preserve the prompt and recording hash. Use `scripts/intake.py` with --prompt, --narration and --out (a new directory). If heading extraction cannot parse a valid prompt, extract manually from the same message rather than asking again. Carry explicit renderer/font/music permissions forward; never infer permission to install or transmit user audio. Only ask if an essential input really is absent. Use narration + 2.2 s, with no default cap. Do not silently shorten longer prompts or recordings.

## Narration and evidence
Obtain an independent verbatim Tamil transcript using available approved local transcription or a competent listener; compare to the supplied script, confirm pronunciation, technical terms, numbers and audio edges. Preserve evidence and timestamps, flag mismatches; no invented transcript. When unavailable, mark review pending, produce a review-ready MP4 outside the final delivery directory, and do not claim verification. Use the final mixed MP4 for waveform integrity, not just the intermediate. Translation coverage must match approved English text and cues must end before the original outro. Inspect subtitle boxes on the native canvas.

## Resource-aware rendering
Use selected-lane doctor then time a representative complex frame or short clip at intended settings. Run `scripts/render_budget.py` with measured seconds/frame, total duration and command budget. If impractical, prefer an explicitly approved local 2.5D path, not Blender CPU by default. Save a project with per-scene clips, deterministic filenames, input hashes, actual durations and checkpoint manifest. Resume only validated matching segments; assemble once at the end. Do not claim a renderer is resumable unless the actual runner supports it. Custom topics need custom illustrated image/video assets or purpose-built code; reject generic placeholder scenes when engineering accuracy requires specifics. Never call a diagram photoreal 3D.

## Final vs review-ready
Final delivery needs a QA record containing actual evidence for transcript/technical review, subtitle alignment and visual bounds, original outro and bilingual cover. Record exact media hashes, narration, translation and cues; run the media probe and waveform checks on the final file. Unknown checks remain pending. A review-ready artifact is not a verified final. Do not overwrite input, existing delivery files, or share internal QA unless requested.

## Redistribution
The existing public repo contains source archives marked not cleared for redistribution. Do not publish new copies of these archives or assets based solely on local possession. Verify rights per file and migrate restricted packs to an authorized private location after owner review; no automatic deletion or history rewrite. Private-use packaging is not permission to redistribute.
