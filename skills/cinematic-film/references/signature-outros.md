# Language-specific signature outros for Reels

The user approved these rules for all newly produced and re-rendered Reels on 15 December 2026. Do not edit, delete, replace, or republish existing posts or scheduled posts automatically.

| Profile | Narration | Required outro | Added runtime |
|---|---|---|---|
| `personal-ml` | Malayalam, personal Instagram Reels | Exact bundled `assets/outros/NKM_Signature_Outro_V2.mp4`: golden NKM monogram, original personal handle, original sound | 3.00 s, no overlap |
| `circuitscope-ta` | Tamil Reels | Approved CircuitScope MP4 (ENGINEERING • TECHNOLOGY • SCIENCE) via `sources/circuitscope-outro/outro.py` | 1.20 s net (1.60 s logo, 0.40 s dissolve) |

Never swap brands, use an older NKM design, recreate or redesign either outro, or append both. Never add narration or subtitles over the outro. Preserve all words and the complete source narration. Finish the original story, credits, English captions and soundtrack before appending. Add appropriate narration-free tail for Tamil (at least 0.60 s, measured); use the approved canonical 3-second clip’s final 1.6-second excerpt, retaining the 0.4-second dissolve and 1.2-second net duration. For Malayalam, retain the full approved three-second clip; use the story's existing endpoint, not a crossfade that truncates the clip or overlaps narration. The asset is SHA-256 pinned. No fallback if missing or altered.

## Automatic finishing step

For each such Reel select the profile from the verified language/account. Render the unbranded master first (native 1080x1920, 30 fps, H.264/yuv420p, AAC stereo 48 kHz). Confirm visually that the input does not already contain an outro. Use a new output filename and a fresh project manifest. For a premium project use `--project` so the evidence is bound to the final file.

```bash
python scripts/append_signature_outro.py project/out/master.mp4 project/out/final.mp4 --profile personal-ml --project project --confirm-unbranded
python scripts/append_signature_outro.py project/out/master.mp4 project/out/final.mp4 --profile circuitscope-ta --project project --confirm-unbranded --confirm-tamil-tail
```

The Tamil generator resolves from sibling `../circuitscope-master-video/sources/circuitscope-outro/outro.py` in the repository. For a standalone skill installation, pass the actual trusted installed generator using `--cs-generator`; it must have the hash-pinned CircuitScope_Outro_3s.mp4 next to it. Do not duplicate the canonical asset in this skill or substitute a regenerated end card. If CircuitScope Master Video already applied the approved outro, **do not run the appender**. For Cinematic Film premium verification, use the unbranded source to run the appender once and record evidence, rather than claiming a previous render has been verified. Other languages and non-Reel films retain their original behavior unless the user specifies branding.

## Verification

Check actual runtime: unbranded video plus 3.00 s (Malayalam, rounded to frame; if the base audio is slightly longer the last frame is held), or 1.20 s (Tamil). The story and subtitle timing remain unchanged. Confirm the correct logo and signature sound, readable text, no duplicate outro, no narration clipped or audible over the outro, final audio levels and absence of black frames. Do the original premium final checks with `--duration` set to the measured **branded** runtime; the verifier allows the declared net outro extension instead of requiring the branded duration to equal the narration timeline. Do not claim manual visual/audio review from decoding alone. The helper produces a JSON evidence file for internal use and resets earlier manual review flags when updating the premium manifest; complete new review and hash on the branded output. Keep the intermediate/report private unless requested.

The bundled personal outro is user-approved branding media, not an archival image. Do not use it on CircuitScope or unrelated videos. The original film engine and MIT notice are preserved.
