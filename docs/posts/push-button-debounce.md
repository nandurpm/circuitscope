# Why can one button press count more than once?

**தமிழில் கேள்வி:** ஒரு பட்டனை ஒரே முறை அழுத்தினாலும், எண்ணிக்கை ஏன் ஒன்றுக்கு மேல் கூடுகிறது?

**சுருக்கம்:** பட்டனின் உலோகத் தொடர்புகள் நிலைபெறுவதற்கு முன், சில முறை இணைந்து பிரியலாம். அதனால் மைக்ரோகண்ட்ரோலருக்கு ஒரே அழுத்தம் பல மாற்றங்களாகத் தெரியும். உள்ளீடு ஒரு குறிப்பிட்ட நேரம் ஒரே நிலையில் இருப்பதை உறுதி செய்த பிறகு, அந்த அழுத்தத்தை ஒருமுறை மட்டும் பதிவு செய்யலாம். இதுதான் **debouncing**.

## Contacts bounce; code sees edges

A button connected to a GPIO input with a pull-up reads HIGH when released and LOW when pressed. During a press, the contacts can briefly reconnect and separate before settling. If the firmware counts every HIGH-to-LOW edge, one press can increment the count several times. The pull-up gives the released input a known level; it does not remove contact bounce.

## Worked example: a 3.3 V button input

Assume the input is initially released. Read the pin once per millisecond. When the sample changes from the last candidate level, restart the timer. Accept a new state only after **5 ms have elapsed** since the first sample of that candidate, with no intervening sample at the opposite level.

| Sample time | GPIO reading | Debouncer result |
| --- | --- | --- |
| 0 ms | HIGH | Released |
| 1 ms | LOW | Start timing a possible press |
| 2 ms | HIGH | Discard that attempt |
| 3 ms | LOW | Start timing again |
| 4 ms | HIGH | Discard again |
| 5–9 ms, sampled every 1 ms | LOW | Candidate still waiting |
| 10 ms | LOW | `10 − 5 = 5 ms`: accept **one** press |
| 11 ms onward, while held | LOW | No additional presses |

Counting every falling edge in this trace would give **three** presses, at 1, 3 and 5 ms. The debounce rule gives **one**. Applying the same rule to release allows a later press to be counted again. This illustrates the timing tradeoff: a short genuine tap can be ignored, and brief changes between samples can be missed. The 5 ms window is an example, not a recommendation for every switch. This is a low-voltage learning example, not a safety-interlock design.

**Read next:** [Why do I²C lines need pull-up resistors?](i2c-pull-up-resistor.md) explains a different use of pull-ups.

**Primary references:** Texas Instruments, [Debounce a Switch (SCEA094)](https://www.ti.com/document-viewer/lit/html/SCEA094), on contact bounce and hardware conditioning; Microchip, [PIC18F45K20 Starter Kit User’s Guide, Lesson 4](https://ww1.microchip.com/downloads/en/devicedoc/41370a.pdf#page=33), on sampling until a switch input is stable.
