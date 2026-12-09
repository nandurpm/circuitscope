# Is a MOSFET fully on at its gate threshold voltage?

**தமிழ் கேள்வி:** MOSFET-ன் கேட் மின்னழுத்தம் அதன் தொடக்க வரம்பை எட்டினாலே, அது சுமைக்கு வேண்டிய மின்னோட்டத்தைச் செலுத்துமா?

Not necessarily. The gate-to-source threshold voltage, `VGS(th)`, tells you the voltage required to reach the **small drain current specified in the datasheet's test conditions**. It does not tell you the drain-to-source resistance at the current your load needs.

For a MOSFET used as a switch, look for the **maximum on-resistance**, `RDS(on)`, specified at a gate-to-source voltage your driver can actually guarantee. A 4.5 V specification does not establish the same resistance at 3.3 V. Also check the test temperature: on-resistance can be higher when the MOSFET is hot.

## Worked example: a 5 V load and a 2.5 V gate drive

Suppose a fictional MOSFET has a typical threshold of 1.2 V at 250 µA. A separate datasheet row guarantees up to 60 mΩ of on-resistance at `VGS = 2.5 V` under the stated test conditions. With an actual 2.5 V gate-to-source drive and a 0.50 A load, that resistance gives:

| Quantity | Calculation | Result |
| --- | --- | ---: |
| Voltage lost across the switch | 0.50 A × 0.060 Ω | 30 mV |
| Conduction loss while on | (0.50 A)² × 0.060 Ω | 15 mW |

The 15 mW figure covers steady conduction only, not switching losses or heating at other temperatures. The values are teaching assumptions, not a real part specification or a measurement. If the same table listed only a threshold at 1.2 V and a resistance at 4.5 V, these calculations would not be justified for a 2.5 V drive.

**தமிழ் சுருக்கம்:** கேட் தொடக்க மின்னழுத்தம் `VGS(th)` என்பது, தரவுத்தாளில் குறிப்பிட்ட சிறிய மின்னோட்டம் பாயத் தேவையான மின்னழுத்தம். அதை வைத்து MOSFET முழுமையாகத் திறந்துவிட்டது என்று முடிவு செய்யாதீங்க. உங்க கேட் இயக்கி தரக்கூடிய `VGS`-க்கு, தரவுத்தாளில் கொடுத்துள்ள அதிகபட்ச `RDS(on)` மதிப்பைப் பாருங்க.

- **Read next:** [Why does doubling current quadruple resistor heating?](resistor-power-doubles-current.md)
- **Primary reference:** [Infineon, *Datasheet Explanation Update for Infineon's Automotive MOSFETs*, §§2.8–2.9](https://www.infineon.com/assets/row/public/documents/24/42/infineon-ds-explanation-update-applicationnotes-en.pdf#page=9).
