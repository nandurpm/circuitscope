# Why can a 10 µF ceramic capacitor behave like 4 µF?

**தமிழ் கேள்வி:** 10 µF என்று குறிப்பிடப்பட்ட செராமிக் மின்தேக்கி, மின்னழுத்தம் கொடுத்த பிறகு ஏன் 4 µF போலச் செயல்படலாம்?

Many high-permittivity multilayer ceramic capacitors (MLCCs), including X5R and X7R types, lose effective capacitance when a DC voltage is applied. The nominal capacitance and the voltage rating tell you different things: a part rated above the rail voltage does not necessarily retain its nominal capacitance on that rail. The amount of change depends on the exact part and operating conditions.

## Worked example: a brief load pulse on a 3.3 V rail

Suppose the capacitor supplies an extra **100 mA for 1 µs** before the rest of the supply responds. It delivers **0.10 µC** of charge. For a small voltage change, the capacitive part of the dip is approximately **ΔV = I × Δt / C**.

| Capacitance used in the estimate | Approximate dip |
| --- | ---: |
| 10 µF (nominal) | 10 mV |
| 4 µF (hypothetical effective value at 3.3 V) | 25 mV |

The model predicts **2.5×** the dip when it uses the lower capacitance. This is an illustrative comparison, not a measurement or a claim about any particular 10 µF part. It ignores resistance, inductance, regulator response and nearby capacitors. To estimate an actual part, check its manufacturer’s capacitance-versus-DC-voltage curve for the operating voltage; also account for tolerance and temperature.

**தமிழ் சுருக்கம்:** DC மின்னழுத்தம் கொடுக்கும்போது சில செராமிக் மின்தேக்கிகளின் செயல்பாட்டு மின்தேக்குத்திறன் குறையும். இந்த உதாரணத்தில் 10 µF-க்கு 10 mV சரிவு; செயல்பாட்டு மதிப்பு 4 µF என்றால் 25 mV சரிவு. உண்மையான மதிப்பை அறிய, அந்தப் பாகத்துக்கான உற்பத்தியாளரின் DC bias வரைபடத்தைப் பாருங்கள்.

**Primary reference:** [Murata: How applied DC voltage changes ceramic capacitor capacitance](https://www.murata.com/en-us/support/faqs/capacitor/ceramiccapacitor/char/0005).

**Related:** [RC charging and the time constant](rc-charging-time-constant.md).
