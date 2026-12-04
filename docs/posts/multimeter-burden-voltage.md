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

**Read next:** [Why a voltage divider sags under load](loaded-voltage-divider.md) · [Digital multimeter photo guide](https://circuitscope.pages.dev/components/digital-multimeter/)

**Reference:** [Keysight DM34460 Series User’s Guide: DC current measurements and burden voltage](https://www.keysight.com/us/en/assets/9925-01336/user-manuals/DM34460-Series-DMM-Users-Guide.pdf#page=166).
