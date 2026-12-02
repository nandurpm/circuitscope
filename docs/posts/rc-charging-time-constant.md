# Why does a capacitor reach only 63% after one time constant?

**Tamil question:** ஒரு time constant முடிந்ததும் capacitor voltage ஏன் 63% மட்டுமே எட்டுகிறது?

**தமிழில்:** Capacitor ஆரம்பத்தில் charge ஆகாமல் இருந்தால், resistor வழியாக அதன் voltage முதலில் வேகமாக உயரும். Capacitor voltage அதிகரிக்கும்போது resistor-க்கு குறுக்கே இருக்கும் voltage குறையும். அதனால் charging current குறைந்து, voltage மெதுவாக இறுதி மதிப்பை நெருங்கும். ஒரு time constant என்பது முழுமையாக charge ஆகும் நேரம் அல்ல.

## What changes as it charges?

Imagine an ideal 5 V DC source feeding a resistor in series with an initially uncharged capacitor. At the start, the capacitor has 0 V across it and the resistor has the full 5 V across it. As the capacitor voltage rises, less voltage is left across the resistor, so the charging current falls. The rise gets slower even though the source stays at 5 V.

The time constant is **τ = R × C**, with resistance in ohms, capacitance in farads, and time in seconds. Each time constant removes about **63.2% of the remaining gap** to the final voltage. It does not add 63.2 percentage points every time.

## Worked example: 10 kΩ and 100 µF

**τ = 10,000 Ω × 0.000100 F = 1.00 s.** For the ideal circuit, the capacitor voltage is **V_C = 5 × (1 − exp(−t / τ))**.

| Time | Capacitor voltage | Share of final voltage |
| --- | ---: | ---: |
| 0 s | 0 V | 0% |
| 1 s (1τ) | 3.16 V | 63.2% |
| 2 s (2τ) | 4.32 V | 86.5% |
| 3 s (3τ) | 4.75 V | 95.0% |
| 5 s (5τ) | 4.97 V | 99.3% |

These are calculated values, not hardware measurements. Real component tolerances and any load across the capacitor can change the result.

**Quick check:** If you double the resistor to 20 kΩ and keep the same capacitor, reaching 3.16 V takes about **2 seconds**, not 1. The ideal final voltage is still 5 V.

**Reference:** [Texas Instruments, Analog Engineer’s Pocket Reference, “Equation for charging an RC circuit”](https://www.ti.com/seclit/eb/slyw038c/slyw038c.pdf#page=31).

**Related:** [Why does a voltage divider sag under load?](loaded-voltage-divider.md)
