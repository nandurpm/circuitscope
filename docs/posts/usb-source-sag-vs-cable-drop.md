# Is the cable responsible for all of the voltage drop?

**தமிழ் கேள்வி:** சுமையை இணைத்ததும் மின்னழுத்தம் குறைகிறது. அந்தக் குறைவு முழுவதும் கேபிளில்தான் ஏற்படுகிறதா?

Not necessarily. The source voltage itself can change when current starts flowing. Compare the source and device voltages **at the same load current** to isolate the drop across the path between them. A separate no-load reading tells you how much the source voltage changed.

| Where | Condition | Hypothetical reading |
| --- | --- | ---: |
| Source terminals | No load | 5.00 V |
| Source terminals | Steady 2.00 A load | 4.90 V |
| Device terminals | Same 2.00 A load | 4.50 V |

- **Source sag:** 5.00 − 4.90 = **0.10 V**.
- **Loss along the cable path:** 4.90 − 4.50 = **0.40 V**.
- **Effective path resistance:** 0.40 V ÷ 2.00 A = **0.20 Ω**, for supply and return together at this operating point.

The device is 0.50 V below the no-load reading, but calling all 0.50 V cable loss would overstate it. The 0.20 Ω result covers everything between the chosen measurement points. It does not identify a bad connector or tell you how much of the loss belongs to any one contact.

Try the [ELECTRO Lab cable voltage-drop calculator](https://circuitscope.pages.dev/electro/#tools/calculators/c19). When comparing its conductor-only result with the device reading in this example, start from the **loaded** source voltage, 4.90 V. This worked example is a low-voltage teaching model, not a USB specification or repair procedure.

**தமிழ் சுருக்கம்:** சுமை இல்லாத வாசிப்பையும், சுமையுடன் மின்வழங்கியில் கிடைக்கும் வாசிப்பையும் ஒப்பிட்டால் மின்வழங்கியின் குறைவு தெரியும். ஒரே சுமை மின்னோட்டத்தில் மின்வழங்கி மற்றும் சாதன முனைகளுக்கு இடையில் கிடைக்கும் வாசிப்புகளின் வேறுபாடுதான் கேபிள் பாதையின் மின்னழுத்த வீழ்ச்சி. இந்த வாசிப்புகளால் மட்டும் எந்த இணைப்பியில் குறை ஏற்பட்டது என்று கண்டறிய முடியாது.

**Reference:** Texas Instruments, [Power Tips: Compensate for Cable Voltage Droop](https://www.ti.com/document-viewer/lit/html/SSZTBZ8/GUID-88F35B0D-9EFD-4B1D-A4E1-2BF128D87442). TI’s worked example treats wire and contact resistance separately; its component values are not the example above.
