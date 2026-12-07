# CircuitScope Cloud Studio

## Current development checkpoint

This branch adds the offline Mode B assembly adapter. It calls the private
Master Video v4.4.1 toolchain for narration validation, 2.5D assembly,
subtitles, sound mixing, branded outro, cover, and media verification.
The dashboard, queue, cloud worker provisioning, and provider integrations
remain pending. Keep the skill archive, branded media, and narration
outside this public repository.

## Run a reviewed package

Use the private Master Video distribution. The copy on the website's main
branch is v4.2.1. Run its v4.4.1 package validator and dependency doctor before
running the adapter. The worker requires FFmpeg, FFprobe, Python with Pillow
and RAQM, and Inter and Noto Sans Tamil fonts.

Prepare a directory containing one MP3 or WAV named narration.mp3 or
narration.wav, a subject-specific PNG named hero.png, and production.json.
The manifest contains these fields:

| Field | Value |
| --- | --- |
| topic | Filename topic with at least one ASCII letter or digit |
| title_en, headline_ta, theme | Cover titles and an explicit Master Video theme |
| tamil_script, spoken_transcript | Approved script and independent verbatim transcript |
| translation | Complete English subtitle text |
| scenes | Array of objects with duration, title, visual, caption_en, narration_ta |
| cues | Ordered array of start, end, text objects. Times are seconds |

Run the command once without the digest to obtain the package SHA-256.
Review the files, listen to the original Tamil recording, and reconcile every
discrepancy before supplying the digest. The digest binds the exact reviewed
inputs. This local CLI trusts its operator to have completed the review.

```sh
python render_package.py --skill /path/to/private-skill --package /path/to/package \
  --reviewed-sha256 APPROVED_DIGEST --runtime 1800 --out /path/to/new-delivery
```

Delivery contains the verified MP4 and bilingual PNG. Choose a new directory
for a retry. Failed jobs leave the input package intact. This adapter accepts
data files only. Deploy untrusted media processing under an unprivileged
identity with no network or credential access, bounded disk and memory, and
an external process supervisor.

## Proposed cloud pilot pending billing activation and approval

- Iowa region and one Ubuntu 24.04 x86 E2 standard worker with 4 vCPUs,
  16 GiB and a 50 GiB balanced boot disk. Benchmark identical renders before
  enabling larger or Spot workers. Compare dollars per completed render.
- Scale-to-zero FastAPI dashboard on Cloud Run with browser sign-in through
  Identity-Aware Proxy or verified Google OIDC and an explicit allowlist.
- Firestore for job state and atomic worker leases. Private regional Storage
  for media and durable scene checkpoints. Job dispatch and a watchdog use
  separate identities from the renderer. No public worker IP or inbound SSH.
- Use a single named worker and one active lease with an expiry. Reserve the
  estimated job maximum before starting, stop on terminal states or idle,
  and enforce a cloud-side runtime deadline independently of the renderer.
  Emergency stop disables dispatch before stopping the worker. Test every
  stop path and verify the stopped state in Compute Engine.
- Project budget alerts at USD 15, 30, 50, 60 and 75 based on gross usage.
  Use an internal USD 60 admission threshold with USD 15 headroom.
  Billing reports and alerts can lag. Disk, storage, logs, egress, and
  separately billed APIs may accrue beyond application estimates.
- Lifecycle target for work files and uploads is 7 and 30 days respectively.
  Retain output by explicit policy. Restore from private media and job
  records, requeue incomplete work from validated checkpoints, and keep
  configuration in version control with credentials in Secret Manager.
- Launch external package mode first. Enable automatic providers only once
  API access, privacy terms, credential setup and spending are approved.

## Verification checklist

- [x] Inspect account status and GitHub package version.
- [x] Validate the private v4.4.1 package and run the common local smoke test.
- [ ] Activate and verify trial balance, expiry, project quotas, and SKUs.
- [ ] Obtain provisioning approval and deploy isolated infrastructure.
- [ ] Validate private sign-in, upload, queue recovery, cancellation, shutdown,
  budget alerts, and mobile layout.
- [ ] Benchmark Blender, Remotion and HyperFrames on actual worker hardware.
- [ ] Run a full engineering reel after a real Tamil narration review.
