---
name: curiofy-3d-camera-4k-motion
description: Create True Native 4K UHD (2160x3840, 30fps, under 20 MB) Alight Motion-style Continuous 3D World-Space Camera Motion-Graphics Reels dynamically adapted to any Malayalam or English voiceover. Mixes dual alternating studio backgrounds (Crisp White + Extreme-Corner Soft-Blurred Rotating Starbursts & Luminous Diagonal Accent Glow + Centered White Circular Grid), dynamic bottom/side motion bars and diverse visual elements (never repeating the same props across Reels), real Red/Green-screen keyed videos and keyed transitions from the public Curiofy Master Edit Kit, smooth luminance-alpha iOS notification cascades (single-take zero-stutter + ultra-quiet ping), bespoke 3D CSS animated props, exact Curiofy kinetic text animations, prominent Gulu-Gulu SFX + Bass Dive 3D zoom-outs, and -14 LUFS mastering.
---

# Curiofy 3D Camera 4K Motion-Graphics Reel Skill (V3 Flagship)

## MANDATORY STEP 0 — ASK FOR COLOR THEME FIRST!
**Before writing a single line of scene code or rendering any video**, you MUST ask the user which **Color Theme** they want for this Reel (unless they already specified exact colors in their prompt). Offer clean presets plus custom hex:
1. **Curiofy Pearl & Violet** (`bg: #FFFFFF`, `glowStart: #DCCBFF`, `accent: #6D28D9`, `accentLight: #A78BFA`, `ink: #14111F`)
2. **Apple Crisp White & Blue** (`bg: #FFFFFF`, `glowStart: #DBEAFE`, `accent: #0071E3`, `accentLight: #60A5FA`, `ink: #0F172A`)
3. **Editorial Emerald & Ivory** (`bg: #FFFFFF`, `glowStart: #D1FAE5`, `accent: #059669`, `accentLight: #34D399`, `ink: #0B1914`)
4. **Studio Crimson & Pearl** (`bg: #FFFFFF`, `glowStart: #FEE2E2`, `accent: #DC2626`, `accentLight: #F87171`, `ink: #181113`)
5. **Obsidian Dark & Neon Accent** (`bg: #0B0A10`, `glowStart: #2E1065`, `accent: #8B5CF6`, `accentLight: #C4B5FD`, `ink: #F8FAFC`)
6. **Custom Brand Colors** (user-provided primary + background hex)

---

## CURIOFY MASTER EDIT KIT (PUBLIC ANYONE-WITH-THE-LINK ASSETS)
Always pull official fonts, background music, brand logos, keyed transitions, and motion-graphics video elements from the **Curiofy Master Edit Kit** (shared publicly as **Anyone with the link — Viewer**):

- **Curiofy Master Edit Kit (Root Folder — Public Link)**:
  `https://drive.google.com/drive/folders/1Xp7lDrL9muj_qErshNOVvg5EztY47V0R`
- **`05_Fonts` (Mandatory Typography)**:
  `https://drive.google.com/drive/folders/1UXdzkXj5fB4JfvmxXQrDE8wyapwmiIIW`
  - **Malayalam**: `AnekMalayalam-Medium.ttf` (primary display/kinetic text) & `AnekMalayalam-Regular.ttf` (secondary/sub-lines).
  - **English & Numbers**: `SFPRODISPLAYBOLD.OTF` (hero English keywords, stats, prices) & `SFPRODISPLAYMEDIUM.OTF` (clean UI/labels).
  - **Rule**: Embed fonts via Base64 `@font-face` (`font-family: 'AnekML'` and `'SFPro'`) inside HTML and wait for `await document.fonts.ready`. NEVER fall back to generic system fonts!
- **`01_Background_Music` (Default BGM)**:
  `https://drive.google.com/drive/folders/1ZBWySo1c8vqulUa1OEtp3D-s2JxGsg9l`
  - Default signature track: `Playboi_Carti_feat._the_Weekend_-_Timeless_instrumental_(mp3.pm) (1).mp3` (softly ducked to `volume=0.14` with clean fade-in/out). Browse other tracks in this folder whenever the mood calls for variety.
- **`06_Overlays_Transitions` (Keyed Real Transitions)**:
  - Pull real green-screen transitions (e.g., `02_GreenScreen_Diagonal_Liquid_Brush_Wipe.mp4`, `04_GreenScreen_Liquid_Splash_Bubble_Wipe.mp4`), chroma-key out the green background, tint to the active theme accent (e.g., Curiofy Violet `#7C3AED`), and trigger across major station cuts!
- **`07_Brand_Logos_Elements` (Official Brand Logos & Icons)**:
  `https://drive.google.com/drive/folders/1QiA9r4sZiFIGtB9fAi7Tywz1onsqYEYZ`
  - Contains official logos (`Chatgpt.png`, `Logo_Google_Gemini_Star_Color.jpg`, `Logo_Google_Drive.jpg`, `Logo_Claude_*`, `Logo_ElevenLabs_*`, `Logo_Alight_Motion.jpg`, etc.).
  - **Clean White-to-Alpha Matting Rule**: Convert any `.jpg` logo with a white background to a transparent `.png` via border flood-fill or soft white-to-alpha matting before embedding. **NEVER display ugly white square boxes around logos!**
- **`08_Motion_Graphics_Video_Elements` (Red-Screen & Green-Screen Motion Clips)**:
  `https://drive.google.com/drive/folders/13ys9ByhRKvL6_hpkRUNf7dt75CEPDrmD`
  - **Open Selection & Variety Rule**: Browse and pick **fresh, voiceover-matched motion-graphics video elements** from this folder for every new Reel (`Multitasking.mp4`, `Pointing.mp4`, `Working.mp4`, `Holding bag of money.mp4`, `75_White_Robot_GreenScreen.mp4`, `69_Light_Bulb_GreenScreen.mp4`, `70_Golden_Trophy_GreenScreen.mp4`, etc.).
  - **Large File (>10 MB) Download Pattern**: If a Drive tool hits a 10 MB limit on a publicly shared file (like `Multitasking.mp4`), download it directly via `curl -L "https://drive.usercontent.google.com/download?id=<TARGET_FILE_ID>&export=download&confirm=t"`.
  - **Red-Screen & Green-Screen Chroma-Keying**:
    - **Red-Screen clips** (like `Multitasking.mp4`): Compute `r_dom = r - max(g, b)`, smooth alpha `clip(1 - (r_dom - 18) / 48, 0, 1)`, and despill `r_out = min(r, max(g, b) + 6)` where `r_dom > 12`. Keep full horizontal width so hands/fingertips are never clipped!
    - **Green-Screen clips**: Compute `g_dom = g - max(r, b)`, smooth alpha `clip(1 - (g_dom - 12) / 36, 0, 1)`, and despill `g_out = min(g, max(r, b) + 6)` where `g_dom > 6`.
- **`02_SFX` & `Gulu_Gulu_Modern_Motion_SFX` (Extended SFX Libraries)**:
  - `02_SFX`: `https://drive.google.com/drive/folders/1xLRXU6ONaAjzerRKNwsdaOFzht9undPH`
  - `Gulu_Gulu_Modern_Motion_SFX`: `https://drive.google.com/drive/folders/1_5183XqytKQbXEvKRgr18JuC0GXv7QGE`
  - *(The 12 core Pro + Gulu-Gulu SFX are already bundled in this skill's local `sfx/` folder for instant rendering.)*

---

## DUAL-STYLE BLENDED VISUAL ARCHITECTURE (MIX BOTH — NEVER MONOTONOUS!)

### 1. Alternating Dual-Studio Backgrounds (Odd vs. Even Stations)
Alternate cleanly between two flagship studio background moods across stations so every cut feels fresh and cinematic:
- **Background Style A — Crisp Pure White + Extreme-Corner Soft-Blurred Rotating Starbursts**:
  - Pure `#FFFFFF` studio background.
  - Two large soft-blurred (`filter: blur(18px) drop-shadow(0 28px 38px rgba(32,12,74,0.24))`) 7-point organic starburst SVGs in the theme accent (`#845EF7` / `#7C3AED`) tucked strictly into **opposite extreme corners** (`top: -125px, bottom: -145px, left/right: -245px`) so they NEVER intrude into the center safe zone.
  - Gently rotate (`±15deg/s`), breathe (`scale 0.95..1.01`), and slide smoothly in/out (`TR+BL` on Stations 1, 5; `TL+BR` on Stations 3, 7).
- **Background Style B — Luminous Diagonal Accent Glow + Centered White Circular Grid**:
  - Soft radial + diagonal studio gradient (`linear-gradient(135deg, #DCCBFF 0%, #EFE8FF 42%, #FFFFFF 82%)` + soft top-left radial accent bloom).
  - Centered crisp white grid (`background-size: 98px 98px`, `2px` white lines) softly circular-masked (`radial-gradient(circle at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 42%, transparent 72%)`) gently breathing (`scale 0.98..1.005`).

### 2. Dynamic Bottom & Side Motion Element Bars + Diverse Accent Geometry
To keep viewer retention high and prevent static frames, mix varied micro-motion accents across stations — **never the same static corner accent on every scene**:
- **Bottom & Side Sliding Element Bars**: Sleek rounded gradient accent bars, floating capsule pills, waveform equalizers, progress tracks, and kinetic swipe bars peeking or gliding smoothly from the **bottom edge and left/right sides** on beat hits, then retracting cleanly.
- **Varied Geometric & Editorial Accents**: Alternate between rotating 4-point sparkles, expanding dashed orbit rings, concentric sound/impact ripples, hand-drawn curved arrows, and floating depth-of-field particles — always strictly outside the text safe zone.

### 3. STRICT ANTI-REPETITION & MULTI-ELEMENT VARIETY RULE
**CRITICAL:** **NEVER use the same visual elements across different Reels!**
- Every new Reel MUST invent **100% bespoke, script-matched visual elements** combining:
  1. **Custom Code-Animated 3D CSS/SVG Props** (e.g., 3D `rotateX` tear-off/flipping calendar cards, interactive editing timelines with moving playheads & live waveforms, 3D orbiting badges, kinetic split-cards, dynamic gauges — invented fresh for each topic!).
  2. **Keyed Real Motion-Graphics Clips** from `08_Motion_Graphics_Video_Elements` (red-screen & green-screen characters/objects).
  3. **Clean Alpha-Matted 3D Cutout Assets** & official brand logos from `07_Brand_Logos_Elements`.
- Do NOT reuse a calendar, stopwatch, money bag, or shawarma in an unrelated Reel — always design fresh metaphors for the new voiceover!

### 4. Clean iOS Notification Cascade Style (When Script Mentions Reach / Views / Engagement / Messages)
Whenever a Reel features cascading iOS/Instagram notification overlays (from a black-background video or bespoke animation):
- **Single-Take Zero-Stutter Rule**: Always scan frame-to-frame motion difference (`absdiff`) across the source video to select **ONE single continuous 3–4s window with `stuck = 0` and `jumps = 0`**. NEVER loop a short clip or splice across scroll jumps!
- **Clean Header Exclusion**: Crop strictly below any floating `"Instagram / Show less / X"` header bar so only pure rounded notification pills appear.
- **Smooth Luminance-to-Alpha Matte (Zero Black Box, Zero Jagged Bites)**:
  - Map `mx = max(R, G, B)` continuously via `alpha = power(clip((mx - 7) / 19, 0, 1), 0.85) * 255` + `GaussianBlur(3, 3)`. Solid dark notification cards (`#1E1E22`) stay 100% crisp & opaque while receding dim cards feather smoothly into pure white!
  - Apply a **4-sided soft CSS edge fade mask** (`linear-gradient` top/bottom `14%..86%` intersected with left/right `10%..90%`).
- **Ultra-Quiet Notification Audio**: Mix real notification ping SFX **very softly (`volume=0.055`)** — far quieter than normal Gulu-Gulu SFX so it feels crisp and subtle, never harsh!

### 5. STRICT VISUAL PROHIBITIONS
- **NEVER use personal/uploaded user photos** unless explicitly requested.
- **NEVER use website/SaaS-style cards or fake web buttons.** Keep every CTA pure kinetic motion graphics.
- **NO duplicate bottom subtitle bar (`CC`)** and **NO top watermark/brand logo** cluttering the top edge.
- **Short Text Below Full-Body Characters**: When showcasing a full-body keyed character (like `Multitasking.mp4`), keep the text **short, punchy, and placed cleanly below the character's feet** — mix English technical terms (`Pro AI Reels Edit` in `SFPro`) with concise Malayalam (`ഫോൺ മാത്രം വെച്ച് ... ചെയ്യാം` in `AnekML`) instead of giant text overlapping the character!

---

## EXACT KINETIC TEXT ANIMATION & 3D MOTION BLUEPRINT

### 1. Core Easing & Timing Functions (`scripts/camera_3d_4k_engine.js`)
```js
const clamp = (v, a=0, b=1) => Math.max(a, Math.min(b, v));
const lerp  = (a, b, t) => a + (b - a) * t;
const speedGraph     = t => 1 - Math.pow(1 - clamp(t), 4.6); // Explosive fast-in, silky slow settle
const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2; };
const easeOutSine    = t => Math.sin((clamp(t) * Math.PI) / 2);
const springOut      = t => { // Alight Motion overshoot spring settle
  const x = clamp(t), c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const winOp = (t, a, b, fade=0.18) => {
  if (t < a - fade || t > b + fade) return 0;
  if (t < a) return easeInOutCubic((t - (a - fade)) / fade);
  if (t > b) return easeInOutCubic(1 - (t - b) / fade);
  return 1;
};
```

### 2. Typography Scale & Highlight Styling
- **Hero Malayalam (`.ml-hero`)**: `'AnekML'`, `62px–78px`, `font-weight: 600`, `line-height: 1.18`, `color: theme.ink`, clean borderless.
- **Sub Malayalam (`.ml-sub`)**: `'AnekML'`, `44px–54px`, `font-weight: 600`, `line-height: 1.26`, `color: #3B3452`.
- **Hero English / Stats (`.en-hero`)**: `'SFPro'`, `78px–136px`, `font-weight: 800`, `letter-spacing: -0.03em`.
- **Accent Keyword Span (`.hl`)**: `color: theme.accent`, ambient depth glow `text-shadow: 0 12px 32px rgba(accent, 0.22)` — zero clunky solid boxes behind inline words.

### 3. The 8 Mandatory Kinetic Animation Primitives
1. **Blur-to-Sharp Spring Pop-Up (`animPop`)**: Every phrase enters with `translate3d(0, dy -> 0, dz -> 0) scale(0.86 -> 1)` via `springOut` + crisp `blur(7px -> 0px)` de-blur via `speedGraph`.
2. **3D Z-Depth Fly-In**: Hero titles, keyed characters, and 3D props glide physically along Z (`dz: -180 -> 0`) inside `perspective: 1150px`.
3. **Paired Same-Frame Kinetic Dimming (`animDimShift`)**: When Phrase 2 lands on the same station, smoothly dim Phrase 1 (`opacity: 1 -> 0.34`, `shiftY: -22px`, `scale: 0.90`) so attention locks onto Phrase 2.
4. **Rolling Numeric Counters & 3D Flip Cards**: Prices, dates, and metrics either roll smoothly via `speedGraph` or flip physically in 3D (`rotateX(0deg -> 128deg)` tear-off sheets).
5. **SVG `stroke-dashoffset` Calligraphic Underlines, Slashes & Flight Paths (`animStroke`)**: Dynamic underlines, price slash-throughs (`₹150` → `₹99`), red X slams, and curved paper-plane Auto-DM flight trails.
6. **Concentric Expanding Ripples & Bouncing Chevrons**: Staggered expanding accent rings behind hero reveals + subtle bouncing chevrons guiding comment CTAs.
7. **Selective Dramatic 3D Camera Group Zoom-Out (`cz: 0 -> -280 / -350`)**: Apply selectively on 2 major transitions per Reel (NOT every cut!) with `silky` easing + `Bass_Dive.wav` so the entire station zooms back as a unified 3D plane before gliding to the next station!
8. **Kinetic Typewriter CTA + Seamless Loop Close**: Typewriter keyword reveal (`SHAWARMA`, etc.) with blinking caret, curved underline, paper-plane Auto-DM confirmation, and a seamless loop hook (`"കാരണം..."`).

---

## 3D CAMERA RIG, SAFE ZONES & 4K UHD EXPORT SPEC
- **Viewport**: `1080×1920` logical CSS pixels (`perspective: 1150px`), captured via Chrome CDP at **`deviceScaleFactor: 2`** for **True Native 4K UHD (`2160×3840`, 30 fps)**.
- **Safe Zones**: Keep all text and focal visuals strictly inside **`x: 95px..985px`**, **`y: 270px..1510px`**.
- **2-Worker Parallel Fast Rendering**: Split frames across 2 parallel Chromium instances (`renderChunk`), wait for image decode (`Promise.race([decode, 80ms])`), pipe MJPEG to FFmpeg (`-c:v libx264 -profile:v high -level:v 5.1 -preset medium -crf 21 -maxrate 4500k -bufsize 9000k -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart`), targeting **`8–14 MB` (< 20 MB)**.
- **Audio Mastering (`-14 LUFS`)**:
  - Speed raw voiceover to **`1.12x`** once (`atempo=1.12`, `highpass=f=85`).
  - Prominently feature **`Gulu_Gulu_Modern_Motion_SFX`** (`01..05`, `volume=0.46..0.52`) across kinetic pops and transitions, **`Bass_Dive.wav`** (`0.54..0.60`) on 3D camera zoom-outs, **`Swoosh_woosh.wav`** / **`Warps.wav`** on keyed wipes, and **`Timeless` BGM** ducked cleanly at `volume=0.14`, mastered to **`loudnorm=I=-14:TP=-1.5:LRA=9`**.
- **Mandatory Visual QA**: Always render and visually inspect a 12-frame QA contact sheet before delivering the final MP4!
