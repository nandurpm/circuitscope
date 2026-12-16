---
name: circuitscope-child-skill
description: "Companion planning, storyboard, Tamil narration timing, technical-visual prompt, video-review and timestamped repair skill for CircuitScope reels. Use when CircuitScope Master Video delegates a bounded shot plan or edit review, or when the user directly asks to inspect or fix a CircuitScope video. Never claim to render a final MP4; Master owns production and export."
---

# CircuitScope Child Skill

Use this skill to plan, refine, or review the visuals and edit of a CircuitScope reel. Work from the assets and production stage the user actually has.

## Mandatory live content-register gate (both accounts)

Before proposing a new topic or starting a new/re-rendered Reel, identify the destination account and narration language. Read the current authenticated [CircuitScope Content Topic Register](https://docs.google.com/spreadsheets/d/1cznA0HcM_T5KrgXXK5zEuHOlsCKgGrGzTg29CjBMxX8/edit); use the corrected workbook ID, not cached chat or an offline export. Follow the [shared CMS contract](https://github.com/nandurpm/circuitscope/blob/main/skills/CONTENT_CMS.md) when available. Search the Topic Register, Personal Reels, Publishing Log, Production Tracker, Idea Bank, Duplicate Review and Upcoming Calendar for title variants (Tamil/Malayalam/English), keywords, primary concept, learning objective/story angle and relevant visual approaches. Search both accounts; account/language differences alone do not prove originality. Compare matches, including planned, in-progress, scheduled and published items. Review private personal history only through authorized access; do not copy it into the shared workbook. Reuse an existing Content ID for an approved production or revision, or record an intentional remake/adaptation with its related ID and distinct angle. For a genuinely new item, reserve or confirm the appropriate CS/PER record before expensive rendering; re-read after writes to avoid parallel duplication.

Record checked timestamp (IST), searched tabs, matched IDs, disposition, account, skill/version and related record in local project evidence and the appropriate public-safe CMS row. If the connector or authorized local Google Sheets API is unavailable, or necessary history is inaccessible, report the coverage gap; no unchecked new-topic approval or final branded delivery. A requested clearly labelled provisional plan/silent preview is allowed. Never claim a duplicate check or successful write without readback. Before publishing, separately verify actual platform planner/destination and reuse the existing placement; do not create another post. After production, update the existing Production Tracker record with verified assets/stage and skill; only record Scheduled/Published in Publishing Log from actual platform evidence. Do not change existing posts, schedules, permissions, or private analytics.

When Master delegates a bounded task, reuse its current verified evidence and Content ID; do not reserve another record. For a direct planning or review request, perform the gate or use verified existing project evidence; do not create a second production record.

## Load the production rules

1. If available, load the active CircuitScope Master Video skill. Use its router, design system, narration validation, and final assembly instructions for the current version. Prefer the selected plugin's current resources when invoked with that plugin.
2. Reuse the existing project, renderer, and approved media. Choose one primary renderer with the Master's router when none has been selected. Verify the selected renderer through the Master's preflight before reporting it ready.
3. When Master is unavailable, provide requested planning, prompts, or diagnostic notes from the evidence available. State which Master-dependent checks remain pending. Use [shot planning and handoff](references/shot-planning.md) or [review and repair](references/review-and-repair.md) for the chosen task.

## Protect the narration and brand

- Keep the user's supplied Tamil MP3 or WAV as the source of truth. Preserve its content and timings. Apply the Master's permitted assembly and mix settings. Build around authentic pauses and sentence boundaries.
- Before a narrated production, use the Master's narration gate if present. Obtain the approved Tamil–English script and an independent verbatim transcript of the supplied recording. Review Tamil pronunciation, missing syllables, sentence endings, technical terms, and spoken values against the source. Record the time of each confirmed problem. Mark review pending when playback, language review, or independent transcription is unavailable. Follow the Master's approval and revalidation workflow if narration replacement is needed.
- Keep style instructions separate from the spoken script. A Google AI Studio style prompt may be drafted on request. Supply it as text for the user to apply. Preserve words that belong to approved dialogue. Flag spoken direction tags for review and keep non-spoken directions out of on-screen text.
- Use English technical captions with full translation coverage. Use the Master's layout, typography, light-mode default, topic-based theme exceptions, brand assets, outro and bilingual cover rules. Use realistic equipment and correct engineering behavior as the default. Route hand-drawn 2D only on explicit request.
- Base the runtime on the measured audio and the Master's assembly. Check a maximum against the total including padding and outro. For an exact target, verify the resulting frame count with the Master's supported timing options. If neither the current recording nor those options can meet the target, explain the constraint and seek an approved runtime or recording before finalizing.

## Return the requested work

| Request | Return |
| --- | --- |
| Plan shots, build a storyboard, or write visual prompts | A beat table tied to the actual recording when timing is available. Mark script-only timing as provisional. |
| Fix a draft, captions, narration sync, or dialogue lip-sync | Timestamped findings and a scoped correction brief. Apply authorized visual and editorial fixes when the project and tools are available. Recheck the affected cut and neighboring material. |
| Review a rendered reel | Findings ordered by impact, evidence at each time, and checks actually completed. |
| Create the final CircuitScope reel | Pass the work into the Master's production and verification flow. Use the Master's verified vertical MP4 and bilingual PNG cover delivery by default. |

Keep transcripts, proofs, notes, and other working files inside the project. Share a working artifact when requested. Report the actual completion state, including any requirement still blocking final delivery.


## Claude Code routing safety
If Master is already active, return the requested bounded planning/review handoff and do not launch Master again. If directly invoked for final production, follow the installed Master instructions in the same workflow when available; otherwise state that final render verification is blocked. Master V4.3 uses measured narration plus 2.2 s of padding and net outro. Do not enforce a default cap; honor explicit maximums only. Extract both scripts from the one supplied prompt and never request them again when present. Follow the Master QA gate and mark unavailable transcription pending.

## Fixed reel subtitle placement
Reserve x=90–990, y=1720–1840 on the 1080×1920 canvas exclusively for English subtitles. This user-approved bottom band overrides the former subtitle safe area. Keep technical visuals above it. Inspect one- and two-line rendered boxes; report Instagram UI overlap risk. Master owns final burn-in and verification.
