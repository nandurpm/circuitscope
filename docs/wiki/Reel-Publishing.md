# Reel publishing

## Publish once, then connect the original

1. Publish the video to CircuitScope's Instagram account or YouTube channel. Make sure the post is public and embedding is allowed.
2. Open the post while signed out to confirm its owner and topic. Copy the individual post URL, not a profile, feed, download, or editor link.
3. For an existing hand-picked topic, add its URL to the object in `public/reels.js`. Use the exact `data-reel-slot` key from `public/index.html`, such as `dram`, `relay`, `fan`, or `escalator`. Do not match a topic to an unconfirmed post.
4. Run `node scripts/check-reels.mjs --offline`. After deployment, try the in-site player and its original-post link while signed out. Test on a phone too.
5. Do not copy the video into `public/`. Add a local cover there only if the curated topic needs one and CircuitScope has the right to use it.

Supported source links include public Instagram Reel/post permalinks and YouTube watch, Shorts, or short links. A valid-looking URL is not proof that its video can be embedded. Review the original post and the live player.

## Automatic Instagram feed

Behold provides recent Instagram photos, carousels, and Reels separately from the curated topic index. A recent post can be present in the feed without being attached to a curated card, and a hand-picked link can still work without the automatic feed.

- **Empty feed:** Run `node scripts/check-reels.mjs` with internet access. If the feed responds but returns no supported posts, verify the correct Instagram account, that the post is public, what post types the feed includes, and any profile-grid filters. In Behold’s JSON feed settings, allow Images, Albums, and Reels. Wait for the [refresh interval for your plan](https://behold.so/pricing/) before drawing conclusions. Photos and carousels show a preview; the viewer opens the original Instagram embed and keeps a direct link if Instagram blocks that embed.
- **Feed unavailable:** Verify the source connection and browser request. If testing elsewhere, check whether Behold's domain restrictions include that origin. Do not place authentication credentials in site JavaScript.
- **Video won't play in the site:** Open the original post. If the original plays, check the provider's embed settings and test a signed-out browser without overriding the visitor's network or privacy controls.

See [Deployment and Verification](Deployment-and-Verification.md) for production checks.
