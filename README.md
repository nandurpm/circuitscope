# CircuitScope

[![Validate CircuitScope skill](https://github.com/nandurpm/circuitscope/actions/workflows/validate-circuitscope-skill.yml/badge.svg)](https://github.com/nandurpm/circuitscope/actions/workflows/validate-circuitscope-skill.yml)

**Engineering, in Tamil.** CircuitScope is an illustrated field guide to everyday electronics and machines. Read short English and Tamil field notes, then watch the original Tamil explainers with English subtitles where a video is linked.

[Live website](https://circuitscope.pages.dev/) · [Instagram: @circuitscope.tech](https://www.instagram.com/circuitscope.tech/) · [Project wiki](docs/wiki/Home.md)

## Electronics from Zero

Short, bilingual practical notes for beginners:

- [Why does a bare LED need a resistor?](docs/posts/led-series-resistor.md)
- [Why does a voltage divider sag under load?](docs/posts/loaded-voltage-divider.md)
- [Why does a capacitor reach only 63% after one time constant?](docs/posts/rc-charging-time-constant.md)
- [Why do I²C lines need pull-up resistors?](docs/posts/i2c-pull-up-resistor.md)
- [Why does a bridge rectifier produce two pulses per AC cycle?](docs/posts/half-wave-vs-bridge-rectifier.md)
- [Why can a multimeter change the current it measures?](docs/posts/multimeter-burden-voltage.md)
- [Is the cable responsible for all of the voltage drop?](docs/posts/usb-source-sag-vs-cable-drop.md)
- [Can a higher-resolution ADC fix input loading?](docs/posts/adc-resolution-vs-loading-error.md)
- [Why can two batteries read the same voltage but behave differently?](docs/posts/battery-voltage-under-load.md)
- [Why does doubling current quadruple resistor heating?](docs/posts/resistor-power-doubles-current.md)
- [Why can a resistor read low even with the circuit off?](docs/posts/in-circuit-resistance.md)
- [Why can a 10 µF ceramic capacitor behave like 4 µF?](docs/posts/ceramic-capacitor-dc-bias.md)
- [Is a MOSFET fully on at its gate threshold voltage?](docs/posts/mosfet-gate-threshold-vs-on-resistance.md)
- [Why use four wires to measure a connector’s low resistance?](docs/posts/kelvin-connector-resistance.md)
- [Why can one button press count more than once?](docs/posts/push-button-debounce.md)
- [Why does AC coupling shrink slow signals?](docs/posts/ac-coupling-slow-signals.md)

## Run and check locally

From the repository root, with Node.js 20+ and Python 3:

```sh
node scripts/check-reels.mjs --offline
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open <http://127.0.0.1:8000/>. The field guide supports Tamil and English search and category filters. Each topic opens a full field note with a stable URL. Notes work independently of the video feed. Run the reel check without `--offline` to check Behold against the live service.

The initial Component Library adds photo-led bilingual profiles. Edit the sources under `data/`, regenerate using `node scripts/build-component-library.mjs`, and run `node scripts/check-component-library.mjs`. See the [implementation checklist](docs/encyclopedia-checklist.md).

## Where things live

| Path | Purpose |
| --- | --- |
| `public/index.html` | Homepage, curated topics, and bilingual field notes |
| `public/notes/` | Four standalone field notes with Tamil summaries, references, and share links |
| `public/style.css` | Responsive site and player layout |
| `public/studio.js` | Topic search, filters, video dialog, and latest-Reels feed |
| `public/reels.js` | Confirmed source URLs for the curated video slots |
| `public/media/` | Checked-in illustrations, cover artwork, and social preview |
| `public/components/` | Component library profiles |
| `public/electro/` | ELECTRO Lab interactive lessons and tools |
| `public/ask/` | Ask CircuitScope search page |
| `functions/` | Cloudflare Pages Functions (Ask API, Instagram proxy) |
| `workers/ask-limiter/` | Rate-limiter Worker for Ask CircuitScope |
| `data/` | Structured source data for generated pages |
| `docs/posts/` | Field-guide posts |
| `skills/` | Video-production skills |
| `scripts/` | Build and check scripts |
| `tests/` | Ask CircuitScope tests (`node --test tests/ask-*.test.mjs`) |
| `docs/wiki/` | Publishing, deployment, and verification handbook |

## Publish

Cloudflare Pages deploys from `main`: framework preset **None**, no build command, output directory `public`. See the [deployment checklist](docs/wiki/Deployment-and-Verification.md).

Publish each video once on Instagram or YouTube. Connect only its verified public permalink; do not commit a copy of the original video. Behold supplies recent Instagram Reels separately. A topic can have a field note without a video link, and a feed with zero results does not mean the website is broken. See [Reel Publishing](docs/wiki/Reel-Publishing.md).

This repository is public so the CircuitScope skill can be used in Claude. The deployed website serves only the `public/` directory.


## Licensing

- Original CircuitScope source code and documentation: MIT (see `LICENSE`).
- The CircuitScope name, logo, outro, narration, music, covers and videos:
  all rights reserved.
- Third-party sources under `skills/circuitscope-master-video/sources/`
  belong to their original authors and keep their own licenses. Some have no
  license recorded. They are included for reference and for the owner's
  workflow; this repository's MIT license does not apply to them. If you
  want to reuse any of them, check the upstream project's terms first. See
  `NOTICE` for the list and upstream links.
- Font binaries are not included. Install Noto Sans Tamil and Inter
  separately under their own licenses.
- Rights holder contact for removal requests: https://github.com/nandurpm/circuitscope/issues
