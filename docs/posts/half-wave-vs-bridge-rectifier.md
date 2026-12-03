# Why does a bridge rectifier produce two pulses per AC cycle?

**Tamil question:** பிரிட்ஜ் ரெக்டிஃபையர் ஏன் ஒரு AC சுழற்சிக்கு இரண்டு துடிப்புகளைத் தருகிறது?

**தமிழில்:** அரை அலைத் திருத்தியில் ஒரு டையோடு, AC அலையின் ஒரு பாதியை மட்டும் சுமைக்குக் கடத்துகிறது. பிரிட்ஜ் திருத்தியில் ஒவ்வொரு அரைச் சுழற்சியிலும் வெவ்வேறு ஜோடி டையோடுகள் கடத்தினாலும், சுமையில் மின்னோட்டம் ஒரே திசையில் பாய்கிறது. 50 Hz உள்ளீடு என்றால் அரை அலை வெளியீட்டில் வினாடிக்கு 50 துடிப்புகள்; பிரிட்ஜ் வெளியீட்டில் 100 துடிப்புகள்.

## Worked example: the same signal, two circuits

Set both ELECTRO simulations to a **5 V peak, 50 Hz sine wave** with a **1 kΩ resistive load**. Use a fixed **0.7 V drop per conducting diode** and no smoothing capacitor. Time starts at the rising zero crossing.

| Input at that instant | Half-wave output | Bridge output |
| --- | ---: | ---: |
| +5 V at 5 ms | 5 − 0.7 = **4.3 V** | 5 − 2 × 0.7 = **3.6 V** |
| −5 V at 15 ms | **0 V** | 5 − 2 × 0.7 = **3.6 V** |

The half-wave circuit makes one pulse every **20 ms** because it blocks the negative half-cycle. The bridge uses both half-cycles, with a different pair of diodes conducting on each, so it makes one pulse every **10 ms**. The bridge’s peak is lower in this example because current passes through two diodes instead of one. Its output keeps the same polarity but still varies in voltage; rectifying is not the same as smoothing.

These are model values, not measurements or mains-wiring instructions. A real diode’s forward drop depends on the part, current, and temperature.

**Quick check:** If the input changes to 60 Hz, the unfiltered bridge pulses repeat at **120 Hz**, or about every **8.33 ms**.

**Try it:** [Half-wave rectifier](https://circuitscope.pages.dev/electro/#tools/simulations/half-wave-rectifier) · [Full-wave bridge rectifier](https://circuitscope.pages.dev/electro/#tools/simulations/bridge-rectifier)

**Reference:** [Analog Devices, Full Bridge Rectifier](https://www.analog.com/en/resources/glossary/full-bridge-rectifier.html) · [Analog Devices university lab, Diode Rectifiers](https://wiki.analog.com/university/courses/alm1k/circuits1/alm-cir-diode-rectifier).
