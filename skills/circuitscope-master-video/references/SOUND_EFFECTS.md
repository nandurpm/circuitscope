# Sound effects (SFX) — add last, never touch the narration

Tool: `scripts/sfx_mix.py` — synthesizes effects (no copyrighted samples) and adds them UNDER the finished reel's audio.

## BGM gate
Use the bundled `assets/music/TamilCircuitGroove.mp3` only when the finished video has no SFX/effect cues beyond narration. If any SFX or designed effect is present, omit this BGM completely; never mix this track with SFX. The original CircuitScope logo sting remains unchanged and must not be covered by BGM. When eligible, cap the supplied track at 20% linear amplitude (gain <= 0.20, approximately -14 dB relative to its decoded source; do not normalize upward) and also keep it no louder than -22 dB under narration with ducking, applying the quieter limit. Do not loop it; trim the music to the video duration only.

```
python3 scripts/sfx_mix.py reel.mp4 reel_sfx.mp4 --cues cues.json --vo vo/vo.wav --vo-offset 0.3
python3 scripts/sfx_mix.py --list
```
`cues.json`: `[{"t": 1.1, "sfx": "power_down"}, {"t": 6.0, "sfx": "whoosh", "gain": -3}]` — `t` is seconds on the FINAL video timeline (video time = voice-over time + voOffset). Optional `gain` (dB) and `pan` (-1..1).

## Why the narration cannot be affected
- For an SFX mix, the input must not contain the bundled BGM. Output audio = original narration/outro audio + SFX track, sample for sample. The narration is never filtered, ducked or re-leveled.
- SFX peak at -16 dBFS by default and are ducked a further 9 dB wherever the narrator speaks (envelope taken from the isolated `--vo` file when given).
- The script measures narration-to-SFX ratio during speech and REFUSES to write the file under 16 dB; if the sum would clip it lowers the SFX, never the voice.
- The video stream is copied untouched (`-c:v copy`); only the audio track is re-encoded (AAC 192k, 48 kHz).
- Cues inside the final 1.2 s (the original-logo outro, which has its own sting) are skipped.
- Always run the tool on the reel BEFORE delivering, using the file that contains narration + outro but no BGM, and check the printed ratio internally (it must stay >= 16 dB).

## Effect library
`whoosh` shot transitions · `click`/`tick` small UI beats · `relay` switch/contactor flips · `spark` faults and arcs · `power_down` blackouts/trips · `beep` UPS/meter alarms · `warn` danger/low-quality verdicts · `pop` cards/labels appearing · `hit` big title impact · `riser` build-ups · `whine` inverters/motors spinning up · `hum` mains hum (use sparingly, low gain) · `chime`/`success` correct/verified results · `thunder` soft low rumble for storm/lightning strikes (keep gain at -4 or lower).

## Placement rules (sound design)
1. One effect per visual event; sync to the frame where the event is visible, not the sentence start.
2. Put `whoosh` (gain -3) on hard shot changes, `pop` on staggered cards (same spacing as the visuals).
3. Tie technical events to their physical sound: relay flip -> `relay`; arc/fault -> `spark`; blackout -> `power_down`; alarm -> `beep` x3.
4. Keep the safety/warning beat quiet and serious: a single `warn`, no jokes.
5. Avoid effects during the key sentence of the hook; let the voice carry it.
6. Under ~35 cues per minute. If it feels busy, delete cues; do not raise the level.
7. Do not use effects in the last 1.2 s outro. Do not stack more than two effects within 100 ms.

## Delivery rule (V4)
Deliver only `CircuitScope_<Topic>.mp4` (with SFX) and the cover PNG. Keep pre-SFX files, cue lists and ratio printouts in the working folder; they are internal verification, not deliverables. Use SFX only where relevant (reveals, camera transitions, exploded views, component movement, signal visualisation, labels, optics, machinery, outro uses the original sting); never excessive impacts or unrealistic machinery sounds.
