# Story Reel Animator reference assets

These files are visual and motion references for the bundled cast add-on and the 1080×1920 story-reel workflow. They are regression/reference assets, not engine inputs: the renderer remains fully code-drawn from `engine/`.

## Cast sheets

- `New_Cast_Sheet_1.png`, `New_Cast_Sheet_2.png`, and `New_Cast_Sheet_4.png` — original cast reference sheets for the first character groups and the compact final group.
- `More_Characters_1.png` through `More_Characters_5.png` — additional character and community-role reference sheets.

Use these sheets when selecting a character, checking costume/prop identity, or comparing a new cast addition against the established warm hand-made visual language.

## Movement references

- `Walking_Test_All_Characters.mp4` — walking coverage reference.
- `Sitting_Test_All_Characters.mp4` — sitting coverage reference.
- `Dance_Test_All_Characters.mp4` — dance coverage reference.
- `All_Characters_Movement_Test_v2.mp4` — combined movement regression reference.
- `Tamil_Wedding_Pair_Movement_Test.mp4` — wedding-pair movement and interaction reference.

These clips are useful for visual comparison while editing `cast_pose.js`. They do not replace the documented pose API: `window.ANIM = {pose: 'walk'|'sit'|'dance', ph: 0..1, k: 0..1}`. The `toddler` remains the documented exception without human walk/sit/dance implementation.

## Finished example reference

- `Kaditham_Tamil_Story_Reel_Final.mp4` — finished 1080×1920 Tamil story-reel reference for pacing, captions, shot composition, camera drift, sound integration, and end-card treatment.

The examples shipped with the skill remain the executable source-of-truth. These uploaded media files are included for human/Gemini visual review and regression comparison only.
