# Why use four wires to measure a connector’s low resistance?

**தமிழ் கேள்வி:** ஒரு இணைப்பியின் மிகக் குறைந்த மின்தடையை அளக்க ஏன் நான்கு கம்பிகள் தேவை?

A two-wire meter uses the same leads to send a test current and measure voltage. At milliohm levels, the voltage drop across the leads and test clips can be larger than the drop across the connector being measured.

With four-wire (Kelvin) measurement, one pair carries the test current and a separate pair senses the voltage. A high-impedance sense input draws very little current, so the sense leads contribute negligible voltage drop in the ideal model. The reading includes **everything between the sense points**, not just the part you intend to isolate. Moving a sense point past a wire segment or crimp can add that resistance to the result.

## Worked example: 20 mΩ contact, 100 mΩ outside it

Assume an isolated, unpowered teaching model, a steady **10 mA** test current, **20 mΩ** between the intended sense points, and a combined **100 mΩ** from the two force leads and their fixture connections outside those points.

| Measurement | Voltage measured | Inferred resistance |
| --- | ---: | ---: |
| Two wires, at the instrument terminals | **1.20 mV** | **120 mΩ** |
| Four wires, at the intended sense points | **0.20 mV** | **20 mΩ** |

The two-wire reading looks six times as large even though the contact did not change. If the four-wire sense points include an extra **5 mΩ** crimp, that reading becomes **25 mΩ**, not 20 mΩ. This is not a connector specification, an acceptance threshold, or a recommendation to use 10 mA in the field.

Real contact readings can change with test current, contact pressure, surface films, and temperature. A manufacturer may require a low-level “dry circuit” test so the instrument does not disturb an oxide film. Follow the part-specific method and instrument limits. Never use resistance mode on energized equipment. A separate, loaded voltage-drop measurement answers a different question and may give a different effective resistance.

**தமிழ் சுருக்கம்:** இரண்டு கம்பி அளவீட்டில் அளவீட்டுக் கம்பிகளின் மின்தடையும் சேரும். நான்கு கம்பி முறையில் ஒரு ஜோடி கம்பிகள் மின்னோட்டத்தைச் செலுத்தும்; மற்ற ஜோடி தேர்ந்தெடுத்த இரு முனைகளுக்கு இடையிலான மின்னழுத்தத்தை மட்டும் அளக்கும். எடுத்துக்காட்டில் 120 mΩ என்ற இரண்டு கம்பி வாசிப்பில் 100 mΩ சோதனைக் கம்பிகளுக்கும் அவற்றின் இணைப்புகளுக்கும் உரியது. சரியான முனைகளில் நான்கு கம்பி முறையில் அளந்தால் 20 mΩ கிடைக்கும். அளவீட்டு முனைகளுக்கு இடையில் கூடுதலாக ஒரு crimp இருந்தால் அதன் மின்தடையும் சேரும்.

- **Manufacturer references:** [Keysight: four-wire resistance measurement](https://www.keysight.com/us/en/use-cases/measure-resistance-using-four-wire-measurement.html), [Keithley/Tektronix: low-resistance measurement errors and dry-circuit testing](https://www.tek.com/en/documents/whitepaper/accurate-low-resistance-measurements-start-identifying-sources-error).
- **Related:** [Source sag vs cable-path voltage drop](usb-source-sag-vs-cable-drop.md) and [why a resistor can read low in-circuit](in-circuit-resistance.md).
