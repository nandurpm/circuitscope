# Gifted Curiofy V3 visual style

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

