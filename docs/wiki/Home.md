# CircuitScope project wiki

CircuitScope is a Tamil-first field guide to everyday electronics and machines. The site pairs short explanations and illustrated topic cards with original, publicly embeddable video posts. CircuitScope videos are narrated in Tamil with English subtitles.

- [Live CircuitScope website](https://circuitscope.pages.dev/)
- [Instagram: @circuitscope.tech](https://www.instagram.com/circuitscope.tech/)
- [Reel Publishing](Reel-Publishing.md): Add an original video or troubleshoot the automatic Instagram feed.
- [Deployment and Verification](Deployment-and-Verification.md): Preview, deploy, and compare the live site against GitHub.

## Project map

| Path | Purpose |
| --- | --- |
| `public/index.html` | Home page, curated topic cards, and field notes |
| `public/style.css` | Site layout, typography, and responsive styles |
| `public/reels.js` | Confirmed video links for the curated topics |
| `public/studio.js` | Search, filters, player, and Behold feed integration |
| `public/media/` | Checked-in cover images |
| `scripts/check-reels.mjs` | Offline catalog and optional online feed checks |

The website source is maintained in this private repository. The live site is public. Original posts remain on Instagram or YouTube; GitHub does not need the video masters or account credentials.
