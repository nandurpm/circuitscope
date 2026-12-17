# Why does AC coupling shrink slow signals?

**தமிழ் கேள்வி:** AC coupling-ல் மெதுவாக மாறும் சிக்னலின் அளவு ஏன் குறைகிறது?

A series capacitor removes the input's steady DC offset after settling, but it doesn't pass every changing signal equally. Together with the resistor at the output node it makes a **high-pass filter**. The resistor gives that node a DC reference; without a return path, a real amplifier's input bias current can charge the capacitor and push the input out of range.

```text
Input ── 1 µF ──┬── Output (high-impedance input)
                │
               10 kΩ
                │
               Vref
```

Here, the input source is ideal and the measurement doesn't load the output. The reference is steady; in a single-supply circuit, a suitable mid-supply reference instead of ground can keep the waveform within the downstream input range.

## Worked example: same input amplitude, different frequency

With **1 µF** and **10 kΩ**, the time constant is **10 ms** and the corner frequency is **1 / (2πRC) ≈ 15.9 Hz**. For a **200 mV peak** sine riding on a **2 V DC offset**, the settled output swings around Vref:

| Frequency | Output peak about Vref | Fraction of input amplitude |
| --- | ---: | ---: |
| 1 Hz | 12.5 mV | 6.3% |
| 15.9 Hz (corner) | 141 mV | 70.7% |
| 100 Hz | 198 mV | 98.8% |

These are calculated, not measured. The amplitude ratio is `(2πfRC) / √(1 + (2πfRC)²)`. An actual source impedance and finite measurement impedance change the response.

At the −3 dB corner, **70.7% of the voltage amplitude remains**, not 50%. If you need an amplitude reading close to the original, a useful benchmark for this ideal first-order filter is **10× the corner frequency**: about 159 Hz here, where a 200 mV peak input gives 199 mV peak (0.5% low). That benchmark applies to a sine wave; it does not guarantee that a pulse or other mixed-frequency waveform keeps its shape. See [Analog Devices’ first-order RC filter explanation](https://www.analog.com/en/resources/technical-articles/analog-filter-design-demystified.html).

### Why a flat pulse can look tilted

In the same ideal circuit, start at steady state and apply a single **200 mV step** that stays high for **10 ms**. The output initially jumps 200 mV above Vref, then the excess decays as `200 mV × exp(−t / 10 ms)`. Just before the input falls, the output is only **73.6 mV above Vref**, even though the input stayed flat. The falling edge drops the output another 200 mV, to **126.4 mV below Vref**, before it returns to Vref. That tilt and undershoot are created by the coupling circuit, not by the input pulse. [Tektronix shows the same type of distortion in an AC-coupled square-wave measurement (Figure 3–2)](https://download.tek.com/manual/070876605.pdf#page=75).

**தமிழில்:** உள்ளீட்டு pulse சமமாக இருந்தாலும், AC coupling காரணமாக அதன் மேற்பகுதி சாய்ந்தது போலவும், முடிவில் எதிர்த் திசையில் ஒரு தாழ்வு வந்தது போலவும் தெரியும்.

### A lower corner doesn't guarantee a larger signal

If the source has a series resistance `Rs`, and the output has an effective resistance `RL` to a steady reference, the capacitor sees `Rs + RL`. Here `RL` includes the bias resistor in parallel with any resistive input load. The corner becomes `1 / [2πC(Rs + RL)]`, but the high-frequency gain is only `RL / (Rs + RL)`. The −3 dB point is measured relative to **that gain**, not to the original input amplitude.

For example, with the same 1 µF capacitor and `RL = 10 kΩ`, adding `Rs = 10 kΩ` lowers the corner to **8.0 Hz**. Yet the passband gain drops to **0.5**: the same 200 mV peak source gives about **99.7 mV peak at 100 Hz**, not 198 mV. Once the capacitor's reactance is small, the two resistances still form a [loaded voltage divider](loaded-voltage-divider.md).

**Takeaway:** Use DC coupling when you need the offset or a very slow trend. Use AC coupling to look at ripple on top of a steady voltage, but check that the ripple frequency is well above the coupling corner.

**தமிழ் சுருக்கம்:** தொடர் மின்தேக்கி நிலையான DC அளவைத் தடுக்கிறது. ஆனால் மிக மெதுவாக மாறும் சிக்னலின் வீச்சும் குறையும். இந்த எடுத்துக்காட்டில் 1 Hz சிக்னல் 200 mV-லிருந்து சுமார் 12.5 mV ஆகக் குறைகிறது; 100 Hz சிக்னல் சுமார் 198 mV ஆக இருக்கும்.

**References:** [Analog Devices AN-937, Missing DC Bias Current Return Path](https://www.analog.com/en/resources/app-notes/an-937.html) · [Analog Devices CN0540, AC-coupled reference design](https://www.analog.com/en/resources/reference-designs/circuits-from-the-lab/cn0540.html)

**Related:** [RC charging and one time constant](rc-charging-time-constant.md)
