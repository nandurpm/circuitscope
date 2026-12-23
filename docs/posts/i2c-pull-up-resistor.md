# Why do I²C lines need pull-up resistors?

**Tamil question:** I²C-ல SDA, SCL line-களுக்கு ஏன் pull-up resistor தேவை?

**தமிழில்:** சாதனம் I²C line-ஐ LOW-க்கு இழுக்கும்; HIGH-க்கு நேரடியாக இயக்காது. எல்லா சாதனங்களும் line-ஐ விட்டதும், pull-up resistor வழியாக அதன் capacitance charge ஆகி voltage உயரும். Resistor மதிப்பு அதிகமாக இருந்தால் voltage மெதுவாக உயரும்; மிகவும் குறைவாக இருந்தால் LOW-ல் அதிக current பாயும்.

## What happens when a device lets go?

On a conventional I²C bus, both SDA (data) and SCL (clock) have their own pull-up to the bus supply. An open-drain output can pull its line LOW or release it. If even one device pulls the line LOW, it stays LOW. When all devices release the line, the resistor charges the capacitance of the wiring and pins to bring it HIGH.

A smaller resistor gives a faster rising edge, but the device driving LOW must sink more current. A larger resistor eases that load, but the voltage may rise too slowly. Check both limits rather than copying a resistor value from another board.

## Worked example: a 3.3 V Fast-mode bus

Assume each line has **200 pF** of total capacitance and every device that can pull it LOW is rated to sink **3 mA** while keeping the line at or below **0.4 V**. Fast-mode allows **300 ns** from 30% to 70% of the supply voltage.

- **Minimum resistance from the LOW-level limit:** (3.3 V − 0.4 V) / 3 mA ≈ **0.967 kΩ**.
- **Maximum resistance from the rise-time limit:** 300 ns / (0.8473 × 200 pF) ≈ **1.77 kΩ**.
- **At 1.5 kΩ:** calculated rise time ≈ **254 ns**; sink current at 0.4 V ≈ **1.93 mA**.
- **At 4.7 kΩ:** calculated rise time ≈ **796 ns**. That misses the 300 ns limit for this example.

These are calculations, not measurements. On a real board, check the weakest device’s datasheet, supply and resistor tolerances, actual capacitance, and any onboard pull-ups already connected in parallel.

## Why might a scope report 659 ns for the same edge?

On the ideal **1.5 kΩ, 200 pF** edge above, `RC = 300 ns`. A 10%–90% measurement spans `RC × ln(9)` ≈ **659 ns**. The I²C Fast-mode check instead uses **30%–70%** of the bus supply: on this 3.3 V example, measure from **0.99 V** to **2.31 V**, giving `RC × ln(7/3)` ≈ **254 ns**. Comparing the 659 ns reading directly with the 300 ns I²C limit would give a false fail for this modeled edge. Check the scope’s measurement thresholds, or use voltage cursors if needed. The shortcut ratio applies only to an ideal exponential edge; on a real trace, use the specified thresholds directly.

**தமிழில்:** அதே உயரும் அலைவடிவத்தை 10% முதல் 90% வரை அளந்தால் சுமார் **659 ns**. I²C Fast-mode வரம்போடு ஒப்பிட, 3.3 V பஸ்ஸில் **0.99 V முதல் 2.31 V** வரை அளக்க வேண்டும்; இந்தக் கணக்கு மாதிரியில் அது **254 ns**.

## What if several boards already have pull-ups?

Pull-ups on the **same line and same 3.3 V rail** are in parallel. With identical resistors, divide one resistor's value by the number fitted. Keep the example's 200 pF fixed to isolate the resistor effect.

| 2.2 kΩ pull-ups per line | Effective resistance | 30–70% rise | Sink current at 0.4 V | Meets both example limits? |
| ---: | ---: | ---: | ---: | --- |
| 1 | 2.20 kΩ | 373 ns | 1.32 mA | No: rise is too slow |
| 2 | 1.10 kΩ | 186 ns | 2.64 mA | Yes, at the assumed values |
| 3 | 0.733 kΩ | 124 ns | 3.95 mA | No: exceeds the guaranteed 3 mA at 0.4 V |

A cleaner-looking rising edge is not proof that the bus meets the LOW-level requirement. On real assemblies, adding boards can also increase bus capacitance; count the pull-ups and check both limits for the assembled bus.

**தமிழில்:** ஒரே line-ல் பல pull-up resistors இருந்தால், அவை parallel-ஆகச் சேரும். மொத்த மின்தடை குறையும்போது voltage வேகமாக உயரும்; ஆனால் LOW நிலையில் சாதனம் அதிக current-ஐ இழுக்க வேண்டியிருக்கும்.

## Does the nominal pass still hold with tolerances?

Not necessarily. Keep the two 2.2 kΩ pull-ups from the table, now assume **±5%** resistors, a pull-up rail as high as **3.6 V**, and up to **300 pF** per assembled line. Assume the same device guarantee of 3 mA at 0.4 V over the conditions of interest. Two resistors in parallel give **1.045–1.155 kΩ** at the two tolerance extremes.

- **Check LOW with the highest rail and smallest resistance:** (3.6 V − 0.4 V) / 1.045 kΩ ≈ **3.06 mA**. That exceeds the assumed 3 mA guarantee, even though the nominal row passed. It does not prove that a particular device will fail; it means the stated guarantee does not cover this case.
- **Check rise time with the largest resistance and capacitance:** 0.8473 × 1.155 kΩ × 300 pF ≈ **294 ns**. This is under 300 ns, but leaves only about **6 ns** of calculated margin.

For a **single equivalent pull-up rated ±5%**, the LOW check requires a nominal value of at least `[(3.6 V − 0.4 V) / 3 mA] / 0.95`, or **1,122.8 Ω**. The rise-time check caps the nominal value at `[300 ns / (ln(7/3) × 300 pF)] / 1.05`, or **1,124.0 Ω**. That window is only about **1.2 Ω** wide. For comparison, a **1.12 kΩ ±1%** pull-up would need **2.89 mA** at the LOW corner and give about **288 ns** at the rise-time corner. It passes these two modeled checks, but still needs validation on the assembled bus.

**தமிழில்:** பெயரளவு கணக்கு சரியாக இருந்தாலும், மின்வழங்கல் மின்னழுத்தம் உயர்ந்து மின்தடை குறைந்தால் LOW நிலையில் அதிக மின்னோட்டம் தேவைப்படும். Rise time-ஐ அதிகபட்ச மின்தடை மற்றும் capacitance வைத்து தனியாகச் சரிபார்க்க வேண்டும்.

## Can the scope probe use up that margin?

Yes. With the same **1.155 kΩ** pull-up and **300 pF** unprobed bus, the model gives **294 ns**. If the probe adds **10 pF** at the tip, the total becomes **310 pF**, giving `ln(7/3) × 1.155 kΩ × 310 pF` ≈ **303 ns** over the same 30%–70% interval. In this model, the probe alone moves the edge past the 300 ns limit. That does not establish that the unprobed circuit fails. Check the probe’s specified tip capacitance before drawing a conclusion near the limit. The 10 pF value is an assumption, not a universal probe rating. [Tektronix explains how probe capacitance slows measured edges](https://www.tek.com/en/documents/application-note/how-oscilloscope-probes-affect-your-measurement).

For comparison, use the **1.12 kΩ ±1%** equivalent pull-up from the tolerance example. At its maximum resistance (**1.1312 kΩ**), the 300 ns limit allows about **313 pF** total, calculated as `300 ns / (ln(7/3) × 1.1312 kΩ)`. On a 300 pF bus, that leaves about **13 pF** for the probe tip and any added connection capacitance combined. Adding **10 pF** gives about **297 ns**; adding **15 pF** gives about **302 ns**. This is a calculated measurement budget, not a recommended probe rating or a hardware test.

**தமிழில்:** 300 pF பஸ்ஸில் probe மேலும் 10 pF சேர்த்தால், இந்தக் கணக்கு மாதிரியில் rise time **294 ns-லிருந்து 303 ns** ஆக அதிகரிக்கும். Probe இணைக்காமல் இருந்த பஸ் வரம்பை மீறுகிறது என்று இதை மட்டும் வைத்து முடிவு செய்ய முடியாது.

**Quick check:** If capacitance halves while the resistor stays the same, the calculated rise time halves too.

**Reference:** [Texas Instruments, I2C Bus Pullup Resistor Calculation, §2 and Table 2-1](https://www.ti.com/lit/an/slva689a/slva689a.pdf#page=3).

**Related:** [Why does a capacitor reach only 63% after one time constant?](rc-charging-time-constant.md)
