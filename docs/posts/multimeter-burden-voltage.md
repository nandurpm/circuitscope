# Why can a multimeter change the current it measures?

**தமிழ்க் கேள்வி:** மின்னோட்டத்தை அளவிடும் மல்டிமீட்டர், அதே மின்னோட்டத்தை ஏன் மாற்றலாம்?

An ideal ammeter has zero series resistance. A real shunt-based meter senses the voltage across an internal resistor to infer the current. The shunt and other resistance in that current path create a voltage drop across the meter, called the **burden voltage**. In a fixed-voltage circuit with a resistive load, that drop leaves less voltage for the load. The meter can accurately report the *new* current while changing the current you meant to measure.

## One worked example

Imagine an ideal 1.00 V source, a 100 Ω load and two cases. These are model values, not specifications for a meter.

| Case | Total series resistance | Current | Drop across the meter |
| --- | ---: | ---: | ---: |
| Ideal ammeter | 100 Ω | 10.00 mA | 0 V |
| Meter modeled as 10 Ω | 110 Ω | 9.09 mA | 90.9 mV |

For the 10 Ω model, current is 1.00 V ÷ 110 Ω. The meter drop is that current × 10 Ω; the remaining 0.909 V is across the load. The reading is about **9.1% lower** than the original 10.00 mA. That difference is circuit loading, not a claim about the display's accuracy.

A real meter's burden depends on its design and selected range. Use the manufacturer's burden specification rather than treating 10 Ω as universal. This note is a simulation example, not a wiring procedure.

**தமிழ்ச் சுருக்கம்:** மின்னோட்ட அளவீட்டில், மீட்டரின் உள்ளக மின்தடையால் அதில் சிறிது மின்னழுத்தம் குறைகிறது. அந்தக் குறைவுதான் *burden voltage*. இந்தக் கணக்கு மாதிரியில், 100 Ω சுமைக்குக் கிடைத்த 10 mA, மீட்டரின் 10 Ω மின்தடை சேர்ந்ததும் 9.09 mA ஆகிறது. மீட்டர் காட்டுவது இணைத்த பிறகு பாயும் மின்னோட்டம்.

## What if the circuit uses a regulated current source?

Burden does not always reduce current immediately. A regulated current source can raise its output voltage to compensate, but only within its compliance-voltage limit.

Consider an idealized source set to 10.00 mA, the same 100 Ω load and a 10 Ω series meter model. With no meter resistance, the source needs 1.00 V. With the meter, it needs 10.00 mA × 110 Ω = 1.10 V, including 100 mV across the meter.

| Modelled maximum source voltage | Voltage needed for 10.00 mA | Result in the ideal model |
| --- | ---: | ---: |
| 1.20 V | 1.10 V | 10.00 mA; regulation maintained |
| 1.05 V | 1.10 V | 1.05 V ÷ 110 Ω ≈ 9.55 mA; regulation lost |

The second row assumes a simple voltage-limited current source. Real instruments may report compliance or behave differently at their limits. The figures are calculated examples, not measured instrument performance. **Check both the meter's burden and the source's available voltage headroom.** See [Tektronix: compliance voltage](https://www.tek.com/en/support/faqs/compliance-what-compliance-voltage-source-measure-units-and-sourcemeter-instruments).

**தமிழில்:** மாறாத மின்னோட்ட மூலத்தில் (constant-current source), மீட்டரால் ஏற்படும் மின்னழுத்தக் குறைவை ஈடுசெய்ய தேவையான மின்னழுத்தம் கிடைத்தால் மின்னோட்டம் மாறாது. மூலத்தின் அதிகபட்ச மின்னழுத்த வரம்பை (compliance voltage) அடைந்தால், இந்தக் கணக்கு மாதிரியில் மின்னோட்டம் குறைகிறது.

**Read next:** [Why a voltage divider sags under load](loaded-voltage-divider.md) · [Digital multimeter photo guide](https://circuitscope.pages.dev/components/digital-multimeter/)

**Reference:** [Keysight DM34460 Series User’s Guide: DC current measurements and burden voltage](https://www.keysight.com/us/en/assets/9925-01336/user-manuals/DM34460-Series-DMM-Users-Guide.pdf#page=166).
