# Why can a resistor read low even with the circuit off?

**தமிழ் கேள்வி:** மின்சாரம் துண்டிக்கப்பட்ட பிறகும், சர்க்யூட்டில் இருக்கும் மின்தடையின் அளவு ஏன் குறைவாகக் காட்டலாம்?

A digital multimeter in resistance mode measures between its two probe points, not just the component they touch. A common design sources a small known test current and calculates resistance from the voltage it measures. If another path connects the same points, some of that test current flows through the other path.

## Worked example: Two passive paths

In an unpowered model, the resistor you want to check is **1.0 kΩ**. There is another **1.0 kΩ** path between the same two nodes. The meter sees both in parallel:

`1 / R_seen = 1 / 1000 Ω + 1 / 1000 Ω`, so `R_seen = 500 Ω`.

A **500 Ω** reading across those nodes does not prove the marked 1.0 kΩ part is faulty. By itself, the same ideal component would still measure 1.0 kΩ. Real circuits may include capacitors or semiconductors, so not every reading reduces to two fixed resistors. Never use resistance mode on an energized circuit.

**தமிழில் சுருக்கம்:** மல்டிமீட்டர் இரண்டு முனைகளுக்கு இடையிலான மொத்த மின்தடையை அளக்கும். ஒரே இரண்டு முனைகளுக்கு இடையே இரண்டு 1.0 kΩ பாதைகள் இணையாக இருந்தால், 500 Ω என்று காட்டலாம். அதனால் மட்டும் ஒரு மின்தடை பழுதானது என்று முடிவு செய்ய முடியாது.

- **Further reading:** [Digital Multimeter](../../public/components/digital-multimeter/index.html), [Multimeter burden voltage](multimeter-burden-voltage.md).
- **Manufacturer references:** [Keysight, How to use a digital multimeter](https://www.keysight.com/blogs/en/tech/bench/2022/06/14/how-to-use-a-digital-multimeter) (constant-current resistance measurement); [Fluke, How to Measure Resistance with a Digital Multimeter](https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-measure-resistance) (parallel paths and power-off warning).
