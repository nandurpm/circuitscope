# Deployment and verification

## Preview locally

Run these commands from the repository root. A modern Node.js runtime is needed for the catalog checker.

```sh
node scripts/check-reels.mjs --offline
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open <http://127.0.0.1:8000/>. Check the phone and desktop layouts, Tamil and English topic search, the category filters, the keyboard focus order, and all four standalone field notes, and their Copy link buttons. Each note should still load with JavaScript disabled. If a known original post is configured, confirm the player closes cleanly and the original-post link works. Use `node scripts/check-reels.mjs` to check the external feed with internet access.

## Cloudflare Pages

Keep `main` as the production branch, framework preset **None**, the build command empty, and output directory set to `public`. The [production website](https://circuitscope.pages.dev/) is static. Review and test the changes before updating `main`, then confirm the production deployment completed for the intended commit.

## Compare GitHub with production

1. Record the production commit shown by Cloudflare and check out, or otherwise inspect, that commit in GitHub.
2. Fetch the live HTML, CSS, JavaScript, SVGs and images. Compare each response's bytes with the corresponding file in `public/`; use fresh requests and check the responding status and content type. The home page is `public/index.html`. A field note URL such as `/notes/dram-memory/` maps to `public/notes/dram-memory/index.html`. Check each note’s canonical URL and social image, the sitemap, and that `/favicon.ico` returns an icon rather than HTML. For other same-origin assets, match the URL path to its repository path under `public/`.
3. If bytes differ, compare the two contents before calling the source missing. A previous deployment, stale cache, or response rewriting can also cause a mismatch.
4. Separate checked-in static content from external content. Behold feed data and its remote cover images, plus original Instagram and YouTube media, are intentionally not stored in this repo. Verify these independently rather than copying them into GitHub.
5. Check at least one mobile-width and one desktop-width layout, test the featured links, and report separately if no verified Reel was available to test playback.

If a release is broken, redeploy the last known-good Pages deployment or revert the smallest relevant Git change. Keep the repository private, and do not change the Pages domain to work around a client-side block.
