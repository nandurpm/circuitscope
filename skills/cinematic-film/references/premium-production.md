# Premium production contract

Apply when a user requests premium quality, final MP4, or a documentary with archival photography. Do not present a fallback as final. If any required component fails, state the blocker and offer only an explicitly labeled preview or production package; do not switch renderers or voices without permission.

## 1. Preflight

Run `python scripts/check_setup.py` and `python scripts/premium_check.py preflight` using the same interpreter as rendering. Require an actual Skia raster smoke test, original engine import, FFmpeg with libx264, loudnorm, sidechaincompress and alimiter. If Skia is missing, use the project's requirements in an approved Python environment; a compatible Python 3.11/3.12 environment is an alternative to test, not a guarantee. Attempt installation only if network/package access is available. Do not run unreviewed remote installers. A Node Skia binding or Pillow is not the Python engine. Stop if Skia remains unavailable.

## 2. Verified photographic evidence

Use `fetch_commons.py search/category/get` and verify the original file page independently. Use archive catalogues, public-domain or appropriately licensed user files when Commons is unavailable. Check date, place, depicted event, creator, source, license URL, and any attribution/share-alike/derivative restrictions. Do not assume an online newspaper screenshot is free to reuse. Store actual image bytes, review them at target crop, and write `photos.json` fields `asset_type`, `authenticity_reviewed`, `rights_reviewed`, `license`, `license_url`, `credit`, `source`, `date`, and `file`. Record modifications and required license text in `credits.md`. For illustrations/recreations set `asset_type` appropriately and `on_screen_label: true` only after visually checking the label. If authentic archival photos were requested but cannot be retrieved, block final export. Never use AI-generated images as evidence. No silent substitute.

## 3. Voice first: Tamil neural narration

Write natural spoken Tamil; use English technical terms only where natural. In `script.json`, keep `text` and `spoken` in Tamil, add `caption_en` for the English translation; spell out numbers in `spoken`. Prefer native Tamil neural voice from a verified, authorized provider (for example, a Tamil-capable model from ElevenLabs, Azure Speech Tamil, or a locally installed IndicF5 model with licensed speaker/reference). Do not assume availability, specific voice IDs, quality, language coverage, quotas or costs. Check the provider, model, access and rights before using. For third-party services confirm any charge or consent requirements. A user-supplied human recording is also suitable. eSpeak, eSpeak-ng, `say` and robotic scratch voices are timing-only. Do not substitute them for final Tamil speech. Generate by section, audition a 10–15 s sample, then listen to all takes and check pronunciation, phrasing, emotional delivery, noise, and speaker consistency. Keep the original WAV takes. Record voice provider, model/speaker, language, final narration hash, and approval in `premium_manifest.json`.

Run `split_takes.py` then `build_narration.py`; fix every flagged boundary, never excessively time-stretch. For Tamil, Unicode character counts are only scratch estimates. The original engine's `doc.W` was an ASCII letter-share estimate, not measured word alignment. For final work obtain word/phrase onset times from a provider alignment, a supported Tamil forced aligner, or direct listening to the final assembled narration. Verify every word referenced by `doc.W`. Write `audio/word_cues.json` AFTER final timing and audio are assembled; timestamps are absolute seconds in `audio/narration.m4a`, not original take times. Include `method` (`forced_alignment_reviewed`, `tts_alignment_reviewed` or `manual_audio_reviewed`), `narration_sha256` and `cues` rows with `line`, `word`, `nth` (zero-based occurrence), `time`. For example `{"line": 5, "word": "மெரினா", "nth": 0, "time": 17.42}` (illustrative only). Do not invent times or mark guessed alignment reviewed. In measured mode a missing cue throws an error. Any narration change invalidates the hash; redo cues, camera timing and subtitles. Use `doc.L/E` for reviewed line starts/ends, `doc.W` for exact visual hits. Review audio at frame boundaries; aim for within 2–3 frames of intended events.

## 4. English subtitles for Tamil speech

Set `audio/timing.json` top-level `subtitle_mode: "translated"`. For every segment write `subtitle_cues` with the actual phrase-aligned `text`, `start`, `end` derived from the Tamil audio; split at meaningful clause boundaries. Do not karaoke-highlight English translations using Tamil word timings. Use `burn_captions.py --style clean` and output SRT with the same timing. Target one or two lines, <=42 characters per line, comfortable reading speed 12–18 characters/sec (hard maximum 22), no collisions with platform UI. Inspect every cue at final aspect ratio; correct subtitle layout in the scene and caption layer. Review Tamil onscreen shaping with appropriate fonts and complex-script shaping; if unsupported, rasterize shaped text using a verified text-layout engine, never broken glyphs.

## 5. Original cinematic scene

Build one layered world in original `engine.py` using prints, torn clippings, paper documents, irregular edges, paper grain, soft cast shadows, depth/overlap, spotlight, purposeful camera movement, and original adaptive multi-sample motion blur. Use authentic image crops and restrained palette; avoid generic flat cards and arbitrary pans. Label recreations. Plan the layout for chosen aspect ratio, not a crop of a landscape scene. Read `film.md` and `performance.md`. Render one still per beat, plus contact strips for every major move. Inspect actual images for clipping, realistic paper fibers/edges, hierarchy, light/shadow consistency, safe areas, legibility, and focus. Render a short draft with final voice and audio; check every visual hit. When time/memory is limited, render separate frame ranges at original resolution to distinct outputs, preserve completed ranges, join only verified contiguous ranges with matching FPS/codec and mux full mix once. Do not erase prior completed ranges or silently upscale low-resolution previews.

## 6. Final output and audio

Default mobile documentary to native 1080x1920; landscape 1920x1080. Use user-requested ratio and duration; H.264, yuv420p, 24–30 fps (or requested), 48 kHz stereo AAC. Use original `render.py` then `burn_captions.py`. Mix original/licensed score and cue-derived SFX using `build_sfx.py` and `mix_soundtrack.py` (two-pass loudness normalization, ducking and limiting). Aim for -15 LUFS integrated, -1.5 dBTP ceiling (delivery tolerance <= -1.0 dBTP). Listen for clipping, pumping, competing music, missing words, and SFX synchronization. No claim of listening if no audio playback/review was possible. Validate all decoded frames with FFmpeg and check A/V durations.

## 7. Release gate and deliverables

Run `premium_check.py inputs --project PROJECT` before final render. After rendering and manual inspection, write `out/review.md` with sampled frames, transition checks, sync notes and any fixes. Use `premium_manifest.json` (see example below) to record only actual completed checks; never set a flag solely to make validation pass. Run `python scripts/premium_check.py final --project PROJECT --video PROJECT/out/final_captions.mp4 --size 1080x1920 --duration 90 --report PROJECT/out/quality_report.json`. This checks setup, provenance fields, measured cues bound to final voice, translated subtitle evidence, media metadata, loudness and review records. It cannot independently verify authenticity, aesthetic quality, or that a reviewer listened. It is a blocker, not a substitute for real review. Deliver final MP4, SRT, credits, quality report, and narration provider details. If any requirement is unavailable or unverified, say exactly what is blocked; do not label as premium.

Manifest skeleton (example only; unset flags must remain false until checked):

```json
{
  "renderer": "original_skia",
  "narration_language": "ta",
  "subtitle_language": "en",
  "archival_required": true,
  "voice": {"type": "neural", "provider": "", "model_or_speaker": "", "language": "ta", "sha256": "", "listened_and_approved": false},
  "audio_rights_reviewed": false,
  "review": {"all_beats_inspected": false, "camera_moves_inspected": false, "phone_legibility": false, "captions_checked": false, "narration_listened": false, "sync_checked": false, "audio_mix_listened": false, "historical_facts_checked": false, "full_decode_checked": false, "all_w_cues_measured": false, "final_sha256": ""}
}
```

## Signature outro on Tamil and personal Malayalam Reels

Follow `references/signature-outros.md` before final delivery. Record the profile and outro evidence with the append helper; re-review the branded file and use its final hash and measured duration at the final release gate. Preserve the original story and subtitle timeline. Do not mark a pre-outro review as a final review.


Before a new CircuitScope or personal Reel, satisfy the mandatory live CMS gate in SKILL.md. For documentary assets, retain original item URLs, rights and authenticity evidence, exact file hashes and disclosure text; use the shared documentary asset guide. A missing source, unresolved license, misleading reconstruction, or unverified private history is a reported blocker, never a passing check.
