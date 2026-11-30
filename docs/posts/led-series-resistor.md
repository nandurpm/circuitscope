# Why does a bare LED need a resistor?

*Electronics from Zero · Practical note 01*

**ஒரு LED-யை 5 V supply-க்கு நேரடியாக இணைக்கலாமா?**

For a bare indicator LED on a fixed-voltage DC supply, use a series resistor to limit current. Once the LED starts conducting, a small rise in forward voltage can cause a large increase in current. The resistor makes the current much less sensitive to that change.

```text
+5 V ── [330 Ω] ── LED (anode → cathode) ── 0 V
```

### Worked example

Suppose a red indicator LED has a forward voltage of about **2.0 V** at the intended current, and you want roughly **10 mA** from a regulated **5.0 V** supply. The resistor drops the remaining **3.0 V**.

- Calculated resistance: `(5.0 V − 2.0 V) ÷ 0.010 A = 300 Ω`.
- Using **330 Ω** gives about **9.1 mA** in this example.
- Estimated resistor dissipation: `(3.0 V)² ÷ 330 Ω ≈ 27 mW`. A **¼ W** resistor has ample margin for this nominal example.

**Check the actual part.** Forward voltage depends on the LED, its current and temperature. Use the LED’s datasheet, and check worst-case current using the highest supply voltage, the lowest relevant forward voltage and the lowest resistor value within tolerance. This example is for a low-voltage DC indicator circuit, not a mains-connected or high-power LED.

### தமிழில் சுருக்கம்

LED-க்கு தேவையான மின்னோட்டத்தை வரம்புக்குள் வைக்க, அதனுடன் ஒரு resistor-ஐ series-ல் இணைக்கிறோம். 5 V supply-ல், LED-யின் forward voltage சுமார் 2 V என்றால், மீதமுள்ள 3 V resistor-ல் விழும். 330 Ω resistor பயன்படுத்தினால், இந்த எடுத்துக்காட்டில் சுமார் 9 mA மின்னோட்டம் ஓடும். எல்லா LED-க்கும் 2 V என்று எடுத்துக்கொள்ளாமல், அந்த LED-யின் datasheet-ஐப் பாருங்கள்.

**Further reading:** [Texas Instruments: Controlling an Indicator LED](https://www.ti.com/video/6054450941001).
