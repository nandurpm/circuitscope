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

## The bridge also needs enough input voltage

The pulse rate describes how often a conducting pulse repeats, not how long the diodes conduct. In the fixed-drop model, the bridge output is `max(|V_in| − 1.4 V, 0 V)`. With the same 50 Hz input reduced to **1.0 V peak**, the half-wave circuit peaks at **0.30 V** across the load, but the bridge gives **0 V in this model** because two diode drops exceed the input even at its peak. The 1.4 V is not a universal turn-on threshold: a real diode’s current changes gradually with forward voltage. [Analog Devices’ diode lab](https://ez.analog.com/adiacademy/university-program/a/studentzone-articles/c/diodes-rectifiers/SA1003/adalm2000-diodes-and-diode-circuits) explains why basic diode rectifiers respond poorly to small signals.

**தமிழில்:** இந்தக் கணக்கு மாதிரியில், 1 V உச்ச உள்ளீட்டில் ஒற்றை டையோடு கொண்ட திருத்தி 0.30 V வரை தரும். பிரிட்ஜில் இரண்டு டையோடுகளின் மொத்த மின்னழுத்த வீழ்ச்சி 1.4 V என்பதால், இந்த மாதிரியில் வெளியீடு 0 V.

**Quick check:** If the input changes to 60 Hz, the unfiltered bridge pulses repeat at **120 Hz**, or about every **8.33 ms**.

**Try it:** [Half-wave rectifier](https://circuitscope.pages.dev/electro/#tools/simulations/half-wave-rectifier) · [Full-wave bridge rectifier](https://circuitscope.pages.dev/electro/#tools/simulations/bridge-rectifier)

**Reference:** [Analog Devices, Full Bridge Rectifier](https://www.analog.com/en/resources/glossary/full-bridge-rectifier.html) · [Analog Devices university lab, Diode Rectifiers](https://wiki.analog.com/university/courses/alm1k/circuits1/alm-cir-diode-rectifier).
