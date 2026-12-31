# Cast add-on for story-reel-animator
Cast Add-on (51 entries) was visually validated as individual SVG tiles: all 38 CAST entries in standing, walk, sit, and dance states, plus all 13 ANIMAL entries as static assets. The validation produced no browser errors or missing renders. Dance now gives free, prop-free arms an alternating high/low expressive motion; explicit hand targets and hand-held props are preserved.
- cast.js       : base person() rig + first 21 characters and animals (static sheets, talk, wave)
- cast_pose.js  : use INSTEAD of cast.js for dance / walk / sit (set window.ANIM={pose,ph,k,...})
- cast2.js      : 30 more characters; load after cast.js or cast_pose.js
Load order: engine/defs.js, core.js, rig.js, (props.js, fx.js, sets.js), cast(.js|_pose.js), cast2.js, story.js
Call: CAST.post(), CAST.tea(), ... ; animals are SVG strings: ANIMAL.cow
The `toddler` has no walk/sit/dance implementation in these files and remains a static standing render in those three pose modes. Animals are static assets and do not use human pose control. Mouth movement is a fixed pattern, not lip-sync.
