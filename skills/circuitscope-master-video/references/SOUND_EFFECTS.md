# Sound effects (SFX) — add last, never touch the narration

Tool: `scripts/sfx_mix.py` — synthesizes effects (no copyrighted samples) and adds them UNDER the finished reel's audio.

## Unified audio mix
Use one authorized original/licensed BGM track, preferably the bundled track when available. Its presence is compatible with relevant SFX and the original outro. Do not add duplicate music or loop the bundled track. Set gain no higher than 0.20× original amplitude and target approximately -22 dB below narration; duck under speech and fade the track's end for 0.5 s. Preserve the source narration. If the BGM is missing, use an original/licensed alternative or report the omission. Measure final true peak and recheck narration against the final mix.

```
python3 scripts/sfx_mix.py reel.mp4 reel_sfx.mp4 --cues cues.json --vo vo/vo.wav --vo-offset 0.3
python3 scripts/sfx_mix.py --list
```
`cues.json`: `[{"t": 1.1, "sfx": "power_down"}, {"t": 6.0, "sfx": "whoosh", "gain": -3}]` — `t` is seconds on the FINAL video timeline (video time = voice-over time + voOffset). Optional `gain` (dB) and `pan` (-1..1).

## Why the narration cannot be affected
- For an SFX mix, the input may contain one approved BGM track; use the isolated narration for level measurements. Output audio = original narration/outro audio + SFX track, sample for sample. The narration is never filtered, ducked or re-leveled.
- SFX peak at -16 dBFS by default and are ducked a further 9 dB wherever the narrator speaks (envelope taken from the isolated `--vo` file when given).
- The script measures narration-to-SFX ratio during speech and REFUSES to write the file under 16 dB; if the sum would clip it lowers the SFX, never the voice.
- The video stream is copied untouched (`-c:v copy`); only the audio track is re-encoded (AAC 192k, 48 kHz).
- Cues inside the final 1.2 s (the original-logo outro, which has its own sting) are skipped.
- Always run the tool on the reel BEFORE delivering, using the assembled file containing narration + outro and, if requested, one BGM track, and check the printed ratio internally (it must stay >= 16 dB).

## Effect library
Existing cues: `whoosh` shot transitions · `click`/`tick` small UI beats · `relay` switch/contactor flips · `spark` faults and arcs · `power_down` blackouts/trips · `beep` UPS/meter alarms · `warn` danger/low-quality verdicts · `pop` cards/labels appearing · `hit` title impact · `riser` build-ups · `whine` motors/inverters spinning · `hum` mains hum (use sparingly, low gain) · `chime`/`success` verified results · `thunder` soft storm rumble (keep gain at -4 dB or lower).

New synthesized cues: `motor_start` / `motor_stop` for a visual motor start/stop · `air_hiss` for a brief pneumatic release · `metal_clank` for a visible mechanical engagement · `servo_move` for an actuator or servo movement · `data_burst` for a data/signal event · `static_burst` for brief communications interference · `alarm` for a clearly shown alarm state · `voltage_sweep` for a signal or measurement reveal · `capacitor_charge` for a visible capacitor charging or energy-build-up animation. These are stylized accents, not authentic recordings or proof of a machine's actual sound; use only when the corresponding event is visible and technically appropriate.

## Placement rules (sound design)
1. One effect per visual event; sync to the frame where the event is visible, not the sentence start.
2. Put `whoosh` (gain -3) on hard shot changes, `pop` on staggered cards (same spacing as the visuals).
3. Tie technical events to their physical sound: relay flip -> `relay`; arc/fault -> `spark`; blackout -> `power_down`; shown motor startup/shutdown -> `motor_start`/`motor_stop`; pneumatic release -> `air_hiss`; visible charging animation -> `capacitor_charge`; alarm -> `beep` x3 or one `alarm` cue.
4. Keep the safety/warning beat quiet and serious: a single `warn`, no jokes.
5. Avoid effects during the key sentence of the hook; let the voice carry it.
6. Under ~35 cues per minute. If it feels busy, delete cues; do not raise the level.
7. Do not use effects in the last 1.2 s outro. Do not stack more than two effects within 100 ms.
8. Keep mechanical and electronic cues restrained; do not imply an exact device sound unless the source recording supports it.

## Delivery rule (V4)
Deliver only `CircuitScope_<Topic>.mp4` (with SFX) and the cover PNG. Keep pre-SFX files, cue lists and ratio printouts in the working folder; they are internal verification, not deliverables. Use SFX only where relevant (reveals, camera transitions, exploded views, component movement, signal visualisation, labels, optics, machinery, outro uses the original sting); never excessive impacts or unrealistic machinery sounds.
