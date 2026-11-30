---
name: remotion-captions
description: Transcribing, displaying and animating captions
version: 4.0.545
---

<!-- CS-V4-OVERRIDE -->
> **CircuitScope Version 4 precedence (applies to this specialist):** 1) the user's current video prompt, 2) engineering accuracy, 3) permanent CircuitScope standards (`design/circuitscope_design.json`, `references/DESIGN_SYSTEM.md`), 4) light-mode default, 5) this document's own defaults. Where this document conflicts, the master rules win: **no forced dark/neon/cyberpunk/low-key look** (light mode by default; other themes only when the prompt or subject needs them), **no narration generation** (TTS/voice cloning/voice selection are not used; narration is the user's external MP3/WAV, never trimmed or sped up), **embedded English subtitles only (no SRT, contact sheet, preview or report deliverables)**, fonts Inter + Noto Sans Tamil, 1080x1920 / 30 fps / <= 50 s including the single original logo outro (do not add your own end card), and exactly two deliverables (MP4 + Tamil/English cover PNG).


All captions must be processed in JSON. The captions must use the [`Caption`](https://www.remotion.dev/docs/captions/caption.md) type which is the following:

```ts
import type { Caption } from "@remotion/captions";
```

This is the definition:

```ts
type Caption = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
  pageBreakAfter?: boolean;
};
```

## Generating captions

To transcribe video and audio files to generate captions, load the [transcribe-captions.md](transcribe-captions.md) file for more instructions.

## Displaying captions

To display captions in your video, load the [display-captions.md](display-captions.md) file for more instructions.

## Importing captions

To import captions from a .srt file, load the [import-srt-captions.md](import-srt-captions.md) file for more instructions.

## Post-creation

After you're done, load this skill: Remotion Best Practices (`remotion-best-practices` skill)

If not already done, open the Remotion Studio, unless instructed otherwise.
