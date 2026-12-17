# Curiofy sound effects

On 2026-12-17 the repository owner confirmed permission to use these 12 recordings in videos and publicly redistribute the original files on GitHub. This records the owner's confirmation. It grants no additional rights to third parties.

Restored from Git commit `c24dbbfadfba0b5b55e4213685ca9fa504c04bca`. List each chosen file in the project's assets and SFX cues. Keep cue amplitude at or below 0.20.

| Recording | Git blob SHA-1 |
| --- | --- |
| 01_GuluGulu_Cascade_2.mp3 | 220981014df9ea022fd478718933549cb2aabf0a |
| 02_GuluGulu_Cascade_4.wav | 9c472b22f4451261e2590729385d46b0d28a6a82 |
| 03_GuluGulu_Digital_3.wav | 7614951661e7d3d690fe1a76354af1b3762bd052 |
| 04_GuluGulu_Digital_4.wav | 38eec5c741df16930eacafbfc734d122b1807ffb |
| 05_GuluGulu_Cyber_Hit_2.wav | 1a7aeee814634c4c2a64f51a0aebfb21ca0d904c |
| Bass_Dive.wav | fad35fa2e34446346d9eb6e00713ed91d451a31f |
| Granular.wav | 38f652a6a2a84b294ad2cbebb7527419124d221c |
| Hit.wav | 8fd69deecb4a174f8f0d5d6f6d223d8c565d14a5 |
| Impact_Bass.wav | 36963f2ced08bf9499fa1de8a0c71422f5ea4b96 |
| Ripple_Textures.wav | 75fd37fdc223adb86b85c60e9b2bc0da15986529 |
| Swoosh_woosh.wav | 139e23fbf41c3c095af888c5cada7452f97cd47b |
| Warps.wav | 71fa2af80272c2f7f7753ba6f3409e3b56c76067 |


## 48 new synthetic effects

These CS_ cues were synthesized for CircuitScope with oscillators, noise and envelopes, without third-party samples. They illustrate actions and do not represent measured machine audio. The table follows the preview order. See catalog.json for durations, starting volumes and SHA-256 hashes of all 60 sounds.

| Preview seconds | File |
| --- | --- |
| 0.0 | CS_Breaker_Trip.wav |
| 0.72 | CS_Button_Press.wav |
| 1.29 | CS_Chapter_Chime.wav |
| 3.03 | CS_Charge.wav |
| 4.52 | CS_Confirm.wav |
| 5.74 | CS_Contactor_Clunk.wav |
| 6.56 | CS_Continuity.wav |
| 7.48 | CS_Data_Burst.wav |
| 8.36 | CS_Deep_Whoosh.wav |
| 9.72 | CS_Discharge.wav |
| 10.54 | CS_Electric_Buzz.wav |
| 11.76 | CS_End_Resolve.wav |
| 13.56 | CS_Fan_Spinup.wav |
| 15.56 | CS_Gear_Mesh.wav |
| 16.81 | CS_Glass_Tick.wav |
| 17.64 | CS_Keypad.wav |
| 18.32 | CS_Latch_Lock.wav |
| 19.14 | CS_Low_Impact.wav |
| 20.32 | CS_Motor_Ramp.wav |
| 22.07 | CS_Oscilloscope.wav |
| 23.01 | CS_PLC_Fault.wav |
| 24.13 | CS_PLC_Run.wav |
| 25.07 | CS_Paper_Flip.wav |
| 25.99 | CS_Pneumatic_Release.wav |
| 27.03 | CS_Power_Down.wav |
| 28.28 | CS_Proximity.wav |
| 29.48 | CS_Ratchet.wav |
| 30.61 | CS_Relay_Close.wav |
| 31.2 | CS_Relay_Release.wav |
| 31.82 | CS_Reveal.wav |
| 33.16 | CS_Reverse_Swell.wav |
| 34.76 | CS_Scan.wav |
| 35.56 | CS_Sensor_Trigger.wav |
| 36.39 | CS_Servo_Move.wav |
| 37.41 | CS_Signal_Pulse.wav |
| 38.05 | CS_Soft_Pop.wav |
| 38.72 | CS_Soft_Swipe.wav |
| 39.67 | CS_Solenoid_Plunger.wav |
| 40.42 | CS_Static_Snap.wav |
| 41.06 | CS_Stepper_Accelerate.wav |
| 42.34 | CS_Stepper_Index.wav |
| 43.46 | CS_Time_Tick.wav |
| 44.08 | CS_Toggle_Switch.wav |
| 44.75 | CS_Transformer_Hum.wav |
| 46.66 | CS_VFD_Start.wav |
| 48.54 | CS_VFD_Stop.wav |
| 50.2 | CS_Valve_Shift.wav |
| 51.09 | CS_Zoom_In.wav |

Example project entries after copying the selected sound into the project audio folder

```json
{"assets":[{"path":"audio/CS_Relay_Close.wav","source":"CircuitScope procedural synthesis","license":"Original synthetic audio for CircuitScope"}],"sfx":[{"path":"audio/CS_Relay_Close.wav","start":1.0,"duration":0.19,"volume":0.08}]}
```
