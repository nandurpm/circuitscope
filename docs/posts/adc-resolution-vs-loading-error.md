# Can a higher-resolution ADC fix input loading?

*Electronics from Zero · Practical note*

**ADC-யில் bits அதிகமானால், input இணைத்ததால் குறைந்த மின்னழுத்தம் மீண்டும் சரியாகுமா?**

Resolution tells you how finely an ADC divides its input range. It does not tell you whether the voltage at its input is the voltage you meant to measure. If the ADC input loads a circuit, the voltage can change **before** it is digitized.

### Worked example: same loading, finer steps

Take an ideal 3.00 V supply and two 10 kΩ resistors. With no load, the divider midpoint is 1.5000 V. For this example only, model the connected ADC input as a 500 kΩ resistance to ground. That resistance sits in parallel with the lower 10 kΩ resistor, making its effective value 9.8039 kΩ. The midpoint falls to 1.4851 V, a difference of about 14.85 mV.

Now feed each voltage into an ideal converter with a 3.30 V full-scale span. Use equal-width bins and start code numbering at zero: for these interior voltages, code = floor(Vin × 2ᴺ / 3.30 V).

| ADC resolution | Bin width | Code for 1.5000 V | Code for 1.4851 V |
| --- | ---: | ---: | ---: |
| 4 bits | 206.25 mV | 7 | 7 |
| 8 bits | 12.89 mV | 116 | 115 |

The 4-bit model puts both voltages in the same bin. The 8-bit model shows the difference, but the loaded voltage is still 1.4851 V. More bits can reveal an error; they cannot undo it.

The 500 kΩ load is hypothetical, not a specification for any product. A real ADC can also draw brief charging current during sampling. That settling error is a separate effect from the steady-state loading used here.

### தமிழில் சுருக்கம்

ADC-யை இணைப்பதற்கு முன் divider output 1.5000 V. இந்த உதாரணத்தில் ADC input ஒரு load போலச் செயல்படுவதால் output 1.4851 V ஆகக் குறைகிறது. 4-bit ADC-யில் இரண்டுக்கும் ஒரே code கிடைக்கிறது. 8-bit ADC அந்தச் சிறிய வேறுபாட்டைக் காட்டுகிறது. ஆனால் bits அதிகமானாலும், input மின்னழுத்தம் தானாகச் சரியாகாது.

**Related note:** [Why does a voltage divider sag under load?](loaded-voltage-divider.md)

**Primary reference:** [Texas Instruments, *Input Impedance Measurement Using ADC FFT Data*, Figure 3 and discussion of input impedance as a divider](https://www.ti.com/lit/an/slaa456/slaa456.pdf). The example above is an original DC teaching model, not a measurement from the note.
