---
name: circuitscope-outro
description: Always use when creating or finishing ANY CircuitScope reel, short, explainer or animated video (including ones made with story-reel-animator, circuitscope-video-studio or reel-editor). Appends the original CircuitScope logo outro (about 1.6 s, with a soft sting) as the final step, so every video ends with the brand reveal automatically.
---
# CircuitScope outro (automatic)

Every finished CircuitScope video must end with the logo. Do this as the LAST step of any video job, without being asked:

1. Finish the video + audio mux as usual (1080x1920, 30 fps).
2. From the installed skill root, run: `python3 sources/circuitscope-outro/outro.py final_without_outro.mp4 final.mp4`
   (defaults: 1.6 s logo, 0.4 s dissolve, soft sting, audio faded out at the end).
3. Master Video has no default maximum. Preserve the complete supplied narration and its 0.4 s lead and 0.6 s tail; append the 1.6 s logo with a 0.4 s overlap (+1.2 s net). Default total is narration +2.2 s (65.0 s -> 67.2 s). Honor only an explicit maximum; report conflicts before rendering. Never trim or accelerate narration.
4. Use `logo.png` from this folder unless the user uploaded a newer logo. Never redesign, crop, recolour or stretch it (it is fitted to width on white).
5. Do not add narration over the outro. Record internally that the outro was appended; do not deliver a separate report unless explicitly requested.

## Version 4 notes
- Light-mode (white) outro is the permanent default and the approved signature; keep the same animation, position, duration and sting in every video. `--bg` only changes the letterbox colour around the untouched logo raster (the shipped PNG has a white field, so white is the safest choice).
- Output is 30 fps, H.264 yuv420p, AAC 48 kHz. Apply exactly once; `create.py` in circuitscope-video-studio already calls it.
- Never recolour, redraw, crop, stretch or replace `logo.png`; use a newer logo only if the user supplies one.
