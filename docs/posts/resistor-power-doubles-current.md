# Why does doubling current quadruple resistor heating?

**தமிழ் கேள்வி:** மின்தடை வழியாகப் பாயும் மின்னோட்டம் இரட்டிப்பானால், வெப்பமாக மாறும் சக்தி ஏன் நான்கு மடங்காகிறது?

For a fixed resistor, electrical power is `P = V × I`, and `V = I × R`. Combining them gives `P = I² × R`. Double the current at the same resistance and power becomes `(2I)² × R = 4I²R`. That is four times the rate of heat generation, not necessarily four times the temperature rise.

## Worked example: 100 Ω in a low-voltage model

| Current | Voltage across the resistor | Power dissipated |
| ---: | ---: | ---: |
| 30 mA | 3.0 V | 0.090 W |
| 60 mA | 6.0 V | 0.360 W |

A resistor with a **0.25 W rating under the stated conditions** is already over that rating in the second case. Being below the nominal number is only a first check: consult the chosen part's derating curve and mounting conditions. Ambient temperature and how the part sheds heat affect the allowable power. The values above are a model, not a component recommendation.

**தமிழில் சுருக்கம்:** மின்தடை மாறாமல் இருந்தால், மின்னோட்டம் இரட்டிப்பாகும்போது வெப்பமாக மாறும் மின்சக்தி நான்கு மடங்கு ஆகும். 100 Ω மின்தடையில் 30 mA பாய்ந்தால் 0.090 W; 60 mA பாய்ந்தால் 0.360 W. ஆனால் வெப்பநிலையும் நான்கு மடங்கு உயரும் என்று இதற்குப் பொருள் இல்லை.

- **Further reading:** [Resistor](../../public/components/resistor/index.html).
- **Manufacturer reference:** [Vishay, General Information: Derating](https://www.vishay.com/docs/20000/geninfo.pdf#page=1).
