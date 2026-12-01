# Why does a voltage divider sag under load?

*Electronics from Zero · Practical note 02*

**இரண்டு resistor வைத்து 5 V-ஐ பாதியாகக் குறைத்தாலும், load இணைத்தவுடன் ஏன் 2.5 V கிடைக்காமல் போகிறது?**

A voltage divider is two resistors in series, with the output taken at their junction. With nothing else connected to that junction, the same current flows through both. Connect a load from the output to ground and some current takes the new path. The load sits in parallel with the lower resistor, reducing the effective resistance from the junction to ground.

```text
+5 V ── [R1: 10 kΩ] ──●── [R2: 10 kΩ] ── 0 V
                     Vout
                      └── [load: 10 kΩ] ── 0 V
```

### Worked example

| Connection | Effective lower resistance | Output at the junction |
| --- | ---: | ---: |
| No load | 10 kΩ | 5 V × 10 / (10 + 10) = **2.50 V** |
| With a 10 kΩ load | 10 kΩ in parallel with 10 kΩ = 5 kΩ | 5 V × 5 / (10 + 5) ≈ **1.67 V** |

The output drops by about **0.83 V** even though the input stays at 5 V. If the next circuit has a much higher input resistance, it loads the divider less. Use a suitable regulator to power a module rather than treating a two-resistor divider as a power supply.

### தமிழில் சுருக்கம்

Load இல்லாதபோது, இரண்டு 10 kΩ resistor-களும் 5 V-ஐ சமமாகப் பிரிக்கும். Output-க்கும் ground-க்கும் இடையில் இன்னொரு 10 kΩ load இணைத்தால், அது கீழ் resistor-க்கு parallel-ஆகும். கீழ் பகுதியின் மொத்த resistance 5 kΩ ஆகக் குறைவதால், output 2.5 V-லிருந்து சுமார் 1.67 V ஆகக் குறையும்.

**Further reading:** [Texas Instruments: Understanding Basic Analog — Circuit Equations, “Voltage Divider Rule”](https://www.ti.com/lit/an/slaa067/slaa067.pdf#page=7).
