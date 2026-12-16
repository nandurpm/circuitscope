# CircuitScope brand, language and output rules (V4)

## Brand
- Official logo: `sources/circuitscope-outro/logo.png`. Never redesign, recolour, crop, stretch, distort or recreate it. Use a newer logo only if the user supplies it.
- Identity: premium, restrained, realistic engineering visuals. **Light mode by default** (see `DESIGN_SYSTEM.md`); other atmospheres only when the prompt/subject needs them, with branding, typography and subtitle style unchanged.
- Logo appears once in the approved video outro `sources/circuitscope-outro/CircuitScope_Outro_3s.mp4`, with tagline **ENGINEERING • TECHNOLOGY • SCIENCE**. Use the final 1.6 s excerpt with 0.4 s dissolve for Reels. The static logo is a separate asset; never use it to regenerate the obsolete outro.

## Language and narration
- Narration: Tamil, **externally generated and supplied** as MP3/WAV. The skill never synthesises, clones, selects, regenerates or retimes it, and never reads emotion tags as speech. Original voice, pronunciation, accent, emotion, speed and pitch are preserved. It is the master timeline.
- On-screen: English subtitles (user's translation as reference; verify technical terms) burned in. Tamil appears on the cover (and any Tamil titles) via font rendering only (Noto Sans Tamil).
- Keep units exact (kW, kWh, V, A, Hz, h). Never misstate generated vs consumed energy.

## Reel format
1080x1920, 9:16, 30 fps, MP4 H.264 yuv420p, AAC 48 kHz, adaptive duration: measured narration +0.4 s lead +0.6 s tail +1.2 s net outro (1.6 s logo, 0.4 s overlap). Explicit user maximum only; do not cut.

## Deliverables (only two)
`CircuitScope_<Topic>.mp4` and `CircuitScope_<Topic>_Cover.png` (1080x1920 PNG, Tamil headline + English title, photoreal subject, original logo, light by default). No SRT, contact sheets, storyboards, previews, separate audio, intermediates, logs, reports or ZIPs unless explicitly requested.
