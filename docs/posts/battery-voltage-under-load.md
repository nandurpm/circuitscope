# Why can two batteries read the same voltage but behave differently?

**தமிழ் கேள்வி:** சுமை இல்லாதபோது இரண்டு மின்கலங்களும் ஒரே மின்னழுத்தத்தைக் காட்டினாலும், சுமை இணைத்ததும் ஏன் வேறுபடுகின்றன?

An open-circuit voltage reading tells you what the cell delivers while almost no current is flowing. It does not tell you whether the terminal voltage will stay above a device’s minimum once the device draws current. A simple model treats the cell as a voltage source with an effective resistance in series. The bigger that resistance, the larger the voltage drop at the same current.

## Worked example: Which cell stays above the cutoff?

Two simulated cells both read **1.55 V** with no load. Compare them at the same **0.30 A** load current. An example device needs at least **1.45 V** at its input; for this example, assume negligible loss outside the cell.

| Cell | Loaded terminal voltage | Effective resistance | Margin above cutoff |
| --- | ---: | ---: | ---: |
| A | 1.49 V | (1.55 − 1.49) / 0.30 = 0.20 Ω | +0.04 V |
| B | 1.37 V | (1.55 − 1.37) / 0.30 = 0.60 Ω | −0.08 V |

**Cell A meets the example threshold; Cell B does not.** The useful number is the voltage *while the load is on*, not the matching reading before it is applied.

The resistance estimate is specific to the stated conditions. Real cells vary with temperature, state of discharge, and the timing of the load. This example does not establish capacity, runtime, or the specifications of a pictured cell.

**தமிழில் சுருக்கம்:** சுமை இல்லாதபோது இரண்டும் 1.55 V காட்டுகின்றன. ஒரே 0.30 A மின்னோட்டத்தில் A மின்கலம் 1.49 V, B மின்கலம் 1.37 V காட்டுகிறது. குறைந்தபட்சம் 1.45 V தேவைப்படும் சாதனத்துக்கு இந்தச் சுமையில் A மட்டுமே பொருந்தும். மின்னழுத்த வீழ்ச்சியை மின்னோட்டத்தால் வகுத்தால் தோராயமான உள் மின்தடை கிடைக்கும். இதை வைத்து மின்கலம் எவ்வளவு நேரம் இயங்கும் என்று கணிக்க முடியாது.

- **Further reading:** [Battery and Cell](../../public/components/battery/index.html), [Digital Multimeter](../../public/components/digital-multimeter/index.html).
- **Manufacturer reference:** [Energizer Alkaline Handbook, pp. 8–10](https://energizer.com/wp-content/uploads/2023/12/alkaline_appman.pdf#page=10), effective resistance and the limits of estimating it from voltage drop under load.
