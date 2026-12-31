# Cast add-on for story-reel-animator
Draft characters (51), tested only as short silent clips.
- cast.js       : base person() rig + first 21 characters and animals (static sheets, talk, wave)
- cast_pose.js  : use INSTEAD of cast.js for dance / walk / sit (set window.ANIM={pose,ph,k,...})
- cast2.js      : 30 more characters; load after cast.js or cast_pose.js
Load order: engine/defs.js, core.js, rig.js, (props.js, fx.js, sets.js), cast(.js|_pose.js), cast2.js, story.js
Call: CAST.post(), CAST.tea(), ... ; animals are SVG strings: ANIMAL.cow
The toddler has no walk/sit/dance in these files. Mouth movement is a fixed pattern, not lip-sync.
