# Engine reference

The frame is an SVG 1080 wide x 1920 tall. `window.renderAt(t)` draws time `t` (seconds); the renderer calls it for
every frame, so everything must be a pure function of time. Load order (template `index.html`): `defs.js`,
`core.js`, `fx.js`, `props.js`, `rig.js`, `animals.js`, `sets.js`, then the project's `timing.js` and `story.js`.

## story.js

```js
function s1(T,t){ /* T = time since this shot began (can be slightly <0 or >length during dissolves), t = video time */
  const cam={z:lerp(1.1,1.0,ease(ramp(T,0,3))),cx:540,cy:960};
  let g=layer(cam,.8,`<g filter="url(#b4)">${kitchenBack(t)}</g>`);   // background
  g+=layer(cam,1, /* subject */ '');
  g+=grade('#ffe2b0','#6a3a1c',.3);
  return g;
}
window.STORY={
  dur:20, voOffset:0.3, dissolve:0.4, captions:'ml',              // 'ml' = 'native' = 'ta' (spoken language only, default) | 'both' | 'en'
  shots:[{a:0,b:3,f:s1},{a:3,b:6,f:s2,cut:true}, ...],           // contiguous, video time; cut:true = hard cut into it
  title:{ml:'കണ്ണട',                                             // or native:'…' / ta:'…'
         en:'Kannada',meaning:'the spectacles',handle:'',at:17.6},  // card fades in at `at`
  // words/phrases/english normally come from timing.js; define here to override
};
```

`index.html` sets `--capTop` (top of caption block, px) and `--titleTop` (top of title card).

## core.js — maths, time, camera

| Function | Use |
|---|---|
| `lerp(a,b,k)`, `clamp(x,a=0,b=1)` | basics |
| `ramp(t,a,b)` | 0 before a, 1 after b, linear between — the main animation driver |
| `ease(k)`, `easeOut(k)`, `easeIn(k)`, `back(k)` | easing curves (back = slight overshoot, for pops) |
| `mul(seed)` | seeded random generator: `const r=mul(7); r()` → 0..1 |
| `uid(prefix)` | unique id for inline gradients/clipPaths (reset every frame) |
| `f1(x)` | number → string with 1 decimal (keeps SVG small) |
| `blinkAt(t,[times])` | 0..1 blink amount around the given times; pass as `blink:` to a character |
| `layer(cam,depth,svg)` | camera transform. `cam={z,cx,cy}`: zoom and the world point at frame centre. depth 1 = subject, <1 background (moves less), >1 foreground |

## fx.js — light and atmosphere

| Function | Use |
|---|---|
| `godRays(t,{x,y,w,ang,len,n,op,seed})` | soft light shafts from a window starting at box (x,y,w), angle from vertical |
| `dust(t,{seed,n,x0,x1,y0,y1,col,size,op,big})` | floating specks; `big` adds blurred bokeh discs |
| `steam(t,x,y,{h,w,n,op,seed})` | rising steam wisps |
| `glow(x,y,r,op,id='glowWarm')` | warm radial bloom (lamps, fire, windows) |
| `grade(top,bottom,op,mode='soft-light')` | full-frame colour grade; modes: soft-light, multiply, screen, overlay |
| `rain(t,{seed,n,len,speed,ang,w,op,x0,x1,y0,y1,col,filter})` | rain streaks |
| `ripples(t,cx,cy,rx,ry,{seed,n,period,max,squash,col,op,w})` | rain rings on puddles |

## rig.js — characters (front view, origin = head centre, body hangs below to y≈1130)

**Common options:** `x, y, s` (position/scale), `blink`, `lookX, lookY` (-1..1), `smile` (0..1; >.5 shows teeth),
`mouth` (0..1 audio-driven lip-sync opening), `headTilt` (deg), `headDY`, `browUp`, `grey` (grey hair), `glasses`, `mustache`, `beard`.

| Function | Options |
|---|---|
| `man(o)` | `shirt, shirtD` (colour, shade), `check` (check-pattern colour), `lower:'mundu'|'trousers'`, `pant`, `swing` (-1..1 arm/feet sway), `wet` (0..1 rain on shoulder), `umb:{tilt,…}` (umbrella in right hand, grip at `MAN_GRIP`) |
| `kid(o)` | school uniform with bag straps; `shirt, shirtD, shorts, badge, legPhase` |
| `woman(o)` | blouse + saree, bun, bindi, earrings, bangles: `blouse, blouseD, saree, sareeD`, `noLower` (hide the skirt, for behind-counter shots), `hands:{L:[x,y],R:[x,y]}` wrist targets in local coords (elbows solve automatically), `handAng:{L,R}` finger direction (deg, 90 = down), `part:'body'|'hands'|'all'` |
| `head(o)` | just a head (`kid`, `woman` flags) — for close-ups or new bodies |
| `handTop(W,ang,{len,col,s,bangle,w})` | forearm + hand seen from above reaching in from outside the frame; W = wrist, ang = finger direction |
| `handHang(W,ang,col,s)` | open hand at wrist W |
| `gripHand(x,y,col,s,flip)` | fist around a vertical handle |
| `limb(A,B,wa,wb,col)` | tapered arm/leg segment with soft edge and shading |
| `sleeve(S,E,{w,len,col,dark,top})` | short sleeve over an upper arm from shoulder S toward elbow E |
| `elbowFor(S,W,l1,l2,side)` | two-bone IK: elbow position for shoulder S and wrist W |
| `bangles(W,E,{cols,w})` | bangles on a forearm |

**Behind a counter:** draw `woman({...A,part:'body'})`, then the counter and the objects on it, then
`woman({...A,part:'hands'})` so the hands rest on top. Same idea for any new body: upper arm → torso → sleeve →
forearm → hand.

**Making a new character:** copy the structure of `man()`/`woman()` (torso path + clipPath + shadeX shading, limbs
behind the torso, sleeves over them, head last) and change the clothes, colours and proportions. Skin colours used:
adult `#9c6643`, woman `#97603f`, child `#a8714b`.

### v2 character options (all optional; omitted = unchanged look)

| Option | Works on | Meaning |
|---|---|---|
| `skin`, `skinD` | `man kid woman head girl youth elder handTop` | `'deep'`, `'medium'`, `'light'` or `'#rrggbb'`; `skinD` = shade |
| `build` | figures | body width, `0.85` slim … `1.35` broad (default 1) |
| `height` | figures | scale about the feet (default 1); feet stay on the floor, hand targets stay put |
| `expr` | figures, `head`, `eye` | `'sad' 'worry' 'firm' 'shock' 'tears' 'downcast'` (overrides `smile`) |
| `tears` | same | `true` or 0..1 glistening tear |
| `look`, `lid` | same | `'down' 'side-left' 'side-right'`; `lid` 0..1 lowers the upper lid |
| `hang` | `man` | right arm rests at the side (use whenever he has no umbrella) |
| `handR`, `holdR` | `man` | right wrist target `[x,y]` and an SVG object held there |
| `hairCol`, `hairStyle` | `head` | hair colour; `'girl'` or `'long'` |

| Preset | Options (plus the above) |
|---|---|
| `girl(o)` | `shirt, pinafore, pinaforeD, ribbon, legPhase`; feet at y≈792 like `kid` |
| `youth(o)` | `gender:'woman'|'man'`, `outfit:'kurta'|'casual'`, `top, topD, pant, dupatta, hands, handAng, part, noLower`; feet y≈1128 |
| `elder(o)` | `gender:'woman'|'man'`, `stick`, `stoop` 0..1; grey hair by default; other options pass to `woman`/`man` |
| `teaShopChettan(o)` | white banyan, checked teal lungi, shoulder thorthu, chaya glass (`prop:true/false`); feet y≈1128 |
| `autoDriver(o)` | khaki shirt & trousers, beard, key ring (`prop:true/false`); feet y≈1128 |
| `policeConstable(o)` | khaki uniform, epaulettes, belt, peaked cap with brass badge; feet y≈1128 |
| `schoolTeacher(o)` | purple blouse, pastel pink cotton saree, glasses, book (`prop:true/false`); feet y≈1128 |
| `nurse(o)` | white uniform & cap with red cross, stethoscope (`prop:true/false`); feet y≈1128 |
| `fisherman(o)` | off-white vest, folded blue lungi, red headcloth, cast net (`prop:true/false`); feet y≈1128 |
| `farmer(o)` | olive shirt, folded brown mundu, white thalekettu, shoulder thorthu, wooden spade (`prop:true/false`); feet y≈1128 |
| `postman(o)` | khaki uniform, round cap with red band, glasses, crossbody leather satchel & letter (`prop:true/false`); feet y≈1128 |
| `liftTechnician(o)` | blue workwear, orange hi-vis reflective straps, yellow hard hat, 415V multimeter (`prop:true/false`); feet y≈1128 |
| `tamilBride(o)` | maroon silk blouse, emerald silk saree with gold/maroon zari border, oddiyanam, gold necklaces, netti chutti & jasmine, red-white garland (`garland:true/false`); feet y≈1128 |
| `tamilGroom(o)` | ivory silk shirt, cream silk veshti with gold/maroon zari border, angavastram over right shoulder, red-white garland (`garland:true/false`); feet y≈1128 |
| `busConductor(o)` | khaki uniform, brown ticket bag & ticket pad (`prop:true/false`) |
| `shopkeeper(o)` | light blue shirt, white mundu, brown RICE sack (`prop:true/false`) |
| `keralaBride(o)` | emerald blouse, crimson kasavu saree, gold necklaces, jasmine, garland (`garland:true/false`) |
| `keralaGroom(o)` | cream silk shirt, kasavu mundu, red-white garland (`garland:true/false`) |
| `toddler(o)` | yellow romper, barefoot (feet y≈792 like `kid`) |
| `doctor(o)` | white coat, glasses, pocket pen, stethoscope (`prop:true/false`) |
| `siteEngineer(o)` | white hard hat, glasses, blue shirt, blueprint drawing (`prop:true/false`) |
| `electricalLineman(o)` | orange hard hat, khaki shirt, insulated hook rod (`prop:true/false`) |
| `softwareDeveloper(o)` | glasses, dark navy shirt, jeans, silver laptop (`prop:true/false`) |
| `securityGuard(o)` | navy cap, light blue shirt, belt, wooden lathi (`prop:true/false`) |
| `deliveryRider(o)` | white/orange helmet, orange shirt, yellow parcel (`prop:true/false`) |
| `soldier(o)` | olive camo uniform, beret, belt |
| `carpenter(o)` | terracotta shirt, brown apron, hammer (`prop:true/false`) |
| `mason(o)` | red headcloth, off-white shirt, thorthu, folded mundu, trowel (`prop:true/false`) |
| `tailor(o)` | glasses, teal shirt, yellow measuring tape, scissors (`prop:true/false`) |
| `cook(o)` | white chef hat, white shirt & apron, steel ladle (`prop:true/false`) |
| `barber(o)` | off-white shirt, slate trousers, scissors & comb (`prop:true/false`) |
| `milkman(o)` | white shirt, thorthu, green checked lungi, aluminum milk can (`prop:true/false`) |
| `chendaDrummer(o)` | cream vest, white mundu, red strap, chenda drum & sticks (`prop:true/false`) |
| `painter(o)` | white cap, paint-splattered shirt, blue paint roller (`prop:true/false`) |
| `sanitationWorker(o)` | teal blouse, blue saree, neon hi-vis vest, long broom (`prop:true/false`) |
| `flowerSeller(o)` | orange blouse, purple saree, flower basket & jasmine string (`prop:true/false`) |
| `fishSeller(o)` | blue blouse, golden saree, fish basket balanced on head (`prop:true/false`) |
| `vegetableVendor(o)` | grey hair, maroon blouse, green saree, produce basket (`prop:true/false`) |
| `collegeStudent(o)` | glasses, blue kurta, yellow backpack straps, red notebook (`prop:true/false`) |
| `classicalDancer(o)` | red & golden-yellow silk dance costume, temple jewellery, jasmine, mudra pose |
| `kabaddiPlayer(o)` | sleeveless yellow sports jersey (`num:7`), blue shorts, barefoot |

Floor line: a figure with head at `y` and scale `s` stands at `y + 1128*s` (`woman man youth elder`) or
`y + 792*s` (`kid girl`).

## animals.js

| Function | Use |
|---|---|
| `blackCat(x,y,t,{s,walk,dir,blink,tail,eyes})` | side view, origin = ground; `walk` 0..1 leg cycle (move `x` yourself); `dir` 1 right / -1 left |
| `crow(x,y,t,{s,dir,fly,caw})` | perched (origin = feet) or `fly:true` (origin = body); `caw` 0..1 or automatic |
| `villageDog(x,y,t,{s,dir,wag,sit,col})` | indie dog standing or sitting, wagging tail; origin = ground |
| `cow(x,y,t,{s,dir,blink,col})` | red-brown Kerala cow with cream patch, curved horns, red collar & brass bell, swishing tail; origin = ground |
| `goat(x,y,t,{s,dir,blink,col})` | cream goat with brown patch, short curved horns, chin beard & wagging tail; origin = ground |
| `hen(x,y,t,{s,dir,blink,col})` | courtyard brown hen with red comb & wattle, bobbing/pecking head animation; origin = ground |
| `templeElephant(x,y,t,{s,dir,blink})` | ceremonial elephant with golden nettipattam, tusks, flapping ears & swaying trunk |
| `parrot(x,y,t,{s,dir,blink})` | green Indian ringneck parrot with red beak on wooden branch |
| `buffalo(x,y,t,{s,dir,blink})` | dark charcoal water buffalo with wide curved horns & swishing tail |
| `duck(x,y,t,{s,dir,blink})` | white backwater duck with orange bill & feet |
| `rabbit(x,y,t,{s,dir,blink})` | light-grey bunny with tall pink ears & fluffy white tail |
| `squirrel(x,y,t,{s,dir,blink})` | striped Indian palm squirrel with bushy tail holding a nut |
| `peacock(x,y,t,{s,dir,blink})` | royal blue peacock with fanned emerald eyespot feathers |
| `fish(x,y,t,{s,dir})` | orange river fish with swimming tail & rising bubbles |
| `frog(x,y,t,{s,dir,blink})` | green monsoon frog with gentle hop & blink |
| `butterfly(x,y,t,{s,dir})` | orange-and-yellow garden butterfly with flapping wings |

## sets.js — places

| Function | Use |
|---|---|
| `village(t,{walk,warm})` | perspective village path toward the horizon, palms, house, puddles; `walk` (metres) scrolls the ground toward the camera — use it for walking-toward-camera shots |
| `proj(X,Z)` | ground point (X metres sideways, Z metres ahead) → screen [x,y] for `village` |
| `palm(x,y,s,lean,t)`, `fgGrass(t,side)` | coconut palm; blurred foreground grass at the left (1) or right (-1) edge |
| `groundTop(t,{scroll})`, `personTop(x,y,{s,shirt,hair,wet,bag,rot})` | wet ground and people seen from above |
| `kitchenBack(t,{mood})`, `kitchenLight(t,{mood})` | Kerala kitchen wall: barred window, shelf of steel vessels, wood hearth with fire and pot; mood `'morning'|'dusk'` |
| `counterFront(y,{mood})` | counter top edge at y, in front of a character |
| `sitoutFront(t,{mood,pillars})` | Kerala veranda: tiled roof, pillars, garden; mood `'morning'|'evening'|'dusk'`; floor y≈1430–1600 |
| `streetBusStop(t,{mood,trash})` | road, kerb/drain, bus shelter, pole and wires; `trash` = litter count; mood adds `'day'` |
| `chayakada(t,{mood,part})` | tea shop: jars, boiler with steam, newspaper; counter top y≈1235. Person behind it: `chayakada(t,{part:'back'})`, the person, then `chayakadaFront(t)` |
| `roomMirror(t,{mood,mirrorX,mirrorY,mirrorW,mirrorH,reflection})` | bedroom wall, barred window light, dresser, framed mirror; `reflection` is SVG in mirror-centre coordinates |
| `lampFront(x,y,t,s)` | kerosene lamp with flickering flame and glow |
| `parcelFront(x,y,s,tie)` | tied banana-leaf parcel (tie 0..1) |
| `counterTop(t,{mood,bars})` | wooden table seen from above, sun through window bars |
| `leafTop(cx,cy,w,h,rot)`, `riceTop(cx,cy,r,{seed,sc})`, `eggTop`, `pickleTop`, `chilliTop` | food seen from above |

## props.js — objects and text inserts

| Function | Use |
|---|---|
| `umbrellaFront({x,y,s,tilt,R,L,Hc,t,splash,open})`, `umbrellaTop({cx,cy,R,rot,sx,sy,t,op})` | black umbrella, front / from above |
| `noteCard(x,y,lines,{w,h,rot,size,font,col,paper,ruled,hand,reveal})` | paper note / letter / slip with real text (Malayalam OK); `reveal` 0..1 writes line by line |
| `calendarPage(x,y,{top,day,next,flip,circle,s,brand})` | tear-off wall calendar: `top` = month line, `day` = date shown, `flip` 0..1 lifts that page away to show `next`, `circle` 0..1 draws a red circle round the visible date, `brand` = text on the red header |

| `whisperTag(x,y,text,{op,rot,size,font,col,blur,strike})` | floating remark (gossip, body shaming); `strike` 0..1 crosses it out |
| `mirrorFrame(x,y,{w,h,reflection,rot,s,crack})` | wall mirror with clipped reflection; `crack` 0..1 |
| `lemonChilli(x,y,t,{s,sway})` | drishti bundle hanging from a nail at x,y |
| `vilakku(x,y,t,{s,lit})` | brass nilavilakku, base at x,y |
| `phoneCard(x,y,lines,{title,time,w,h,s,rot,font})` | phone with chat / forwarded messages |
| `dustbin(x,y,{s,col,label,open,lidAng})` | waste bin, bottom centre at x,y |
| `litterProp(x,y,{type,s,rot,col})` | `'wrapper'|'bottle'|'cup'` |
| `hornWaves(x,y,t,{s,dir,op,col})` | noise arcs |

Names the engine already uses globally (for example `P`, `V`, `W`, `H`, `EDGE`) cannot be re-declared with
`const`/`let` in `story.js`; `render.py check` prints the error if you do. The v2 presets, animals, props and sets
can be shadowed safely by a `story.js` of your own.

## defs.js — shared filters and gradients

Blur filters `b2 b4 b8 b14 b22`, `grain`. Gradients: `skinA skinC skinW cheek hairG shadeX mundu bagG woodG woodTop
steelG brassG skinDeep skinMed skinLight catBlack leafG riceG eggG glowWarm rayG canopyF canopyTop puddle skyG pathG grassG haze`. Use as `fill="url(#steelG)"`.
Gradients you define inside a shot need `uid()` ids so dissolving shots do not collide.

## Fonts

`Manjari` (Malayalam captions and in-scene text), `Mukta Malar` (Tamil captions and in-scene text),
`Quicksand` (English captions and labels), `Baloo Chettan 2` / `Baloo Thambi 2` (Malayalam / Tamil title).
All are bundled. Use them in SVG `<text font-family="...">`.

## render.py

| Command | Use |
|---|---|
| `render.py P stills 0.5 2 4` | stills at chosen times |
| `render.py P stills --auto` | 1–2 frames per shot plus mid-dissolves, from `STORY.shots` (can be combined with times) |
| `render.py P stills --auto --guides` | adds approximate Reels/Shorts UI zones to `work/sheet.jpg` only |
| `render.py P check` | shots start at 0, no gaps/overlaps, end at `dur`, `title.at < dur`, `audio/mix.wav` matches |
| `render.py P video --name N` | render and encode; stops if `audio/mix.wav` length differs from `dur` by more than 0.1 s |

## Cast Add-on (`engine/cast.js`, `engine/cast_pose.js`, `engine/cast2.js`)

See `references/GEMINI_NOTES.md` for full add-on notes.
- **Load order:** `defs.js` → `core.js` → `rig.js` → `animals.js` → (`props.js`, `fx.js`, `sets.js`) → `cast.js` (or `cast_pose.js` for dance/walk/sit) → `cast2.js` → `story.js`.
- **Calling:** `CAST.tea()`, `CAST.post()`, `CAST.doc()`, etc.; animals are SVG strings on `ANIMAL.*` (`ANIMAL.cow`, `ANIMAL.peacock`, etc.).
- **Pose control (`cast_pose.js`):** set `window.ANIM = {pose: 'dance'|'walk'|'sit', ph: 0..1, k: 0..1}` before calling `CAST.*()`.
