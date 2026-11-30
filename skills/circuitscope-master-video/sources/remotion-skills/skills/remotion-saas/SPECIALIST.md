---
name: remotion-saas
description: Build an app with Remotion
version: 4.0.545
---

<!-- CS-V4-OVERRIDE -->
> **CircuitScope Version 4 precedence (applies to this specialist):** 1) the user's current video prompt, 2) engineering accuracy, 3) permanent CircuitScope standards (`design/circuitscope_design.json`, `references/DESIGN_SYSTEM.md`), 4) light-mode default, 5) this document's own defaults. Where this document conflicts, the master rules win: **no forced dark/neon/cyberpunk/low-key look** (light mode by default; other themes only when the prompt or subject needs them), **no narration generation** (TTS/voice cloning/voice selection are not used; narration is the user's external MP3/WAV, never trimmed or sped up), **embedded English subtitles only (no SRT, contact sheet, preview or report deliverables)**, fonts Inter + Noto Sans Tamil, 1080x1920 / 30 fps / <= 50 s including the single original logo outro (do not add your own end card), and exactly two deliverables (MP4 + Tamil/English cover PNG).


One can build apps with Remotion.
It is possible to have a simple form and hook it up to a render, or have a complex video editor.

## Choosing a template or a framework

We have several templates for SaaS which can be cloned or used as a reference.
See [Choosing a framework](framework.md) for help choosing a template or framework.

## The `<Player>`

This component allows embedding a Remotion preview in a React app. See [Player](player.md) for more information about the Player.

## Rendering

There are client-side and server-side rendering options available. See [Rendering](rendering.md) for advice on how to choose, and about the Lambda, Vercel, Node.js and Cloudflare options.

## With Vue

See https://www.remotion.dev/docs/vue.md for how to use Remotion with Vue.

## Angular

See https://www.remotion.dev/docs/angular.md for how to use Remotion with Angular.

## Svelte

See https://www.remotion.dev/docs/svelte.md for how to use Remotion with Svelte.
