# Encyclopedia and ELECTRO Lab upgrade checklist

The deployed site is not modified by this branch. Base: fd9bf1c. Cloudflare Pages serves the static public directory from main; changes require review before production.

- [x] Inspect homepage, existing navigation, photos, field notes, ELECTRO entry point and build-free hosting structure.
- [x] Record the 360 raw inventory slots in 14 base categories; retain category mappings and separately track ESP32-S3 N16R8; record VVVF Drive as a VFD alias rather than a second page.
- [x] Separate research inventory, audited profiles, generated static HTML and small interaction modules. Do not expose the inventory as placeholder profiles.
- [x] Ship the initial component catalog and individual stable URLs, bilingual starters, real photographs with attribution, and manufacturer references.
- [x] Add instant search, category/subcategory/level, alphabetical order, grid/list, bookmarks, recent topics and two/three-way comparison. Preset comparisons: RCCB vs RCBO, Inductor vs Transformer, BJT vs MOSFET vs regulator, and Diode vs Zener.
- [x] Expand the catalogue to 13 profiles using distinct photographs and test explicit image license links.
- [x] Add LDR, NTC thermistor and bridge rectifier profiles, taking the tested total to 16.
- [x] Add three guided simulations and a virtual voltage waveform view, while preserving the Android-derived tools.
- [x] Add photographed battery, fuse, potentiometer and optocoupler profiles (20 reviewed profiles).
- [x] Link relevant profiles to tested guided experiments and compare LDR, NTC and potentiometer.
- [x] Add photographed toggle switch, momentary push button and contactor profiles (23 reviewed profiles) and a switching-device comparison.
- [x] Add photographed digital multimeter, clamp meter and oscilloscope profiles (26 reviewed profiles), with a measuring-tool comparison and related simulations.
- [x] Add five photographed workbench and protection profiles with exact image attribution (31 profiles).
- [x] Add an interactive switch-bounce and stable-time debounce activity with links from toggle and push-button profiles.
- [x] Add a fifth simulation for half-wave rectification, with bilingual guidance, a two-trace scope, cross-link to the bridge and links from the diode, bridge and oscilloscope profiles.
- [x] Add sourced bilingual pages for the 555 timer and Schmitt-trigger inverter, and compare them with a crystal oscillator (33 profiles).
- [x] Add a guided Schmitt experiment comparing a single switching threshold with two hysteresis thresholds.
- [x] Add a seventh workbench simulation comparing raw bridge pulses with ideal capacitor smoothing and calculated peak-to-peak ripple.
- [x] Add a Lab exercise on Hall sensor magnetic hysteresis, with separate operate/release thresholds and a bilingual worked sequence.
- [x] Track exact indexed category slots separately from unique component profiles, with the extra ESP32-S3 requirement reported separately.
- [x] Add photographed inductive proximity, magnetic reed and Hall-effect sensor profiles, cross-listing Hall under Electronics and Sensors without duplicate pages.
- [x] Begin the Embedded Systems category with photographed Arduino UNO R3 and ESP32 profiles, including a sourced bilingual ESP32-S3 N16R8 ordering-variant section.
- [x] Add an ideal unipolar ADC quantization exercise with explicit bin, full-scale, and calibration limitations.
- [x] Add a DRV8833-style H-bridge truth table with bilingual direction, floating coast, and braking examples.
- [x] Add an ideal 4–20 mA receiver exercise distinguishing the 4 mA live zero from an open connection.
- [x] Start the power electronics category with an XL4015 photo profile and a virtual ideal buck converter with separate voltage and current plots.
- [ ] Remaining component profiles, linked references, coverage review and additional categories. Keep separate counts for inventory slots, completed profiles and verified images. Expand to additional photo angles as suitable licenses permit.
- [ ] Expand photo viewer to multi-image galleries and swipe navigation when profiles have multiple approved images.
- [ ] Expand predefined comparisons, ratings, symbols, diagrams, vetted links to existing CircuitScope videos and worked examples.
- [ ] Audit existing ELECTRO Lab features and add checked calculators, virtual instruments and a properly modelled circuit simulator without breaking the current lab.
- [x] Ship the first PCB identification exercise with a real board, six hotspots, bilingual observations and a three-question check.
- [x] Add an introductory PCB solder-inspection lesson with two visible defects and a metal jumper look-alike and a separate scored observation check.
- [x] Add the first industrial training simulation: a bilingual contactor Start/Stop holding circuit, including held-Start behavior at power return.
- [ ] Add further industrial training experiments and PCB inspection cases.
- [ ] Review representative content across all categories, accessibility and performance; measure Lighthouse if available.
- [ ] Assemble review PR, obtain production approval, test the resulting Cloudflare deployment.

## Editorial checks

A profile is not published until its real photo subject, rights, caption, Tamil text and primary technical source are checked. Do not confuse a representative example with an exact manufacturer part number. Only link verified CircuitScope videos. Label educational circuit examples; do not provide live-work or safety-bypass steps. Manufacturer specs are model-specific.

Regenerate the website output with `node scripts/build-component-library.mjs`. The generated HTML is checked in because production has no build step.

For inventory coverage, run `node scripts/report-component-coverage.mjs` (or add `--json`). A shared topic can count in two category slots while keeping one canonical profile. This is a coverage report, not a substitute for the source, photograph, and browser checks.
