# CircuitScope

A responsive site for Tamil engineering explainers by [@circuitscope.tech](https://www.instagram.com/circuitscope.tech/).

## Deploy

The website files live in `public/`. For a Git-connected Cloudflare Pages project, use `main` as the production branch, framework preset `None`, no build command, and `public` as the output directory.

## Reels

Set a reel’s public Instagram permalink in `public/reels.js`. The site embeds the original post on demand, so video files are not copied to the site. The public profile remains available even if a post cannot be embedded. The latest-reels section automatically reads the connected Behold feed. Featured topic links are curated separately. Run `node scripts/check-reels.mjs` to validate the catalog and check the live feed, or add `--offline` to check just the catalog.

