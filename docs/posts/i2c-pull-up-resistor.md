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

**Quick check:** If capacitance halves while the resistor stays the same, the calculated rise time halves too.

**Reference:** [Texas Instruments, I2C Bus Pullup Resistor Calculation, §2 and Table 2-1](https://www.ti.com/lit/an/slva689a/slva689a.pdf#page=3).

**Related:** [Why does a capacitor reach only 63% after one time constant?](rc-charging-time-constant.md)
