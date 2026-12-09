# Master–Child integration for Claude Code

## Discovery and compatibility
Use the sibling `skills/circuitscope-child-skill/SKILL.md` inside the CircuitScope Claude marketplace plugin, or `.claude/skills/circuitscope-child-skill/SKILL.md` when installed as project-local skills. In a user-local Claude Code setup the skills may instead be under `~/.claude/skills/`. Read the Child skill's `circuitscope-child-skill/references/shot-planning.md` for storyboards or `circuitscope-child-skill/references/review-and-repair.md` for draft diagnosis. Do not install dependencies or reach out to third-party services merely to discover it.

**Preflight:** test whether Child's SKILL.md exists and is readable; if yes, load its directions once. If missing or invalid, record “Child unavailable; Master fallback” and continue with Master-only work. Neither skill's presence implies video-generating tool access.

## Nonrecursive control plane
1. User invokes **Master** to produce or refine a CircuitScope video. Master owns intake, audio lock, source validation, renderer selection, and all approvals.
2. After validating the supplied Tamil audio and measuring the timeline, Master may ask **Child** for a bounded shot plan or for a timestamped review/repair brief. Hand off topic, approved script/translation, verified source-timeline offsets, selected renderer, style/theme tokens, technical references, available assets, and exact requested output.
3. Child returns a planning or review artifact in the active project folder, clearly separating observed timings from provisional estimates. It may propose edits or help apply authorized visual edits when tooling exists, but it cannot replace narration or sign off final media on Master's behalf.
4. Master checks Child output against engineering sources, narration, duration constraints, source-pack licensing and the V4 design system, then performs build, subtitle generation, audio mix, outro, export, verification and delivery.
5. **No circular invocation:** Child may read and follow Master's rules but must never call Master as another agent or request that Master invoke Child again. Do not launch a second Master workflow while one is active.

## Dispatch matrix
| User task | Child responsibility | Master responsibility |
| --- | --- | --- |
| New video with Tamil recording | Timecoded hook/reveal/mechanism/takeaway beats, visual prompts, continuity notes | Validate recording, select renderer, create and verify final MP4 and cover |
| Plan/visual prompt only | Beat table or fixed-length generation prompts; mark script-only times provisional | Verify consistency and engineering correctness |
| Draft has audio/subtitle/lip-sync mismatch | Timecoded evidence, voice-to-mouth association, minimal correction specification | Apply approved edit in actual pipeline and verify final cut |
| Final video review | Ordered findings with visible/time evidence and incomplete checks noted | Decide whether to re-render, run objective probes and deliver |
| Child not installed | No delegation | Perform equivalent storyboard/review work locally |

## Non-negotiable inheritance
- Original user-supplied Tamil MP3/WAV is the timing source. Preserve speech and pauses; no voice synthesis, tempo change, clipping or invented Tamil transcript. Report problems to user.
- Repository's existing Master version (4.2.x) enforces a 50-second total reel with padding and outro. Do not substitute a newer installed version's adaptive-duration rule without an independent, tested upgrade.
- Use original CircuitScope branding, light-mode default with reasoned exceptions, correct electrical/mechanical diagrams, full English subtitle coverage, bilingual cover, existing SFX/BGM gate, and the Master's existing final deliverables.
- Renderer availability and complete export are proven by actual preflight and media verification, not by the presence of a skill directory.
- If the Child reports a defect, recheck affected frames and neighboring edits; retain reports inside project workspace, not the final delivery directory.

## Claude Code invocation
From an installed CircuitScope marketplace plugin (or project-local installed skill), invoke `/circuitscope-master-video`. Master reads and delegates to the sibling Child skill when available. If the runtime does not support calling a separate skill as a subagent, read the Child's markdown guidance and execute its procedures inline; don't claim a subagent ran. For direct Child-only review, `/circuitscope-child-skill` is available where installed.
