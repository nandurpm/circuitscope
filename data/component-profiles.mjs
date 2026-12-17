const commons = 'https://commons.wikimedia.org/wiki/File:';
const pd = 'https://creativecommons.org/publicdomain/mark/1.0/';
const cc0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
const rcd = ['Schneider Electric: residual-current device categories', 'https://www.se.com/au/en/faqs/FAQ000218859/'];
const photoLicenses = new Map([
  ['Public domain',pd],
  ['CC0 1.0',cc0],
  ['CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'],
  ['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/'],
  ['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
  ['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
]);
const photo = (file, credit, license, alt, edits='Resized and converted to WebP.') => {
  const deed = photoLicenses.get(license);
  if (!deed) throw new Error('Unknown photo license for '+file+': '+license);
  return {url:commons+file, credit, license:[license,deed], alt, edits};
};
export default [
{
id:'resistor', topic:'Resistor', category:1, sub:'Passives', level:'Beginner', aliases:['fixed resistor','ohm','resistance','மின்தடை'], detail:'Opposes current and dissipates electrical energy as heat.', tamil:'மின்தடை ஒரு சுற்றில் பாயும் மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது. அதன் மதிப்பு ஓம் (Ω) அலகில் குறிப்பிடப்படும்.', use:'Limiting LED current and dividing voltage.', principle:'For an ideal linear resistor, the voltage across it is proportional to the current through it: V = IR. The energy dissipated per second is P = I²R.', identify:'The photo shows axial resistors with value bands. Other parts may carry printed codes or no marking. Fixed resistors have no polarity.', choose:'Check resistance, tolerance, power derating, maximum working voltage and package together.', safety:'Measure resistance only on an isolated, unpowered circuit with stored energy safely removed; parallel paths can change the reading.', limits:'Power dissipation creates heat; tolerance and temperature coefficient affect accuracy.', related:['led','capacitor'],
symbol:'<path d="M6 28h24m60 0h24"/><rect x="30" y="17" width="60" height="22"/>',
ref:['Vishay: Basics of Linear Fixed Resistors','https://www.vishay.com/docs/28771/basics.pdf'],
photo:photo('Electronic-Axial-Lead-Resistors-Array.jpg','Evan-Amos','Public domain','Axial resistors with coloured bands and wire leads')
},
{
id:'capacitor',topic:'Capacitor',category:1,sub:'Passives',level:'Beginner',aliases:['capacitance','electrolytic','ceramic','மின்தேக்கி'], detail:'Stores energy in an electric field.', tamil:'மின்தேக்கி மின்புலத்தில் ஆற்றலைச் சேமிக்கிறது. அதை மின்னூட்டவும், தேவைப்படும் போது சேமித்த ஆற்றலைச் சுற்றுக்கு வழங்கவும் முடியும்.', use:'Smoothing supply voltage and shaping signal timing.', principle:'Two conductors separated by a dielectric form a capacitor. For a linear capacitor, Q = CV. Charging through a resistor toward a DC step gives a time constant τ = RC.', identify:'These radial aluminium electrolytics usually identify the negative terminal with a sleeve stripe. Confirm the markings and datasheet; many ceramic and film capacitors are non-polar.', choose:'Check capacitance, working voltage, polarity, ripple-current rating, ESR and temperature/lifetime for the intended application.', safety:'Capacitors can retain hazardous energy after switch-off. Do not handle or test unknown mains or high-energy capacitors; use only safely isolated training parts.', limits:'Practical capacitors have leakage and equivalent series resistance. Electrolytics can wear with heat and ripple.', related:['resistor','diode'],
symbol:'<path d="M6 28h45m18 0h45M51 12v32m18-32v32"/>',
ref:['Nichicon: aluminium electrolytic capacitor application guidelines','https://www.nichicon.co.jp/english/series_items/catalog_pdf/e-al_guide.pdf'],
photo:photo('Electronic-Component-Elec-Capacitors.jpg','Evan-Amos','Public domain','Radial aluminium electrolytic capacitors with cylindrical sleeves and two wire leads')
},
{
id:'diode',topic:'Diode',category:2,sub:'Semiconductors',level:'Beginner',aliases:['rectifier diode','PN junction','1N4007','டையோடு'], detail:'Conducts more readily in one direction than the other.', tamil:'டையோடு முன்னோக்குச் சார்பில் மின்னோட்டத்தைக் கடத்தும். பின்னோக்குச் சார்பில், முறிவு ஏற்படும் வரை பொதுவாக மிகக் குறைந்த கசிவு மின்னோட்டமே பாயும்.', use:'Rectifying AC and steering current.', principle:'Forward bias lowers the barrier of a PN junction; reverse bias normally leaves only a small leakage current until breakdown. Forward voltage varies with current and temperature.', identify:'The band marks the cathode on the axial 1N4007 shown. The other lead is the anode; use the datasheet for other packages.', choose:'Check reverse voltage, forward current under specified thermal conditions, surge rating and recovery speed.', safety:'Use diode mode only on a safely isolated, unpowered low-energy circuit. In-circuit parallel paths may distort the result.', limits:'A general-purpose rectifier is not a high-speed switching diode; forward drop dissipates heat.', related:['led','capacitor','relay'],
symbol:'<path d="M6 28h36m36 0h36M78 12v32"/><path d="M42 11v34l36-17z"/>',
ref:['Vishay: 1N400x rectifier data sheet','https://www.vishay.com/docs/88503/1n4001.pdf'],
photo:photo('Diode_1N4007.jpg','Zxelt','CC0 1.0','Axial 1N4007 rectifier diode with the cathode band at one end')
},
{
id:'led',topic:'LED',name:'Light-emitting diode (LED)',category:2,sub:'Semiconductors',level:'Beginner',aliases:['light emitting diode','indicator','எல்.இ.டி.'], detail:'Produces light when driven with forward current.', tamil:'எல்.இ.டி. வழியாக முன்னோக்கி மின்னோட்டம் பாயும்போது ஒளி வெளிப்படும். சாதாரண எல்.இ.டி.க்கு மின்னோட்டக் கட்டுப்பாடு தேவை.', use:'Status indication and light sources.', principle:'Electrons and holes recombine in the semiconductor junction and release energy as light. Material and structure determine the emission spectrum.', identify:'A through-hole indicator has an anode and cathode. A shorter lead or flat rim often denotes the cathode; those clues are not universal, so confirm the datasheet.', choose:'Check forward voltage at the intended current, peak or continuous current limits, colour and viewing angle. A bare LED needs current limiting.', safety:'Use a low-energy isolated training supply with a correctly selected current limiter. Avoid looking directly into high-intensity sources.', limits:'Brightness and forward voltage vary with current and temperature; excessive current damages the junction.', related:['diode','resistor'],
symbol:'<path d="M6 33h36m36 0h36M78 19v28M42 17v32l36-16zM64 15L77 3m0 7V3h-7m8 12L91 3m0 7V3h-7"/>',
ref:['Kingbright: WP7113ID red indicator example','https://www.kingbrightusa.com/product.asp?catalog_name=LED&product_id=WP7113ID'],
photo:photo('Electronic-Component-Red-LED.jpg','Evan-Amos','Public domain','Red through-hole indicator LED with two wire leads')
},
{
id:'relay',topic:'Relay',name:'Electromechanical relay',category:1,sub:'Switching',level:'Beginner',aliases:['relay','emr','coil','SPDT','ரிலே'], detail:'Uses an electrically driven coil to move switch contacts.', tamil:'ரிலே சுருளில் மின்னோட்டம் பாயும்போது உருவாகும் காந்தப்புலம், உள்ளே இருக்கும் தொடர்புகளைத் திறக்கவோ மூடவோ செய்கிறது.', use:'Switching a separately rated load from a control signal.', principle:'A coil attracts an armature. The armature changes one or more contacts; a monostable relay typically returns to its normal state when the coil is de-energized.', identify:'The case usually lists a part number and may show a terminal diagram. Common, normally open and normally closed contacts are distinct from coil terminals.', choose:'Check AC/DC coil rating, contact arrangement, load type, inrush, switching endurance and isolation. A resistive load rating is not a motor rating.', safety:'Identify terminals from the exact model datasheet. Use an isolated low-voltage relay demonstrator only; do not energize an unknown relay.', limits:'Contacts can bounce, wear or weld; switching speed is limited by mechanical motion.', related:['diode','led'], notes:[['Why relays need a flyback diode','/notes/flyback-diode/']],
ref:['TE Connectivity: SCHRACK RT-series example','https://www.te.com/en/product-3-1393239-1.html'],
photo:photo('Schrack_RT_series_relay_02.jpg','Retired electrician','CC0 1.0','Three orange SCHRACK RT-series PCB relays showing case and terminal views')
},
{
id:'rccb',topic:'RCCB',name:'Residual-current circuit breaker (RCCB)',category:3,sub:'Residual-current protection',level:'Intermediate',aliases:['RCCB','RCD','residual current','earth leakage','ஆர்.சி.சி.பி.'], detail:'Disconnects on residual current; it has no integral overcurrent protection.', tamil:'ஆர்.சி.சி.பி. சுற்றுக்குச் செல்லும் மின்னோட்டத்தையும் திரும்பும் மின்னோட்டத்தையும் ஒப்பிடுகிறது. கசிவால் வேறுபாடு ஏற்பட்டால் துண்டிக்கும்; ஓவர்லோடுக்கு இது தனியாகப் பாதுகாப்பு தராது.', use:'Residual-current protection with coordinated overcurrent protection.', principle:'The live conductors pass through a sensing core. If their current sum is not zero, a residual signal can initiate tripping when the device’s criteria are met.', identify:'Look for the model, rated current, residual operating current and test button. A test button alone does not distinguish an RCCB from an RCBO.', choose:'A qualified designer checks device type, pole arrangement, residual rating and overcurrent/short-circuit coordination using the manufacturer’s data.', safety:'This is device identification, not installation or test instructions. Do not open or operate live equipment for this exercise.', limits:'No integral overload or short-circuit protection; not a substitute for all other protective measures.', related:['rcbo'],
ref:rcd,photo:photo('Residual_current_device_(RCD).jpg','Diermaier','CC0 1.0','Two-pole RCCB with test button and an indicated residual rating of 0.03 A')
},
{
id:'rcbo',topic:'RCBO',name:'Residual-current circuit breaker with overcurrent protection (RCBO)',category:3,sub:'Residual-current protection',level:'Intermediate',aliases:['RCBO','RCD','earth leakage','overcurrent','ஆர்.சி.பி.ஓ.'], detail:'Combines residual-current protection with overload and short-circuit protection.', tamil:'ஆர்.சி.பி.ஓ. மின்கசிவைக் கண்டறிவதோடு, அதிகச் சுமை மற்றும் குறுக்குச் சுற்றுக்கும் பாதுகாப்பு தருகிறது.', use:'Combining residual and overcurrent protection in one circuit device.', principle:'A residual-current sensing mechanism and integrated overcurrent protection act on the same breaker. The trip characteristics depend on the actual device.', identify:'The ABB example shows B16 and 30 mA. The ratings serve different functions; rely on the exact model and markings, not appearance alone.', choose:'Check the residual-current type and rating, trip curve, breaking capacity and network conditions against manufacturer data and project requirements.', safety:'This is device identification, not installation or test instructions. Selecting or testing installed protection requires qualified personnel.', limits:'Protection is limited by device type, ratings and installation design; it cannot detect every shock scenario.', related:['rccb'],
ref:rcd,photo:photo('ABB_RCBO.jpg','Jahoe','Public domain','ABB DS951-A RCBO face with B16 and 30 mA markings and a test button')
},
{
id:'inductor',topic:'Inductor',category:1,sub:'Magnetics',level:'Beginner',aliases:['coil','choke','inductance','toroid','மின்தூண்டி','சுருள்'],detail:'Stores energy in a magnetic field and resists changes in current.',tamil:'ஒரு சுருளில் மின்னோட்டம் பாயும்போது காந்தப்புலம் உருவாகிறது. மின்னோட்டம் வேகமாக மாறினால், அந்த மாற்றத்தை எதிர்க்கும் மின்னழுத்தம் சுருளில் தோன்றும்.',use:'Filtering electrical noise and storing energy in switching converters.',principle:'For an ideal linear inductor, v = L × di/dt using the passive sign convention. As current rises, energy builds in the magnetic field; when current falls, energy can return to the circuit.',identify:'This demonstration toroid shows one wound coil and its return wire. The ring shape alone is not proof: transformers and common-mode chokes can use similar cores. Identify the windings and look up the part.',choose:'Check inductance at the relevant test conditions, winding resistance, RMS heating limits, saturation at peak current and switching frequency.',safety:'Use an isolated low-voltage demonstration. Do not disconnect an energized coil or salvage parts from unknown mains equipment for this exercise.',limits:'Inductance can fall as the core saturates. Winding resistance and core loss cause heat.',related:['transformer','capacitor'],
symbol:'<path d="M6 28h22c0-12 16-12 16 0 0-12 16-12 16 0 0-12 16-12 16 0 0-12 16-12 16 0h22"/>',
ref:['Coilcraft: An introduction to inductor specifications','https://www.coilcraft.com/en-us/resources/application-notes/getting-started-an-introduction-to-inductor-specif/'],
photo:photo('Toroidal_Inductor-Simple_with_Return_Wire.JPG','Constant314 (source photo cropped by Beao)','CC0 1.0','Demonstration toroidal inductor with one visible winding and an external return wire')
},
{
id:'transformer',topic:'Transformer',category:1,sub:'Magnetics',level:'Beginner',aliases:['power transformer','step down','step up','primary','secondary','மின்மாற்றி','டிரான்ஸ்ஃபார்மர்'],detail:'Transfers AC electrical energy between windings through a changing magnetic field.',tamil:'முதன்மைச் சுருளில் மாறும் மின்னோட்டம் காந்தப்புலத்தை உருவாக்கும். அந்தப் புலம் இரண்டாம் சுருளில் மின்னழுத்தத்தைத் தூண்டும். சுருள் சுற்றுகளின் விகிதத்தைப் பொறுத்து மின்னழுத்தம் கூடவோ குறையவோ செய்யும்.',use:'Converting voltage in power supplies; isolation in specifically rated models.',principle:'Changing magnetic flux links the primary and secondary. For an ideal transformer, V₂/V₁ ≈ N₂/N₁ when comparing winding RMS voltages under steady AC excitation. A steady DC input does not sustain a secondary voltage and can overheat a winding.',identify:'The photograph shows a small laminated EI-core power transformer. Check its label, winding diagram and exact model. A core shape or number of leads does not establish safe voltage, pinout or isolation.',choose:'Use the manufacturer’s operating frequency, primary and secondary ratings, VA, insulation and isolation information. An autotransformer does not provide galvanic isolation between input and output.',safety:'This is for identification, not mains wiring. Use only a certified, isolated low-voltage teaching source and do not connect an unknown winding to power.',limits:'Real transformers have winding and core losses, and the secondary voltage changes with load.',related:['inductor','voltage-regulator'],
symbol:'<path d="M20 8h16v3c14 0 14 9 0 9 14 0 14 9 0 9 14 0 14 9 0 9 14 0 14 9 0 9v1H20m80-40H84v3c-14 0-14 9 0 9-14 0-14 9 0 9-14 0-14 9 0 9-14 0-14 9 0 9v1h16M57 9v39M63 9v39"/>',
ref:['Hammond Manufacturing: 229 series transformer data (separate example)','https://www.hammfg.com/electronics/transformers/power/229'],
photo:photo('Small_1.5VA_EI_transformer_(%D0%A2%D1%80%D0%B0%D0%BD%D1%81%D0%BB%D0%B5%D0%B4_%D0%A2%D0%9F%D0%93-1)_01(DXO).jpg','Retired electrician','CC0 1.0','Small laminated EI-core transformer with a labelled body and pins')
},
{
id:'bjt',topic:'BJT',name:'Bipolar junction transistor (BJT)',category:2,sub:'Semiconductors',level:'Intermediate',aliases:['transistor','bipolar transistor','NPN','PNP','BC547','பைபோலார் டிரான்சிஸ்டர்'],detail:'Uses a base current to control a larger collector current.',tamil:'பேஸ் முனைக்கு அளிக்கும் சிறிய மின்னோட்டத்தால், கலெக்டர் வழியாகப் பாயும் பெரிய மின்னோட்டத்தைக் கட்டுப்படுத்தலாம். பி.ஜே.டி.யை சுவிட்சாகவும் பெருக்கியாகவும் பயன்படுத்தலாம்.',use:'Amplifying signals and switching small loads.',principle:'A forward-biased base–emitter junction injects carriers into the base. In forward-active operation, collector current is related to base current; gain varies and is not a fixed guaranteed design constant.',identify:'The photographed BC547s are NPN BJTs in TO-92 bodies. Emitter, base and collector positions depend on the exact part and package drawing, not the flat face alone.',choose:'Check polarity, collector current and voltage limits, gain at the relevant bias, saturation voltage and heat dissipation.',safety:'Do not identify an unknown device by package alone. Test only disconnected, low-energy training parts with the matching datasheet.',limits:'A BJT needs base drive. Gain, saturation voltage and switching behavior depend on current and temperature.',related:['mosfet','diode','voltage-regulator'],
symbol:'<path d="M8 28h29m0-16v32m0-20 30-14h25m-55 22 30 14h25m-38-10 13 10-16-2" />',
ref:['onsemi: BC546–BC550 NPN transistor datasheet','https://www.onsemi.com/download/data-sheet/pdf/bc550-d.pdf'],
photo:photo('Transistor_-_1.jpg','Pxchanh','CC0 1.0','Real BC547 NPN bipolar transistors with black TO-92 bodies and three wire leads')
},
{
id:'mosfet',topic:'MOSFET',name:'MOSFET',category:2,sub:'Semiconductors',level:'Intermediate',aliases:['metal oxide semiconductor field effect transistor','power transistor','FET','IRF630','மாஸ்ஃபெட்','மாஸ்பெட்'],detail:'Uses gate-to-source voltage to control current through a channel.',tamil:'கேட் மற்றும் சோர்ஸ் முனைகளுக்கிடையிலான மின்னழுத்தம், டிரெயின் வழியாகப் பாயும் மின்னோட்டத்தைக் கட்டுப்படுத்தும். கேட் திரெஷோல்டை அடைந்தால் மட்டும் மாஸ்ஃபெட் முழுமையாக இயங்கிவிட்டது என்று அர்த்தமில்லை.',use:'Switching power supplies, motor drivers and low-voltage load control.',principle:'An electric field at the insulated gate changes the channel conductivity. Steady DC gate current is normally very small, but the driver must charge and discharge the gate during transitions.',identify:'The IRF630 in the photo is an N-channel power MOSFET. A TO-220 outline also appears on voltage regulators and other parts; match the markings and exact package variant before identifying terminals.',choose:'Check VDS, RDS(on) at the actual gate drive, maximum VGS, gate charge, safe operating area and thermal conditions.',safety:'An insulated gate is sensitive to static discharge. Use a low-energy test circuit and never assume a pinout from the mounting tab.',limits:'Threshold voltage is measured at small current and does not guarantee low on-resistance. Switching and conduction both generate heat.',related:['bjt','diode','voltage-regulator'],
ref:['STMicroelectronics: IRF630 datasheet; see its package drawing','https://www.st.com/resource/en/datasheet/irf630.pdf'],
photo:photo('Electronic-Component-Through-Hole-Transistor.jpg','Evan-Amos','Public domain','IRF630 N-channel MOSFET in a black TO-220 case with metal mounting tab and three leads')
},
{
id:'voltage-regulator',topic:'Voltage Regulator',name:'Voltage regulator',category:2,sub:'Power management',level:'Beginner',aliases:['linear regulator','7805','TS7805','voltage regulation','மின்னழுத்த சீராக்கி'],detail:'Keeps the output voltage near a target when the input or load changes within specified limits.',tamil:'உள்ளீட்டு மின்னழுத்தம் அல்லது சுமை மாறினாலும், குறிப்பிட்ட வரம்புக்குள் வெளியீட்டு மின்னழுத்தத்தைச் சீராக வைத்திருப்பதே ரெகுலேட்டரின் வேலை.',use:'Powering logic, sensors and other circuits from a stable supply rail.',principle:'A linear regulator uses feedback and a pass element to control the output. A switching regulator uses a different energy-transfer method and may step down, step up or invert voltage depending on its topology.',identify:'The pictured TS7805 is a fixed positive linear regulator, not a MOSFET. The outline and three leads are not enough to identify the part. Look up input, common and output for the exact part.',choose:'Check voltage, load, headroom, dissipation, required capacitors and conditions. For a linear regulator, approximate heat loss under load is (Vin − Vout) × Iout, excluding quiescent losses.',safety:'Work only with isolated low-voltage supplies for learning. Verify the pin diagram before applying power and allow hot components to cool.',limits:'Linear regulators do not boost voltage. Insufficient headroom can cause the output to fall, and excess input-to-output drop can overheat the device.',related:['mosfet','zener-diode','transformer'],
ref:['STMicroelectronics: L78 positive linear regulator family (separate example)','https://www.st.com/resource/en/datasheet/l78.pdf'],
photo:photo('TS7805_voltage_regulator.JPG','Anonimski','CC0 1.0','TS7805-marked fixed positive linear voltage regulator with three pins in an insulated-tab package')
},
{
id:'zener-diode',topic:'Zener Diode',name:'Zener diode',category:2,sub:'Semiconductors',level:'Beginner',aliases:['zener','reverse breakdown','zener voltage','ஜீனர் டையோடு','ஜீனர்'],detail:'Operates in controlled reverse breakdown to limit or reference a voltage.',tamil:'ஜீனர் டையோடு குறிப்பிட்ட பின்னோக்கு மின்னழுத்தத்தை அடைந்ததும் கடத்தத் தொடங்கும். மின்னோட்டத்தைக் கட்டுப்படுத்தினால், அதன் குறுக்கே உள்ள மின்னழுத்தம் பெயரளவு ஜீனர் மதிப்புக்கு அருகில் இருக்கும்.',use:'Low-power voltage references, shunt regulation and voltage clamping.',principle:'A Zener is operated in reverse breakdown with current kept within its ratings. Its reverse voltage depends on current and temperature, so it is not a perfectly fixed voltage source.',identify:'The cathode band identifies orientation on many axial parts, but does not identify the voltage. A glass Zener can resemble an ordinary signal diode; read its part marking or documentation.',choose:'Check specified Zener voltage at test current, tolerance, power derating and dynamic resistance. A series element or other current limit is necessary in a shunt circuit.',safety:'Use an isolated low-voltage example and keep current and power within datasheet limits. Never connect across a source without current limiting.',limits:'It dissipates power and cannot replace a suitable regulator for heavy or highly variable loads.',related:['diode','voltage-regulator'],
symbol:'<path d="M6 28h36m36 0h36M72 12h6v32h6"/><path d="M42 11v34l36-17z"/>',
ref:['Vishay: BZX55 small-signal Zener diode family','https://www.vishay.com/docs/85604/bzx55.pdf'],
photo:photo('Zener_Diode.jpg','Windell Oskay','CC BY 2.0','Glass axial Zener diode with its marked cathode end visible')
}
,
{
id:'ldr',topic:'LDR',name:'Light-dependent resistor (LDR)',category:2,sub:'Sensors and variable resistors',level:'Beginner',aliases:['photoresistor','CdS photocell','light sensing','ஒளி சார்ந்த மின்தடை'],detail:'Its resistance falls as illumination increases.',tamil:'ஒளிச்சார்பு மின்தடையின் மேல் விழும் ஒளி அதிகரிக்கும்போது அதன் எதிர்ப்பு குறையும். வெளிச்சத்தையும் இருளையும் வேறுபடுத்த இதைப் பயன்படுத்தலாம்.',use:'Ambient-light detection in a divider, such as a light-controlled indicator.',principle:'In a photoconductive material, absorbed light increases the available charge carriers. The resistance depends on illumination and wavelength; it is not generally linear in lux.',identify:'The photograph shows a two-lead CdS cell with a visible interdigitated surface. It has no polarity. The circular shape does not establish ratings.',choose:'Compare dark resistance, resistance at the specified illuminance, spectral response and response time. Verify material restrictions for the intended product.',safety:'Use an isolated low-voltage demonstration. Do not break or grind CdS cells; observe local disposal requirements.',limits:'Light history, temperature and part tolerance affect the reading. An uncalibrated divider is not a lux meter.',related:['resistor','ntc-thermistor'],
ref:['Advanced Photonix: NSL-19M51 CdS photocell (separate example)','https://advancedphotonix.com/wp-content/uploads/2015/07/NSL-19M51.pdf'],
photo:photo('LDR07_Light-dependent_CdS_photoresistor.jpg','BenTheWikiMan','Public domain','LDR07 CdS photoresistor with a visible interdigitated sensing surface and two leads')
},
{
id:'ntc-thermistor',topic:'Thermistor',name:'Negative-temperature-coefficient thermistor (NTC)',category:2,sub:'Sensors and variable resistors',level:'Beginner',aliases:['NTC','thermistor','temperature sensor','inrush limiter','தெர்மிஸ்டர்','வெப்ப மின்தடை'],detail:'Its resistance decreases as the thermistor itself warms up.',tamil:'என்.டி.சி. தெர்மிஸ்டரின் வெப்பநிலை உயரும்போது அதன் எதிர்ப்பு குறையும். வெப்பநிலையை அளக்கவும் தொடக்க மின்னோட்டத்தைக் கட்டுப்படுத்தவும் வெவ்வேறு வகைகள் பயன்படுகின்றன.',use:'Temperature sensing or inrush limiting, depending on the part design.',principle:'An NTC has a negative resistance–temperature slope over its useful range. In a power NTC inrush limiter, current heats the element, reducing its resistance after turn-on. Sensor circuits generally limit current to reduce measurement error from self-heating.',identify:'The photograph shows a vintage MMT-8 power NTC example, not a generic sensing bead. Read the markings and datasheet before assuming reference resistance, temperature range or intended use.',choose:'For sensing, check nominal resistance and reference temperature, tolerance and resistance–temperature curve. For inrush limiting, check continuous current, permitted startup energy and cooling time.',safety:'A power thermistor may remain hot after switch-off. Identify the component on a disconnected board; do not test it on mains for this lesson.',limits:'The resistance curve is nonlinear; a warm inrush limiter may not adequately limit a rapid restart.',related:['resistor','ldr'],
ref:['TDK: How to use NTC thermistors for inrush current limiting','https://product.tdk.com/en/techlibrary/applicationnote/howto_ntc-limiter.html'],
photo:photo('Power_USSR_resistor_MMT8.JPG','Dmitry G','Public domain','Vintage MMT-8 power NTC thermistor, pictured as a part identification example')
},
{
id:'bridge-rectifier',topic:'Bridge Rectifier',name:'Single-phase bridge rectifier',category:2,sub:'Semiconductors',level:'Beginner',aliases:['rectifier bridge','full-wave rectifier','Graetz bridge','diode bridge','பிரிட்ஜ் ரெக்டிஃபையர்','திருத்தி'],detail:'Converts both AC half-cycles to the same output polarity.',tamil:'பிரிட்ஜ் ரெக்டிஃபையரில் நான்கு டையோடுகள் இருக்கும். ஏசி உள்ளீட்டின் இரு அரைச் சுழற்சிகளிலும் சுமை வழியாக மின்னோட்டம் ஒரே திசையில் பாயும்.',use:'Producing pulsating DC from an AC source before filtering or regulation.',principle:'Two diodes conduct in each half-cycle when sufficient forward voltage is available. Current flows through the load in the same direction in both halves. The unfiltered output pulses at twice the source frequency when conducting.',identify:'The photographed D25XB60-marked example has four leads. A typical single-phase bridge has two AC terminals and positive and negative DC terminals; the order is not universal. Match the package diagram.',choose:'Check reverse-voltage rating, average forward current under the stated cooling conditions, surge capability and forward voltage. A capacitor-input load can draw higher peaks than a resistive one.',safety:'Use the virtual bridge or a properly isolated low-voltage demonstrator. Rectification does not provide isolation or make a mains circuit safe.',limits:'There is a forward drop across two junctions, and an unfiltered bridge produces ripple rather than steady DC.',related:['diode','capacitor','zener-diode'],
ref:['Vishay: DF-series single-phase bridge rectifier datasheet (separate example)','https://www.vishay.com/docs/88571/dfm.pdf'],
photo:photo('25A,600V_noname_rectifier_bridge_02.jpg','Retired electrician','CC0 1.0','Four-lead bridge rectifier with a D25XB60-marked molded package')
}
,
{
id:'battery',topic:'Battery',name:'Battery and cell',category:1,sub:'Power sources',level:'Beginner',aliases:['AA','alkaline cell','DC source','மின்கலம்','பேட்டரி'],detail:'Converts chemical energy into electrical energy and supplies direct current to a load.',tamil:'மின்கலம் வேதியியல் ஆற்றலை மின் ஆற்றலாக மாற்றுகிறது. படத்தில் இருப்பது ஓர் ஏ.ஏ. அல்கலைன் மின்கலம்; இது மீண்டும் சார்ஜ் செய்யக்கூடிய வகை அல்ல.',use:'Portable low-voltage instruments and educational battery-powered circuits.',principle:'Electrochemical reactions create a potential difference between the terminals. Terminal voltage generally falls under load; the exact response depends on the cell chemistry, state and current.',identify:'This AA alkaline cell has a raised positive button. The size alone is not enough to establish chemistry or whether it is rechargeable. Check the printed markings.',choose:'Match chemistry, device voltage range, form factor, discharge current and expected runtime. Capacity depends on load, cutoff voltage and temperature.',safety:'Do not short the terminals, charge a primary alkaline cell or mix old and new cells in the same holder.',limits:'Nominal voltage is not a precise constant; internal resistance and discharge reduce terminal voltage.',related:['resistor','voltage-regulator','digital-multimeter'],
labExercise:{
 title:'Same open-circuit voltage, different under load',
 en:'Two simulated cells both read 1.55 V with no load. At the same 0.30 A, cell A reads 1.49 V and cell B reads 1.37 V. If the load needs at least 1.45 V at the cell terminals, which cell meets that target?',
 ta:'சுமை இல்லாதபோது இரண்டு மாதிரி மின்கலங்களும் 1.55 V காட்டுகின்றன. ஒரே 0.30 A மின்னோட்டத்தில் A மின்கலம் 1.49 V, B மின்கலம் 1.37 V காட்டுகிறது. சுமைக்கு குறைந்தபட்சம் 1.45 V தேவைப்பட்டால், இந்த நிலையில் எந்த மின்கலம் பொருந்தும்?',
 extension:'Cell A meets the target by 0.04 V; B falls short by 0.08 V. Dividing voltage drop by current estimates effective resistance: A = 0.06 V ÷ 0.30 A = 0.20 Ω; B = 0.18 V ÷ 0.30 A = 0.60 Ω. These are simulated values, not ratings for the pictured cell or runtime estimates.',
 links:[['Digital Multimeter profile','/components/digital-multimeter/'],['Energizer alkaline handbook: effective resistance','https://energizer.com/wp-content/uploads/2023/12/alkaline_appman.pdf#page=10']],
},
ref:['Energizer: E91 AA alkaline cell datasheet (separate example)','https://data.energizer.com/pdfs/E91NA0426.pdf'],
photo:photo('Duracell_AA.jpg','Sbn1984','Public domain','Duracell AA alkaline cell with raised positive terminal visible')
},
{
id:'fuse',topic:'Fuse',name:'Cartridge fuse',category:1,sub:'Overcurrent protection',level:'Beginner',aliases:['cartridge fuse','fuse link','overcurrent','உருகி','ஃபியூஸ்'],detail:'Opens a circuit when its fusible element melts under sufficiently high current.',tamil:'அதிக மின்னோட்டம் போதுமான நேரம் பாய்ந்தால், ஃபியூஸின் உள்ளே உள்ள உருகும் உறுப்பு துண்டிக்கப்படும். காரணத்தைக் கண்டறியாமல் ஃபியூஸை மாற்றக்கூடாது.',use:'One-time overcurrent protection in equipment and circuits.',principle:'Current heats the internal element. Operation depends on both current magnitude and duration, as shown by the manufacturer’s time–current curve. A fuse is not designed to detect small leakage current.',identify:'The photo shows an enclosed 25 A cartridge example, not a glass fuse. The case shape alone does not establish the response, voltage rating or interrupting capacity.',choose:'Match equipment specifications and check current, voltage, AC/DC use, time–current behavior, interrupting capacity and approvals.',safety:'Use a disconnected training example for identification. Never bypass or uprate a protective fuse to prevent it blowing.',limits:'Single use; it does not reset and does not replace correctly selected shock protection.',related:['hrc-fuse','rcbo','rccb'],
ref:['Littelfuse: Fuseology Selection Guide','https://www.littelfuse.com/assetdocs/fuseology-selection-guide?assetguid=fa4aa360-f6c4-4eec-88a6-3d7ec3fe57d5'],
photo:photo('25A_ECO_cartridge_fuse,_pic2.JPG','Alf van Beem','CC0 1.0','Enclosed ECO cartridge fuse marked 25 A with metal end caps')
},
{
  id: "hrc-fuse",
  topic: "HRC Fuse",
  name: "High rupturing capacity fuse (HRC fuse)",
  category: 3,
  sub: "Overcurrent protection",
  level: "Intermediate",
  aliases: ["HRC fuse","high breaking capacity fuse","NH fuse","NH1","80NHG1B","உயர் துண்டிப்புத் திறன் ஃபியூஸ்","எச்.ஆர்.சி. ஃபியூஸ்"],
  detail: "A fuse link with a specified high capacity to interrupt fault current under rated conditions.",
  tamil: "குறிப்பிட்ட மின்னழுத்தத்திலும் சோதனை நிபந்தனைகளிலும், ஒரு ஃபியூஸ் பாதுகாப்பாகத் துண்டிக்கக்கூடிய அதிகபட்சக் குறுக்குச் சுற்று மின்னோட்டமே அதன் துண்டிப்புத் திறன். எடுத்துக்காட்டில் 80 A என்பது மதிப்பிடப்பட்ட மின்னோட்டம்; 500 V AC-இல் 120 kA என்பது துண்டிப்புத் திறன். எந்த மின்னோட்டத்தில் எவ்வளவு நேரத்தில் துண்டிக்கும் என்பதை நேரம்–மின்னோட்ட வளைவு காட்டுகிறது.",
  use: "Overcurrent protection in equipment such as distribution assemblies, using a compatible holder and a coordinated protective design.",
  principle: "A sufficiently large overcurrent heats and melts the element. The fuse’s internal construction extinguishes the resulting arc within its declared breaking capacity under rated conditions. Its time–current curve describes how quickly it opens at a given overcurrent.",
  identify: "The real photograph shows a historic Annaberg NH size 1 fuse link with a white body and blade contacts. A separate manufacturer example, Eaton Bussmann 80NHG1B, lists 80 A rated current, 500 V AC rated voltage and 120 kA breaking capacity at that voltage. The 120 kA figure is not a load rating or the current needed to make the fuse open.",
  choose: "Read the exact part’s current and voltage ratings, breaking capacity, utilisation category, time–current curve and holder compatibility. Do not assume an AC interrupt rating also applies to DC.",
  safety: "Use the photograph or a disconnected training sample for identification. Leave selection, replacement and coordination checks in installed equipment to a qualified person following the approved equipment documentation.",
  limits: "Single use. Fuse body shape and dimensions do not establish its ratings. Fuse operating time and maximum interruptible fault current describe different properties.",
  related: ["fuse","mcb","thermal-overload-relay"],
  ref: ["Eaton Bussmann: 80NHG1B ratings (separate modern example)","https://www.eaton.com/no/no-no/skuPage.80NHG1B.html"],
  notes:[["Littelfuse: Fuseology selection guide and rating definitions","https://www.littelfuse.com/assetdocs/fuseology-selection-guide?assetguid=fa4aa360-f6c4-4eec-88a6-3d7ec3fe57d5"]],
  photo: photo('NH1-80A-gL-VEB-Annaberg.jpg', 'Jjeka', 'CC0 1.0',
    'Historic Annaberg NH size 1 fuse link with a white marked body and blade contacts at both ends')
},
{
id:'potentiometer',topic:'Potentiometer',category:2,sub:'Sensors and variable resistors',level:'Beginner',aliases:['variable resistor','wiper','pot','trimmer','மாறும் மின்தடை','பொட்டென்ஷியோமீட்டர்'],detail:'Its movable contact taps a variable point along a resistive track.',tamil:'பொட்டென்ஷியோமீட்டரில் இரண்டு முனைகள் எதிர்ப்புப் பாதையின் இரு எல்லைகளுடன் இணைந்திருக்கும். நடுவிலுள்ள நகரும் தொடர்பின் நிலையை மாற்றி வெளியீட்டு மின்னழுத்தத்தை மாற்றலாம்.',use:'User controls, adjustable reference voltages and calibration.',principle:'Two terminals connect to the ends of a track and the wiper forms a third terminal. Used as a divider, its output depends on wiper position, taper and the connected load.',identify:'The pictured rotary component shows a shaft and three terminals. Check the datasheet or a disconnected resistance measurement to confirm the wiper; terminal order varies.',choose:'Check total resistance, taper, power rating, wiper current, mechanical travel and operating life.',safety:'Measure resistance only with power removed. Do not use a small signal potentiometer to directly control a large load.',limits:'A loaded wiper changes the voltage ratio; wear and dirt can cause noise or intermittent output.',related:['resistor','ldr'],
ref:['Bourns: 3296 trimming potentiometer (separate example)','https://bourns.com/products/trimpot-trimming-potentiometers/product-detail/trimpot-trimming-potentiometers-multiturn/3296'],
photo:photo('Electronic-Component-Potentiometer.jpg','Evan-Amos','Public domain','Rotary potentiometer with shaft and three terminal lugs')
},
{
id:'optocoupler',topic:'Optocoupler',category:2,sub:'Optoelectronics',level:'Intermediate',aliases:['optoisolator','4N25','phototransistor','isolation','ஒளி இணைப்பான்','ஆப்டோகப்ளர்'],detail:'Transfers a signal with light across an internal isolation barrier.',tamil:'உள்ளீட்டில் இருக்கும் எல்.இ.டி. ஒளி விடும்போது, அந்த ஒளி வெளியீட்டிலுள்ள ஃபோட்டோடிரான்சிஸ்டரை இயக்கும். இரு பக்கங்களும் நேரடியாக மின்சாரமாக இணைக்கப்படாமல் சிக்னல் கடத்தப்படுகிறது.',use:'Passing a control or feedback signal between electrically separated circuits.',principle:'An input LED emits light proportional to its drive. In the 4N25 family, a phototransistor produces output current. Current transfer ratio is a conditional ratio, not a fixed gain.',identify:'The photo shows a 4N25 package and cutaway examples. Check the orientation mark and part-specific pinout before identifying LED, collector, emitter or base connections.',choose:'Check isolation ratings and applicable system requirements, package spacing, transfer ratio at relevant conditions, switching speed and input current.',safety:'Do not use the package label alone to declare a mains circuit safe. Isolation relies on the whole design, including board layout and approvals.',limits:'Transfer ratio varies with current, temperature, parts and age. Phototransistor types may be too slow for fast interfaces.',related:['led','bjt'],
ref:['Vishay: 4N25–4N28 phototransistor optocouplers','https://www.vishay.com/docs/83725/4n25.pdf'],
photo:photo('Opto-isolator_4n25.jpg','Stefan Riepl (Quark48)','Public domain','4N25 optocoupler package with cutaway examples')
}
,
{
id:'toggle-switch',topic:'Switch',name:'Toggle switch',category:1,sub:'Switching and control',level:'Beginner',aliases:['toggle','maintained switch','SPDT','ON-OFF','சுவிட்ச்','மாற்றுச் சுவிட்ச்'],detail:'A movable lever changes which circuit contacts are connected.',tamil:'லீவரை நகர்த்தும்போது சுவிட்சுக்குள் இருக்கும் தொடர்புகள் மாறும். சில மாடல்கள் தேர்ந்தெடுத்த நிலையில் நிற்கும்; சில மாடல்கள் கையை விட்டதும் திரும்பும்.',use:'Manual on/off selection or changing between two signal paths.',principle:'The lever operates one or more poles. Each pole opens or connects a path according to the contact arrangement. A maintained position stays selected; a momentary position returns by spring action.',identify:'The pictured lever switch does not establish the number of poles or its switching pattern. Use the terminal diagram, markings and exact datasheet.',choose:'Match poles, throws, maintained or spring-return action, voltage, current and load type. A DC or inductive rating is not interchangeable with an AC resistive rating.',safety:'Identify with power disconnected. Use only an isolated low-voltage model for practice; a panel toggle is not automatically a safety isolator.',limits:'Mechanical contacts can bounce and wear. Do not assume the switch can interrupt every load at its nominal current.',related:['push-button','relay','contactor'],
ref:['NKK: M series miniature toggle switches (separate examples)','https://nkk.com/pdf/toggle_M.pdf'],
photo:photo('Togglesw2.jpg','Richard Frantz Jr.','Public domain','Panel-mounted style toggle switch with a lever, shown on graph paper')
},
{
id:'push-button',topic:'Push Button',name:'Momentary push button',category:1,sub:'Switching and control',level:'Beginner',aliases:['pushbutton','tactile switch','momentary switch','NO','NC','அழுத்துப் பொத்தான்'],detail:'Changes contact state while pressed and returns when released.',tamil:'மொமென்டரி பொத்தானை அழுத்தும்போது தொடர்பின் நிலை மாறும். கையை விட்டதும் அது தொடக்க நிலைக்குத் திரும்பும். பொதுவாகத் திறந்த தொடர்பும் பொதுவாக மூடிய தொடர்பும் வெவ்வேறு.',use:'Signal inputs, user controls and separate low-voltage command circuits.',principle:'A spring or snap contact provides return action. Normally open and normally closed describe the released electrical state. A short burst of contact bounce can appear as multiple changes to digital electronics.',identify:'The photographed switch is a small PCB tactile example. Similar-looking four-terminal devices can have pairs already connected. Use the specific diagram rather than inferring pin functions.',choose:'Check contact state, operating force, travel, life, dimensions and switching ratings. Industrial control buttons and PCB tactile switches are different classes.',safety:'Use an unpowered part or isolated low-voltage input. An ordinary push button is not a rated emergency-stop device.',limits:'A PCB signal button is not intended to drive power loads; digital inputs may need debouncing.',related:['toggle-switch','relay'],
ref:['ARATAS (formerly Omron Components): B3F tactile switches (separate examples)','https://www.aratas.com/eu-en/products/switches/B3F'],
photo:photo('Electronic-Component-Microswitch.jpg','Evan-Amos','Public domain','Small through-hole momentary tactile push button with a round actuator')
},

{
 id:'limit-switch',topic:'Limit Switch',name:'Mechanical limit switch',category:1,sub:'Switching and position sensing',level:'Beginner',
 aliases:['position switch','end-of-travel switch','roller lever','mechanical position sensor','லிமிட் சுவிட்ச்','நிலை உணரி'],
 detail:'Changes an electrical contact when a moving part reaches a defined position and operates its actuator.',
 tamil:'நகரும் பகுதி ஒரு குறிப்பிட்ட நிலையை அடைந்து இயக்கியை அழுத்தும்போது, லிமிட் சுவிட்சின் மின் தொடர்பு மாறும். வழக்கமாகத் திறந்த (NO), வழக்கமாக மூடிய (NC) என்பவை இயக்கி அழுத்தப்படாத நிலையைச் சுட்டுகின்றன.',
 use:'Sending a position signal to a controller, such as confirming that a non-safety training slide reached the end of its travel.',
 principle:'A moving target operates a roller, lever or plunger. The internal contacts then change state. The released and operated electrical states depend on the exact contact diagram and mechanism; switch bounce can produce brief extra edges.',
 identify:'The photograph shows mounted blue limit-switch housings beside a metal platform. Use the original photograph for visual identification only; actuator details, ratings and the exact models cannot be established from the image.',
 choose:'Verify actuator type, direction of operation, travel, contact arrangement, electrical ratings and enclosure suitability in the model documentation. The manufacturer link is a general design reference, not a match to the pictured switches.',
 safety:'This exercise is a simulated status input, not an escalator or machine safety circuit. Never bypass, reposition or test a fitted safety switch on operating equipment. A general-purpose position switch is not automatically suitable for a safety function.',
 limits:'A mechanical switch requires contact with a moving target and can wear or bounce. An inductive proximity sensor detects suitable metal targets without contact; it is not a direct replacement without a design review.',
 related:['push-button','toggle-switch','inductive-proximity-sensor'],
 labExercise:{
   title:'Read the state of a position input',
   en:'In a simulated switch with one NO and one NC contact, the actuator starts released: NO is open and NC is closed. When a training slide operates the switch, NO closes and NC opens. In this example, the controller labels the closed NO input “at end”.',
   ta:'ஒரு NO, ஒரு NC தொடர்புள்ள மாதிரி சுவிட்சில், இயக்கி அழுத்தப்படாதபோது NO திறந்திருக்கும்; NC மூடியிருக்கும். பயிற்சி மாதிரியில் நகரும் பகுதி இயக்கியை அழுத்தியதும் NO மூடும்; NC திறக்கும். இந்த எடுத்துக்காட்டில், NO மூடிய நிலையை “இறுதி நிலை” எனக் காட்டுகிறோம்.',
   extension:'Open the switch-bounce simulator to see why an otherwise correct mechanical transition can briefly appear as several edges. It models contact bounce, not the slide or a safety-rated response.',
   links:[['Switch bounce and debounce simulation','/electro/#tools/simulations/switch-debounce']],
 },
 ref:['OMRON Industrial Automation: Further information on limit switches','https://www.ia.omron.com/support/guide/30/further_information.html'],
 photo:photo('Limit_Switches.JPG','Mixabest','CC BY-SA 3.0','Two blue mechanical limit switches installed near the edge of a metal platform')
},
{
id:'contactor',topic:'Contactor',name:'Electromechanical contactor',category:1,sub:'Switching and control',level:'Intermediate',aliases:['magnetic contactor','motor starter contactor','power relay','கான்டாக்டர்','மின்காந்தத் தொடர்பி'],detail:'Uses a coil to close or open power contacts that switch a separately supplied load.',tamil:'காயிலுக்கு கட்டுப்பாட்டு மின்னழுத்தம் கொடுக்கும்போது மின்காந்தம் இயங்கி பிரதான தொடர்புகளை நகர்த்தும். மோட்டார் போன்ற சுமையின் மின்னோட்டம் அந்தத் தொடர்புகள் வழியாகப் பாயும்.',use:'Repeatedly switching rated motors and other electrical loads as part of a designed control system.',principle:'An energized coil moves an armature that operates main contacts and, where provided, auxiliary contacts. Selection depends on the duty and load type; a nameplate current alone does not define motor switching suitability.',identify:'The real installation photo shows an electromechanical contactor mounted in a panel. Determine coil, main power and auxiliary terminals from the specific model diagram, not wire color or apparent position.',choose:'Check coil voltage and AC/DC type, poles, switching category such as AC-3 where applicable, auxiliary contacts, duty and protective device coordination.',safety:'This is visual identification only. Do not operate or test a live panel for this lesson. A contactor is not by itself an isolation or overload protection device.',limits:'Contacts can wear or weld and coils can fail. A separate protection and isolation scheme is normally required.',related:['relay','toggle-switch','push-button','fuse','thermal-overload-relay'],
ref:['Schneider Electric: TeSys LC1D09J7 data sheet (separate example)','https://iportal.se.com/Contents/docs/SQD-LC1D09J7.PDF'],
photo:photo('ACcontactor.JPG','david shummer','Public domain','Electromechanical contactor installed in a real electrical control panel')
}
,
{
id:'digital-multimeter',topic:'Digital Multimeter',name:'Digital multimeter (DMM)',category:4,sub:'Electrical test instruments',level:'Beginner',aliases:['DMM','bench multimeter','volt ohm amp meter','டிஜிட்டல் மல்டிமீட்டர்','மின்னளவி'],detail:'Shows electrical measurements as numbers; available functions depend on the meter.',tamil:'டிஜிட்டல் மல்டிமீட்டர் மின்னழுத்தம், மின்னோட்டம், மின்தடை போன்ற அளவுகளை எண்களாகக் காட்டும். சரியான அளவீட்டு முறையைத் தேர்வு செய்ய வேண்டும். பயிற்சிக்கு மெய்நிகர் மல்டிமீட்டரைப் பயன்படுத்தலாம்.',use:'Checking DC voltage and measuring isolated components on a low-voltage bench.',principle:'The selected function determines the input circuit. For example, a voltmeter senses the potential difference across two points, while a current range measures the voltage developed across an internal shunt.',identify:'The pictured Fluke 45 is a bench DMM with front-panel input jacks and function controls. Handheld meters often use a rotary selector. Read the instrument markings and manual before selecting a function.',choose:'Compare supported functions, input impedance, range, resolution and accuracy specifications. If relevant, verify the instrument and probe ratings for the intended environment.',safety:'Practice in the simulator or on an isolated training circuit. Never place a meter set to its current function directly across a voltage source. Do not measure resistance on live circuits.',limits:'Resolution is not the same as accuracy. Input impedance can load a circuit, and some meters do not correctly report the RMS value of distorted AC waveforms.',related:['clamp-meter','oscilloscope','resistor'],
ref:['Fluke: Basic electrical measurement FAQ','https://www.fluke.com/en-us/learn/blog/electrical/basic-electrical-measurement-faq'],
photo:photo('Fluke_45_Digital_Multimeter.jpg','Whiteknight','CC BY-SA 4.0','Fluke 45 bench digital multimeter showing its front-panel inputs and display')
},

{
 id:'current-transformer',topic:'Current Transformer',name:'Metering current transformer (CT)',category:4,sub:'Electrical test instruments',level:'Intermediate',
 aliases:['CT','metering CT','instrument transformer','current ratio','மின்னோட்ட மின்மாற்றி','மின்னோட்ட மாற்றி'],
 detail:'Provides a scaled AC current signal to a compatible meter under specified conditions.',
 tamil:'மின்னோட்ட மின்மாற்றி (CT), முதன்மை ஏசி மின்னோட்டத்துக்குச் சமவிகிதமான இரண்டாம் நிலை மின்னோட்டத்தை அளவீட்டுக் கருவிக்குக் கொடுக்கிறது. விகிதம், துல்லிய வகுப்பு மற்றும் அனுமதிக்கப்பட்ட அளவீட்டுச் சுமையை அதன் தரவுத்தாளில் சரிபார்க்க வேண்டும்.',
 use:'Feeding compatible meters and monitoring equipment with a scaled representation of AC current.',
 principle:'Primary AC produces changing magnetic flux in the core. The secondary current follows the nameplate ratio approximately within specified current, frequency and burden conditions. A conventional metering CT is not a DC current sensor.',
 identify:'The cabinet photograph shows current transformers identified in the original source as TAA and TAC. The photograph does not establish their ratio or class. The 100/5 A values below belong only to a separate model example.',
 choose:'Check ratio, rated secondary current, accuracy class, rated burden, frequency, and mechanical fit using the exact datasheet. A meter can display scaled primary current only when the programmed ratio matches the installed transformer.',
 safety:'Use the values as a reading exercise only. Do not open a current-output CT secondary while primary current is flowing: a dangerous voltage can develop. Do not open the pictured cabinet or alter wiring for this lesson.',
 limits:'Burden, saturation and operation outside the rated range can affect readings. Metering and protection CTs have different performance requirements.',
 related:['clamp-meter','energy-meter','transformer'],
 labExercise:{
  title:'Read a 100/5 A ratio',
  en:'In an ideal 100/5 A model, the primary-to-secondary current ratio is 20:1. At 60 A primary current, the secondary current is 60 ÷ 20 = 3 A. A meter already displaying scaled primary current would show 60 A; do not multiply that reading a second time.',
  ta:'100/5 A மாதிரியின் மின்னோட்ட விகிதம் 20:1. முதன்மை மின்னோட்டம் 60 A என்றால், இரண்டாம் நிலை மின்னோட்டம் 60 ÷ 20 = 3 A. விகிதம் ஏற்கெனவே அமைக்கப்பட்ட மீட்டர் 60 A காட்டினால், அந்த அளவை மறுபடியும் 20-ஆல் பெருக்க வேண்டாம்.',
  extension:'If the raw secondary value were 2 A, the ideal primary-equivalent value would be 40 A. The photographed devices are not assigned these ratings.',
  links:[['Energy Meter profile','/components/energy-meter/'],['Clamp Meter profile','/components/clamp-meter/']],
 },
 ref:['Schneider Electric PowerLogic catalogue: CT functions and characteristics','https://download.se.com/files?p_Doc_Ref=PLSED309005EN_Web&p_File_name=PLSED309005EN_PowerLogic_Catalog_2024_%28Web%29.pdf#page=28'],
 photo:photo('Current_transformer.JPG','FearChild','Public domain','Rear of an electrical cabinet with current transformers identified in the source as TAA and TAC')
},
{
id:'clamp-meter',topic:'Clamp Meter',name:'Clamp meter',category:4,sub:'Electrical test instruments',level:'Beginner',aliases:['current clamp','amp clamp','clamp ammeter','கிளாம்ப் மீட்டர்','மின்னோட்ட அளவி'],detail:'Senses current from the magnetic field around a conductor without opening the circuit.',tamil:'கிளாம்ப் மீட்டர், கம்பியைத் துண்டிக்காமல் அதைச் சுற்றியுள்ள காந்தப் புலத்தின் மூலம் மின்னோட்டத்தை அளக்கும். சில கருவிகள் ஏசி மின்னோட்டத்தை மட்டுமே அளக்கும்; ஏசி மற்றும் டிசி இரண்டையும் அளவிடும் கருவிகளும் உள்ளன.',use:'Measuring load current with a suitable clamp instrument and a qualified measurement setup.',principle:'The jaws form a magnetic path around the measured conductor. With both outgoing and returning conductors inside the jaws, their opposite currents can cancel. Depending on the model, a current transformer senses AC, or a Hall-effect sensor or another DC-capable design can also sense DC.',identify:'The pictured handheld clamp meter has opening jaws above its selector and display. A jaw marking such as ACA refers to AC current; confirm the available functions from the exact model manual.',choose:'Check AC/DC capability, current range, jaw opening, accuracy at low current and the appropriate safety ratings.',safety:'Use only a purpose-built isolated trainer in this lesson. Do not open a live enclosure or clamp an exposed conductor for practice.',limits:'Jaw closure and positioning can affect readings. A general-purpose clamp may not resolve small leakage currents.',related:['digital-multimeter','oscilloscope','contactor'],
ref:['Fluke: Clamp meter FAQ','https://www.fluke.com/en-us/learn/blog/clamps/clamp-meter-faq'],
photo:photo('Clampmeter.jpg','Shriram','CC BY-SA 3.0','Handheld digital clamp meter with yellow jaws, rotary selector and display')
},
{
 id:'energy-meter',topic:'Energy Meter',name:'Electrical energy meter',category:4,sub:'Power and energy measurement',level:'Beginner',
 aliases:['energy meter','electricity meter','kWh meter','three-phase meter','Secure Elite 440','மின் ஆற்றல் மீட்டர்','மின்சார மீட்டர்'],
 detail:'Records electrical energy used over time, usually in kilowatt-hours (kWh).',
 tamil:'மின் ஆற்றல் மீட்டர், காலப்போக்கில் பயன்படுத்திய மின் ஆற்றலை kWh-ல் பதிவு செய்கிறது. kW என்பது மின் ஆற்றல் பயன்படுத்தப்படும் வீதம். ஒரே பதிவேட்டில் 30 நிமிடத்தில் 212.4 kWh-லிருந்து 213.6 kWh ஆக உயர்ந்தால், பயன்படுத்திய ஆற்றல் 1.2 kWh. அந்த நேரத்தின் சராசரி மின்திறன் 1.2 ÷ 0.5 = 2.4 kW. இது எந்த ஒரு கணத்திலும் மீட்டர் காட்டும் kW அல்ல.',
 use:'Comparing energy used by a machine, panel or building across matching time intervals.',
 principle:'Active energy accumulates from active power over time. For example, if the same cumulative import register rises from 212.4 kWh to 213.6 kWh over 30 minutes, the interval energy is 213.6 − 212.4 = 1.2 kWh. Divide by 0.5 h to find 2.4 kW average power. This is not the live kW reading; power may vary during the interval.',
 identify:'The photograph shows three Luna electronic electricity meters: a three-phase CT-operated meter at left, a three-phase direct-connected meter in the centre, and a single-phase meter at right. Secure’s Elite 440 is a separate industrial three-phase panel-meter example; its documentation lists energy registers and Modbus communication.',
 choose:'Check the exact model, monitored circuit type, active-energy units, import or export register, accuracy specification and whether readings are already scaled for instrument transformers. Do not infer those details from case shape, display layout or the manufacturer example alone.',
 safety:'Use the photo and hypothetical readings only for this exercise. Do not open a live panel; reading, selection and installation on real equipment must follow the approved documentation and site procedures.',
 limits:'Compare the same meter and register. The simple subtraction assumes matching units and scaling and no register reset or rollover. Energy alone cannot show peak or momentary power.',
 related:['digital-multimeter','clamp-meter','plc'],
 labExercise:{
  title:'Compare power factor and energy',
  en:'In AC Power, choose Three phase from kW. For a hypothetical balanced load, set line-to-line voltage to 400 V and active power to 2.4 kW. At power factor 0.80, the model gives 3.00 kVA and 4.33 A. At 1.00 it gives 2.40 kVA and 3.46 A. In Energy consumption, use 2400 W for 0.5 h: the energy is 1.20 kWh in both cases because active power is held fixed.',
  ta:'AC Power கணக்கியில் Three phase from kW முறையைத் தேர்வு செய்யுங்கள். சமச்சீர் மூன்று கட்ட மாதிரியில், கட்டங்களுக்கு இடையிலான மின்னழுத்தத்தை 400 V ஆகவும் செயல் மின்திறனை 2.4 kW ஆகவும் அமைக்கவும். பவர் ஃபாக்டர் 0.80 என்றால் 3.00 kVA, 4.33 A கிடைக்கும்; 1.00 என்றால் 2.40 kVA, 3.46 A கிடைக்கும். Energy consumption கருவியில் 2400 W, 0.5 h எனக் கொடுங்கள். செயல் மின்திறன் மாறாததால், இரு நிலைகளிலும் மின் ஆற்றல் 1.20 kWh ஆகவே இருக்கும்.',
  extension:'Try a different load over the same 30 minutes: 2.4 kW for 20 minutes, then 1.2 kW for 10 minutes. Energy is 0.80 + 0.20 = 1.00 kWh, about 16.7% below the 1.20 kWh baseline. These are calculator examples, not field measurements.',
  links:[['AC Power calculator','/electro/#tools/calculators/c21'],['Energy consumption utility','/electro/#tools/utilities/util-energy']],
 },
 ref:['Secure Meters: Elite 440 three-phase panel meter (separate example)','https://www.securemeters.com/sa/product/multi-function-panel-meters/elite-440/'],
 photo:photo('Electronic_Electricity_Meters.jpg','Mamlik','CC0 1.0','Three Luna electronic electricity meters with LCD windows and transparent lower terminal covers')
},
{
id:'oscilloscope',topic:'Oscilloscope',name:'Digital oscilloscope',category:4,sub:'Electrical test instruments',level:'Intermediate',aliases:['scope','DSO','waveform','voltage versus time','ஆசிலோஸ்கோப்','அலைவடிவ அளவி'],detail:'Plots signal voltage versus time so timing and waveform shape can be examined.',tamil:'ஆசிலோஸ்கோப் மின்னழுத்தம் நேரத்துடன் எப்படி மாறுகிறது என்பதை அலைவடிவமாகக் காட்டும். அதிலிருந்து உச்ச மின்னழுத்தம், அலைவுக் காலம், அதிர்வெண் போன்றவற்றைப் படிக்கலாம்.',use:'Observing timing, edges, ringing and wave shape in isolated low-voltage circuits.',principle:'A digital oscilloscope samples the input over time. Triggering aligns acquisitions to a chosen condition. The display uses vertical voltage and horizontal time scales.',identify:'The photograph shows a Rigol DS1054Z desktop scope, with a waveform display, front-panel input connectors and controls for vertical scale, time base and triggering.',choose:'Consider bandwidth with the probe, sample rate, record length, channel count and any isolation requirements.',safety:'The ground clip of a typical earth-referenced bench scope is not a floating reference. Do not attach it to mains or to an unknown powered node. Use the guided simulation or a suitable isolated low-voltage trainer.',limits:'Too little bandwidth rounds off fast edges, too low a sample rate can produce aliasing, and probe loading can alter what is being measured.',related:['digital-multimeter','clamp-meter','capacitor'],
ref:['Tektronix: Evaluating oscilloscope bandwidth, sample rate and performance','https://www.tek.com/en/documents/primer/evaluating-oscilloscopes'],
photo:photo('RIGOL_DS1054Z_Digital_Storage_Oscilloscope.jpg','Draconichiaro','CC BY-SA 4.0','Rigol DS1054Z digital oscilloscope displaying a periodic waveform')
}
,
{
id:'mcb',topic:'MCB',name:'Miniature circuit breaker (MCB)',category:3,sub:'Overcurrent protection',level:'Intermediate',aliases:['thermal magnetic breaker','miniature circuit breaker','overload','short circuit','எம்.சி.பி.','மின்துண்டிப்பான்'],detail:'Opens a circuit during overload or short-circuit conditions.',tamil:'அதிக மின்னோட்டம் தொடர்ந்து பாய்ந்தாலோ குறுக்குச் சுற்று ஏற்பட்டாலோ, எம்.சி.பி. சுற்றைத் துண்டிக்கும். மின்கசிவைக் கண்டறிவதற்கான தனிப் பாதுகாப்புக்கு இது மாற்றல்ல.',use:'Overcurrent protection for appropriately designed branch circuits.',principle:'In a typical thermal-magnetic MCB, a heated bimetal responds to sustained overload and a magnetic release responds to much larger short-circuit current. The trip curve describes the time and current behavior, not one fixed threshold.',identify:'The photo is an annotated Hager C10 cutaway. Identify an installed device from its front markings and part number, not by opening its case. On many units a marking such as C10 means C trip characteristic and 10 A rated current.',choose:'Check rated current, voltage, poles, tripping characteristic, breaking capacity and coordination for the installation. Use only the manufacturer data for the exact device.',safety:'This is a cutaway for identification. Do not open an installed or energized breaker, bypass it or increase its rating to stop repeated trips.',limits:'A conventional MCB does not detect small earth leakage and does not replace a correctly selected residual-current device.',related:['rccb','rcbo','fuse'],
ref:['Hager: MLN710 C10 miniature circuit breaker data (separate example)','https://assets.hager.com/step-content/P/PDS_157133870000EN/Document/std.lang.all/MLN710_0000_en-GB.pdf'],
photo:photo('MCB_Hager_C10.jpg','Marco-279','CC BY-SA 4.0','Annotated Hager C10 miniature circuit breaker cutaway with internal contacts and release mechanisms')
},
{
id:'terminal-block',topic:'Terminal Block',name:'Screw terminal block',category:10,sub:'Wire termination',level:'Beginner',aliases:['barrier strip','terminal strip','screw connection','டெர்மினல் பிளாக்','முனையத் தொகுதி'],detail:'Joins or terminates conductors at defined, insulated positions.',tamil:'கம்பிகளை ஒழுங்காக இணைக்க டெர்மினல் பிளாக் பயன்படுகிறது. பக்கத்தில் இருக்கும் முனைகள் ஒன்றோடொன்று இணைந்திருக்கும் என்று தோற்றத்தைப் பார்த்து மட்டும் முடிவு செய்யக்கூடாது.',use:'Organizing replaceable connections in a control panel or low-voltage assembly.',principle:'A screw-operated clamp applies pressure to the conductor. The current path is through the conductive terminal parts. Internal bridges, multiple levels and fuses vary by model.',identify:'The photograph shows a four-position screw barrier terminal strip. A DIN-rail feed-through block is another format; a physical row of poles is not necessarily electrically common.',choose:'Check the conductor range and type, rated voltage and current, specified torque, temperature, ferrule compatibility and mounting form.',safety:'Identify or measure continuity only on a fully disconnected training part. Do not tighten live terminals or assume a wire is isolated from appearance.',limits:'Incorrect stripping, torque or conductor choice can cause a high-resistance connection; a standard terminal is not protection or isolation.',related:['bootlace-ferrule','fuse','contactor','digital-multimeter'],
ref:['Phoenix Contact: UK 5 N screw feed-through terminal (separate format)','https://www.phoenixcontact.com/en-gb/products/feed-through-terminal-block-uk-5-n-3004362'],
photo:photo('Screw-type_terminal_block,_10mm_spacing_01.jpg','Retired electrician','CC0 1.0','Four-position screw barrier terminal strip with insulated dividers')
},
{
id:'brushed-dc-motor',topic:'Brushed DC Motor',name:'Brushed DC motor',category:9,sub:'Rotating machines',level:'Beginner',aliases:['DC motor','commutator','brush','armature','டிசி மோட்டார்','பிரஷ் மோட்டார்'],detail:'Uses a brush-and-commutator assembly to keep torque turning the shaft.',tamil:'பிரஷ் மற்றும் கம்யூட்டேட்டர், ரோட்டர் சுருள்களில் பாயும் மின்னோட்டத்தின் திசையைச் சரியான நேரத்தில் மாற்றுகின்றன. அதனால் தண்டு ஒரே திசையில் சுழல்கிறது.',use:'Driving small mechanisms, toys and actuators.',principle:'A powered armature produces torque in a magnetic field. Brushes contact rotating commutator segments, which switch the armature winding connections. A rotating motor also produces a back EMF; with the shaft stalled, that back EMF is near zero.',identify:'The pictured miniature can motor has two terminals and a protruding shaft. Can shape alone does not establish the rating or prove that another motor is brushed.',choose:'Check rated voltage, load torque, speed, stall current, duty cycle and driver current limit. Confirm polarity and rotation only for the exact motor type.',safety:'Use a restrained, isolated low-voltage demonstrator with current limiting. Keep fingers clear of rotating shafts and do not deliberately stall a powered motor.',limits:'Brushes wear, switching can cause electrical noise, and high stall current can overheat the motor or driver.',related:['battery','relay','contactor'],
ref:['maxon: DC motor operating principles and terminology','https://support.maxongroup.com/hc/en-us/article_attachments/4415193502226'],
photo:{...photo('Mini_motor_DC_3-6v.jpg','Candango da Cei','CC0 1.0','Miniature brushed DC motor with metal can, terminals and shaft'),edits:'Cropped, resized and converted to WebP.'}
},
{
id:'buzzer',topic:'Buzzer',name:'Buzzer and sounder',category:12,sub:'Audible indicators',level:'Beginner',aliases:['passive buzzer','active buzzer','piezo sounder','magnetic buzzer','பஸர்','ஒலி எச்சரிக்கை'],detail:'Converts an electrical drive signal into an audible alert.',tamil:'பஸர் மின் சிக்னலை ஒலியாக மாற்றுகிறது. உள்ளே இயக்கச் சுற்று இருக்கும் வகையும், வெளியிலிருந்து மாறும் சிக்னல் தேவைப்படும் வகையும் உண்டு.',use:'Alert tones and simple status feedback.',principle:'A piezo element flexes with voltage, while a magnetic transducer moves a diaphragm using a coil. An indicator with an internal oscillator can sound on its specified DC supply; a passive transducer needs external excitation.',identify:'The black cylindrical buzzer is near the lower-left of the breadboard in the photograph, not the green controller. Similar housings do not reveal whether external excitation is required.',choose:'Check drive type, supply range, current, frequency, sound level at the stated distance and any polarity marking. A PCB buzzer is not automatically suitable as an industrial alarm.',safety:'Treat the image as part identification only. Use isolated low-voltage examples; do not connect an unknown sounder to mains or use loud tones next to your ear.',limits:'Sound level varies with frequency, mounting and enclosure. A buzzer is not intended to reproduce speech or music accurately.',related:['led','battery','brushed-dc-motor'],
ref:['Same Sky: buzzer technologies and drive types','https://www.sameskydevices.com/blog/buzzer-basics-technologies-tones-and-driving-circuits'],
photo:photo('Raspberry_Pi_Pico_passive_buzzer_example_circuit.jpg','Ciggsaftrcryi','CC0 1.0','Context photograph of a cylindrical black passive buzzer near the lower-left of a breadboard')
},
{
id:'crystal-oscillator',topic:'Crystal Oscillator',name:'Crystal oscillator module',category:2,sub:'Timing and clocks',level:'Intermediate',aliases:['TCXO','TCVCXO','clock oscillator','quartz oscillator','கிரிஸ்டல் ஆஸிலேட்டர்','கடிகார சிக்னல்'],detail:'Uses quartz resonance and active circuitry to produce a stable clock signal.',tamil:'குவார்ட்ஸ் படிகத்தின் அதிர்வைப் பயன்படுத்தி ஆஸிலேட்டர் ஒரு நிலையான கடிகார சிக்னலை உருவாக்குகிறது. வெறும் படிகம் மட்டும் முழுமையான ஆஸிலேட்டர் அல்ல.',use:'Providing reference clocks for timing, communication and digital logic.',principle:'A quartz resonator selects a narrow frequency range and an active circuit sustains oscillation. A temperature-compensated oscillator reduces drift with compensation circuitry. Some modules also let a control voltage trim frequency.',identify:'The photograph shows a TCO-986A1 marked 26 MHz TCVCXO example, not a bare two-lead resonator. The metal case alone does not identify supply, output pin or frequency.',choose:'Check frequency, output format, supply, stability over temperature, start-up time, load and enable or control pin information. Use the exact manufacturer pin drawing.',safety:'Use a low-voltage evaluation circuit that matches the datasheet. Do not guess power or control pins or apply a higher supply to recover a missing clock.',limits:'Temperature compensation reduces drift, not eliminates it. Loading, aging and supply noise still affect the output.',related:['capacitor','oscilloscope','voltage-regulator'],
ref:['ECS: clock oscillator application notes','https://datos.ecsxtal.com/125-clock-oscillator-application-notes/'],
photo:photo('SMD_Cystal_Oscillator_TCXO.png','Appaloosa','CC BY 3.0','Marked 26 MHz surface-mount TCVCXO module with scale')
},
{
id:'timer-555',topic:'555 Timer IC',name:'555 timer IC',category:2,sub:'Timing and clocks',level:'Intermediate',aliases:['NE555','monostable','astable','one shot','555 டைமர்','நேரக் கட்டுப்பாடு'],detail:'Uses a resistor–capacitor timing network to produce a pulse or a repeating waveform.',tamil:'555 டைமரில், வெளிப்புற மின்தடையும் மின்தேக்கியும் நேரத்தை நிர்ணயிக்கின்றன. மோனோஸ்டேபிள் முறையில் ஒரு துடிப்பு கிடைக்கும்; அஸ்டேபிள் முறையில் துடிப்புகள் தொடர்ந்து உருவாகும்.',use:'Generating timed pulses, simple blinkers and low-frequency clocks.',principle:'In the classic bipolar 555, two comparators monitor trigger and threshold inputs nominally referenced to one-third and two-thirds of the supply. A latch controls the output and the discharge switch. In a simple one-shot, pulse duration is approximately 1.1RC under the usual threshold assumptions.',identify:'The photo shows marked Texas Instruments NE555 devices in two different eight-lead packages. The larger NE555P is through-hole; the smaller SOIC is surface-mount.',choose:'Check the exact family, supply range, output behavior, maximum timing-component leakage and minimum trigger requirements. CMOS 555 variants differ from the bipolar NE555.',safety:'Use a current-limited, isolated low-voltage trainer. Verify pin 1 and the exact package drawing before connecting power.',limits:'RC tolerance and capacitor leakage affect timing. Standard astable wiring cannot produce any arbitrary duty cycle without changing the circuit.',related:['capacitor','schmitt-trigger','crystal-oscillator'],
ref:['Texas Instruments: xx555 precision timers datasheet','https://www.ti.com/lit/ds/symlink/ne555.pdf'],
photo:photo('NE555_DIP_%26_SOIC.jpg','Swift.Hg','CC BY-SA 3.0','Marked NE555 timer ICs in through-hole DIP and surface-mount SOIC packages')
},
{
id:'schmitt-trigger',topic:'Schmitt Trigger',name:'Schmitt-trigger inverter',category:2,sub:'Timing and clocks',level:'Intermediate',aliases:['hysteresis','MC74HC14','74HC14','logic inverter','noise immunity','ஷ்மிட் ட்ரிக்கர்','இரைச்சல்'],detail:'Uses different rising and falling thresholds to turn slow or noisy inputs into clean logic edges.',tamil:'உள்ளீடு உயரும்போது ஒரு வரம்பையும், குறையும்போது வேறொரு வரம்பையும் ஷ்மிட் ட்ரிக்கர் பயன்படுத்துகிறது. இந்த இரு வரம்புகளுக்கு இடையில் வெளியீடு முந்தைய நிலையிலேயே இருக்கும். இன்வெர்டிங் வகையில், உயரும் உள்ளீடு மேல் வரம்பைக் கடந்ததும் வெளியீடு LOW ஆகும்.',use:'Cleaning slow logic edges and conditioning noisy sensor or logic signals.',principle:'An inverting Schmitt gate changes from logic high to low at the rising threshold. It returns high only when the input falls below the lower threshold. The threshold difference is hysteresis; the state between the thresholds depends on the prior input history.',identify:'The photo shows a Motorola MC74HC14 marked on a populated board, a six-inverter Schmitt-trigger logic IC. Many unrelated devices use the same package shape.',choose:'Check the exact logic family, supply voltage, minimum hysteresis, threshold ranges at that supply, input limits and output drive. HC and HCT thresholds are not interchangeable.',safety:'Use isolated low-voltage logic only and stay within the input and supply limits. Do not apply mains or an unknown signal directly to a logic input.',limits:'Noise that crosses both thresholds can still cause unwanted transitions. Hysteresis is a voltage margin, not a time-based debounce filter.',related:['timer-555','crystal-oscillator','push-button'],
ref:['onsemi: MC74HC14A Schmitt-trigger inverter family datasheet','https://www.onsemi.com/pdf/datasheet/mc74hc14a-d.pdf'],
photo:photo('Mitsumi_Electric_SR68-05550M_-_board_-_Motorola_MC74HC14-7442.jpg','© Raimond Spekking (via Wikimedia Commons)','CC BY-SA 4.0','Close view of a Motorola MC74HC14 Schmitt-trigger inverter soldered to a circuit board')
}

,

{
 id:'operational-amplifier',topic:'Operational Amplifier',name:'Operational amplifier (op-amp)',category:2,sub:'Analog signal processing',level:'Intermediate',
 aliases:['LM358','op amp','non-inverting amplifier','negative feedback','செயல்பாட்டு பெருக்கி','ஆப்-ஆம்ப்'],
 detail:'Amplifies a difference between two input voltages; feedback sets the useful gain.',
 tamil:'செயல்பாட்டு பெருக்கி அதன் + மற்றும் − உள்ளீடுகளின் மின்னழுத்த வேறுபாட்டைப் பெருக்கும். எதிர்மறைப் பின்னூட்டத்துடன், வெளிப்புற சுற்று தேவையான பெருக்கத்தை நிர்ணயிக்கிறது. வெளியீடு மின்வழங்கல் வரம்புகளைத் தாண்ட முடியாது.',
 use:'Buffering, filtering and scaling low-level analog signals for later processing.',
 principle:'The open-loop gain is high. In linear operation with negative feedback, the amplifier adjusts its output so the input voltages stay nearly equal; they are not physically connected. A non-inverting resistor-feedback stage has ideal gain 1 + Rf/Rg.',
 identify:'The photograph shows a marked LM358 in an eight-lead through-hole package. A similar package can contain a comparator or another unrelated circuit. Read the marking and use the package drawing.',
 choose:'Check supply range, input common-mode range, available output swing at the intended load, offset, gain bandwidth and stability. For the LM358 family, check the exact suffix and conditions; do not assume rail-to-rail operation.',
 safety:'This is an ideal simulated low-voltage signal exercise. It does not specify a practical sensor interface, supply, or component substitution.',
 limits:'The feedback formula assumes linear operation. An output can clip well before a supply rail, and bandwidth and slew rate limit the response to fast signals.',
 related:['comparator','photodiode','voltage-regulator'],
 labExercise:{
  title:'Predict a non-inverting stage output',
  en:'In an ideal model with feedback resistances Rf = 20 kΩ and Rg = 10 kΩ, the closed-loop gain is 1 + 20/10 = 3. A 0.40 V input gives 1.20 V, assuming the amplifier stays in its linear range.',
  ta:'சிறந்த மாதிரியில் Rf = 20 kΩ, Rg = 10 kΩ எனில், பின்னூட்டத்துடன் கிடைக்கும் பெருக்கம் 1 + 20/10 = 3. பெருக்கி நேரியல் வரம்பில் இயங்கும்போது, 0.40 V உள்ளீட்டுக்கு 1.20 V வெளியீடு கிடைக்கும்.',
  extension:'If an ideal model predicts a voltage outside the available output swing, the prediction no longer applies. This is not an output-swing guarantee for the pictured device.',
  links:[['Compare with a voltage comparator','/components/comparator/']]
 },
 ref:['Texas Instruments: LM358 dual operational amplifier data sheet','https://www.ti.com/lit/ds/symlink/lm358.pdf'],
 photo:photo('LM358_low-cost_op_amp.jpg','Retired electrician','CC0 1.0','Marked LM358 dual operational amplifier in an eight-lead through-hole package')
},
{
 id:'comparator',topic:'Comparator',name:'Voltage comparator',category:2,sub:'Analog signal processing',level:'Intermediate',
 aliases:['LM393','threshold detector','voltage threshold','open collector','மின்னழுத்த ஒப்பீட்டுக் கருவி','கம்பாரேட்டர்'],
 detail:'Reports which of two analog input voltages is higher, rather than scaling the voltage difference.',
 tamil:'மின்னழுத்த ஒப்பீட்டுக் கருவி இரண்டு உள்ளீடுகளில் எது உயர்ந்தது என்பதைக் கண்டறிந்து வெளியீட்டு நிலையை மாற்றுகிறது. LM393 போன்ற திறந்த கலெக்டர் வெளியீடு LOW நிலைக்கு இழுக்கும்; HIGH நிலைக்கு புல்-அப் தேவை.',
 use:'Detecting when a sensor signal crosses a reference threshold.',
 principle:'A comparator switches according to the polarity of the input voltage difference. With an LM393-style open-collector output, V+ below V− turns the output transistor on and pulls the output low; V+ above V− turns it off, leaving a high-impedance output that an external pull-up can raise.',
 identify:'The board close-up shows a Texas Instruments LM393 device. The photo does not establish the circuit around it or the behavior of similar-looking eight-lead devices.',
 choose:'Verify input common-mode limits, offset, propagation delay, output type, and valid logic levels for the exact device. A push-pull output behaves differently from an open-collector output.',
 safety:'Use this simulated threshold exercise to learn the principle. It is not a design for a machine protection channel or a fault-detection circuit.',
 limits:'Close to the reference, input offset and noise can change the switching point or cause multiple transitions. A Schmitt-trigger design uses separate rising and falling thresholds.',
 related:['operational-amplifier','schmitt-trigger','photodiode'],
 labExercise:{
  title:'Read above or below a reference',
  en:'In an ideal LM393-style model with a 1.00 V reference on V−, a V+ input of 0.80 V gives LOW. At 1.20 V, the output stops pulling low and the assumed pull-up produces HIGH.',
  ta:'சிறந்த LM393 மாதிரியில் V− குறிப்புமின்னழுத்தம் 1.00 V எனில், V+ உள்ளீடு 0.80 V ஆக இருக்கும்போது வெளியீடு LOW. உள்ளீடு 1.20 V ஆகும்போது வெளியீடு LOW நிலைக்கு இழுப்பதை நிறுத்தும்; புல்-அப் இருந்தால் HIGH கிடைக்கும்.',
  extension:'The model does not assign an exact state at equality. An actual device has offset, and a noisy signal can repeatedly cross a single threshold.',
  links:[['Compare thresholds in the Schmitt-trigger simulation','/electro/#tools/simulations/schmitt-hysteresis']]
 },
 ref:['Texas Instruments: LM393 dual voltage comparator data sheet','https://www.ti.com/lit/ds/symlink/lm393.pdf'],
 photo:photo('Dell_AA23290_-_board_1_-_Texas_Instruments_LM393-2156.jpg','© Raimond Spekking (via Wikimedia Commons)','CC BY-SA 4.0','Texas Instruments LM393 comparator mounted on a green circuit board')
},
{
id:'schottky-diode',topic:'Schottky Diode',name:'Schottky diode',category:2,sub:'Diodes and rectifiers',level:'Beginner',aliases:['Schottky barrier','Schottky rectifier','1N5819','ஷாட்கி டையோடு'],detail:'A metal–semiconductor diode chosen when low forward drop or fast switching matters.',tamil:'ஷாட்கி டையோடு உலோகம் மற்றும் குறைக்கடத்தி சந்திப்பைப் பயன்படுத்துகிறது. வழக்கமான சிலிக்கான் டையோடை விட முன்னோக்கு மின்னழுத்த வீழ்ச்சி பொதுவாகக் குறைவாக இருக்கும்; பின்னோக்குக் கசிவு அதிகமாக இருக்கலாம்.',use:'Low-voltage rectification, switching converters and polarity protection where loss matters.',principle:'A metal–semiconductor barrier favors current in one direction. Conduction is mainly by majority carriers, so stored-charge recovery is small compared with many PN rectifiers. Junction capacitance still matters in fast circuits.',identify:'The photograph shows several physical packages. A band commonly identifies the cathode on an axial type, but package shape or a band does not establish that the part is Schottky. Match the exact part marking to its data sheet.',choose:'Compare forward drop at the design current and temperature, reverse-voltage rating, reverse leakage, surge rating, and thermal limits. Use values and conditions from the specific data sheet.',safety:'Learn with a simulated or isolated low-energy circuit. Do not use a low-voltage Schottky part in a mains rectifier or substitute it by appearance.',limits:'A silicon Schottky often trades lower forward drop for higher reverse leakage, particularly when hot. A forward-drop test alone does not identify the part.',related:['diode','zener-diode','bridge-rectifier'],
ref:['Vishay: 1N5817, 1N5818 and 1N5819 Schottky barrier rectifiers','https://www.vishay.com/docs/88525/1n5817.pdf'],
photo:photo('Schottky.jpg','Steffen Maisch','Public domain','Assorted Schottky diodes in axial and power packages')
},
{
id:'photodiode',topic:'Photodiode',name:'PIN photodiode',category:2,sub:'Light sensing',level:'Beginner',aliases:['photodetector','BPW34','silicon PIN','ஃபோட்டோடையோடு','ஒளி உணரி'],detail:'Turns incident light into a small electrical current.',tamil:'ஃபோட்டோடையோடில் ஒளி விழும்போது சிறிய ஒளிமின்னோட்டம் உருவாகிறது. ஒளியின் அளவும் அலைநீளமும் அதன் பதிலை மாற்றும். படத்தில் இருப்பது BPW34 சிலிக்கான் PIN ஃபோட்டோடையோடு.',use:'Detecting visible or near-infrared light in counters, receivers and sensing circuits.',principle:'Absorbed light creates charge carriers. The junction field separates them, producing photocurrent. A detector circuit may operate with zero bias or reverse bias; bias and input circuitry affect speed, noise and leakage.',identify:'The photo shows a BPW34 with its dark sensing surface beneath a clear package. Do not identify lead connections solely by the package outline or the photograph; check the manufacturer drawing.',choose:'Check spectral response, active area, dark current, capacitance and response time for the actual detector circuit and operating bias.',safety:'Use ambient light or a small training light and an isolated low-voltage circuit. Avoid direct viewing of intense or invisible sources.',limits:'It senses light; it does not by itself give an absolute lux measurement. A reading depends on wavelength, geometry and circuit gain.',related:['ldr','led','optocoupler'],
ref:['Vishay: BPW34 and BPW34S silicon PIN photodiodes','https://www.vishay.com/docs/81521/bpw34.pdf'],
photo:photo('Bpw34frp.jpg','Dantor','CC BY-SA 3.0','BPW34 PIN photodiode with a dark sensing surface inside a clear rectangular package','Converted to WebP; catalogue thumbnail resized. Original markings retained.')
},
{
id:'varistor',topic:'Varistor',name:'Metal-oxide varistor (MOV)',category:2,sub:'Transient protection',level:'Intermediate',aliases:['MOV','voltage dependent resistor','voltage surge','வாரிஸ்டர்','மின்னழுத்த எழுச்சிப் பாதுகாப்பு'],detail:'A voltage-dependent resistor that helps limit brief voltage surges.',tamil:'மெட்டல் ஆக்சைடு வாரிஸ்டரில் மின்னழுத்தம் உயரும்போது அதன் வழியே பாயும் மின்னோட்டம் வேகமாக அதிகரிக்கும். இந்தப் பண்பு குறுகிய நேர மின்னழுத்த எழுச்சியைக் கட்டுப்படுத்த உதவுகிறது; சாதாரண ஃபியூஸுக்கு இது மாற்று அல்ல.',use:'Limiting transient overvoltage as one part of a designed protection circuit.',principle:'The metal-oxide element has a strongly nonlinear current–voltage characteristic, usually similar in either polarity. It passes little current at normal voltage and conducts much more during a surge; the resulting voltage depends on surge current, not a fixed ideal threshold.',identify:'The photograph shows the blue disk installed on a circuit board. Similar-looking ceramic capacitors and other disk components exist; use the part marking and circuit documentation, not color or shape.',choose:'Check continuous operating voltage (AC and DC ratings differ), clamping voltage at its stated test current, surge energy/current, pulse repetition and required thermal or overcurrent protection.',safety:'Identification only. Do not handle a live or previously mains-powered board unless safely isolated by a qualified person. A varistor is not an isolator, regulator or replacement for a fuse.',limits:'Repeated surges can change its characteristics. It can overheat or fail if the surge or sustained overvoltage exceeds its design limits.',related:['fuse','zener-diode','mcb'],
ref:['TDK Electronics: SIOV metal-oxide varistors, general technical information','https://www.tdk-electronics.tdk.com/download/539174/8954d4a78154a9da5c70a7119fa03e86/siov-general.pdf'],
photo:photo('Metal_Oxide_Varistor.jpg','Soumyapatra13','CC BY-SA 4.0','Blue disk metal-oxide varistor mounted on a power-supply circuit board')
}
,
{
id:'inductive-proximity-sensor',topic:'Inductive Proximity Sensor',name:'Inductive proximity sensor',category:8,sub:'Proximity and magnetic sensing',level:'Intermediate',aliases:['inductive proximity switch','metal detector','eddy current sensor','இண்டக்டிவ் அண்மை உணரி','உலோக அண்மை உணரி'],detail:'Detects a nearby metal target without contact; the sensor needs a supply.',tamil:'இண்டக்டிவ் அண்மை உணரியின் சுருள் மாறும் காந்தப்புலத்தை உருவாக்குகிறது. அருகில் உலோகம் வந்தால் அதில் சுழல் மின்னோட்டம் உருவாகும். அந்த மாற்றத்தை உணரி கண்டறிந்து, அதன் வெளியீட்டு நிலையை மாற்றும்.',use:'Counting metal parts or detecting the position of a metal flag in machinery.',principle:'The energized sensing coil generates an alternating magnetic field. A nearby conductive target develops eddy currents that change the behavior of the oscillator; internal electronics switch the output when the detection threshold is met. A separate permanent magnet is not needed.',identify:'The representative photo shows a cylindrical threaded metal body with mounting nuts and a cable. Inductive and Hall-effect devices can look similar. Confirm the exact model and detection principle from the label and documentation. The linked Omron family is a separate example.',choose:'Check target material and size, operating distance, flush or non-flush mounting, supply range, output type such as PNP or NPN, and NO or NC behavior. Output type and operating mode are separate choices.',safety:'Practice only with a supervised isolated low-voltage trainer. Do not substitute this profile for the wiring diagram or bypass a machine guard or approved safety function.',limits:'The sensing distance depends on material, target geometry and mounting. Non-ferrous targets may be detected at shorter distances than the standard iron target, depending on the model.',related:['reed-switch','hall-effect-sensor','inductor'],
ref:['Omron: E2E NEXT specifications (separate product-family example)','https://www.ia.omron.com/products/family/3790/specification.html'],
notes:[['Omron: proximity-sensor operating principles','https://www.ia.omron.com/data_pdf/guide/41/proximity_tg_e_6_2.pdf']],
photo:photo('Inductive_proximity_sensor.jpg','Ekbsensor','CC BY-SA 4.0','Representative threaded industrial inductive proximity sensor with retaining nuts and a cable')
},
{
id:'reed-switch',topic:'Magnetic Reed Switch',name:'Magnetic reed switch',category:8,sub:'Proximity and magnetic sensing',level:'Beginner',aliases:['reed contact','magnetic switch','rain gauge contact','ரீட் சுவிட்ச்','காந்த சுவிட்ச்'],detail:'A magnetic field moves sealed contacts; the bare switch has no supply input.',tamil:'ரீட் சுவிட்ச்சின் கண்ணாடிக் குழாய்க்குள் மெல்லிய உலோகத் தொடர்புகள் உள்ளன. அருகில் காந்தம் வந்தால் அவற்றின் நிலை மாறும். வெறும் ரீட் தொடர்பை இயக்க தனி மின்வழங்கல் வேண்டாம்; அதைப் படிக்கும் சுற்றுக்கு மின்வழங்கல் தேவைப்படலாம்.',use:'Detecting a lid or door position, or counting tips in a rain gauge.',principle:'An applied magnetic field magnetizes the ferromagnetic reeds so their contacts move. A normally open switch closes with sufficient field and opens after the field drops below its release level. Other contact forms exist; read the exact device data sheet.',identify:'The photo shows a glass reed capsule mounted on a tipping rain gauge PCB. The bare capsule and a complete housed sensor look different. The linked Littelfuse device is a separate enclosed reference example.',choose:'Check contact form (NO, NC or changeover), sensitivity, magnet position, contact ratings and expected bounce. Current and voltage limits are not a substitute for checking the applicable switching-power limit.',safety:'Keep glass capsules protected on a low-energy trainer. Do not bend the leads against the glass or use this ordinary switch as an unapproved safety interlock.',limits:'Contacts may bounce during a transition. Impact, excessive switching loads and magnet misalignment can affect reliability.',related:['hall-effect-sensor','inductive-proximity-sensor','push-button'],
ref:['Littelfuse: 59140 reed sensor (separate enclosed example)','https://www.littelfuse.com/products/sensors/speed-sensors/reed-sensors/59140'],
notes:[['Littelfuse: reed-switch sensitivity and contact resistance','https://www.littelfuse.com/assetdocs/measuring-reed-switch-sensitivity-and-contact-resistance-application-note?assetguid=8f4108fc-20aa-4433-9413-59c331ae584b']],
photo:photo('Reed_switch.jpg','Bidgee','CC BY 3.0','Glass reed switch mounted horizontally on a tipping rain gauge printed circuit board')
},
{
id:'hall-effect-sensor',topic:'Hall Effect Sensor',name:'Hall-effect sensor',category:2,additionalCategories:[8],sub:'Proximity and magnetic sensing',level:'Intermediate',aliases:['Hall sensor','Hall switch','magnetic flux detector','ஹால் விளைவு உணரி','காந்தப்புல உணரி'],detail:'A powered semiconductor senses magnetic flux density and can provide an analog or digital output.',tamil:'ஹால் விளைவு உணரி காந்தப்புலத்தால் உருவாகும் ஹால் மின்னழுத்தத்தை அளக்கிறது. உணரிக்கு மின்வழங்கல் தேவை. சில உணரிகள் புலத்துக்கு ஏற்ப மாறும் அனலாக் வெளியீட்டைத் தரும்; சில உணரிகள் குறிப்பிட்ட புலநிலையில் டிஜிட்டல் வெளியீட்டை மாற்றும்.',use:'Non-contact magnet position, speed or rotation sensing.',principle:'A magnetic field perpendicular to current in a semiconductor produces a transverse Hall voltage. The circuit may output an analog signal linked to field strength or a switched detection state at field thresholds. Digital switching hysteresis means operate and release thresholds differ; it is not reed-contact bounce.',identify:'The photo shows a representative cable-connected Hall-effect proximity sensor, not a TI part. Its threaded housing resembles some inductive sensors, so check the label and data sheet rather than guessing from appearance.',choose:'Check supply, analog or digital output and interface, sensitive magnetic axis, valid pole or field direction, and thresholds or sensitivity at temperature. Verify both thresholds for a digital switch.',safety:'Use an isolated low-voltage trainer with a small magnet. Do not infer safe operating conditions or pinout from its photograph or use an unapproved sensor in a protective function.',limits:'Sensing depends on the magnetic field at the sensor, which changes with orientation and distance. Nearby magnetic fields and metal can affect readings.',related:['reed-switch','inductive-proximity-sensor','schmitt-trigger'],
ref:['Texas Instruments: DRV5032 digital Hall switch (separate IC example)','https://www.ti.com/lit/ds/symlink/drv5032.pdf'],
notes:[['Texas Instruments: DRV5055 linear Hall sensor (separate IC example)','https://www.ti.com/product/DRV5055']],
photo:photo('Cyfrowy_czujnik_zbli%C5%BCeniowy_z_efektem_Halla.jpg','AgataOst','CC BY-SA 4.0','Representative cylindrical Hall-effect proximity sensor with a blue face and cable')
}
,
{
 id:'rtd',topic:'RTD',name:'Resistance temperature detector (RTD)',category:8,sub:'Temperature sensing',level:'Intermediate',
 aliases:['resistance temperature sensor','Pt100','Pt1000','platinum RTD','மின்தடை வெப்பநிலை உணரி','பிடி100'],
 detail:'Measures temperature from a predictable change in electrical resistance.',
 tamil:'RTD உணரியின் மின்தடை வெப்பநிலைக்கு ஏற்ப மாறும். பிளாட்டினம் Pt100 உணரியின் பெயரளவு மின்தடை 0 °C-ல் 100 Ω; Pt1000-க்கு அதே வெப்பநிலையில் 1000 Ω. இவை ஒரே வகையான அளவீட்டு உள்ளீடு அல்ல. கம்பியின் மின்தடையையும் சேர்த்து அளந்தால், கணக்கிடும் வெப்பநிலை மாறலாம்.',
 use:'Monitoring process or equipment temperature with a compatible instrument.',
 principle:'For a platinum RTD, resistance increases as temperature increases over its intended measurement range. An instrument infers the element resistance and converts it using the corresponding resistance-to-temperature relationship. In a basic two-wire measurement, both lead resistances add to the element resistance.',
 identify:'The photograph shows a labelled three-wire Pt100 probe. It illustrates the sensor form, not the two- or four-wire example below. The picture does not establish an accuracy class, exact model or universal wire-colour convention.',
 choose:'Verify the nominal resistance, sensor curve, accuracy class, stated temperature range, probe construction and the instrument’s supported sensing method. Follow the exact sensor and instrument documentation rather than inferring terminals from lead colours.',
 safety:'Use the calculator and hypothetical values for this exercise. Do not test or remove an installed probe from a live, hot or pressurised system.',
 limits:'The calculator models nominal element resistance only. It does not compensate for leads, self-heating, sensor tolerance or installation effects. Three-wire compensation depends on the circuit and how closely lead resistances match; ideal four-wire sensing excludes the lead drop to first order.',
 related:['ntc-thermistor','digital-multimeter','plc'],
 labExercise:{
  title:'Predict the Pt100 lead-resistance error',
  en:'Imagine an ideal Pt100 at 0 °C with element resistance 100 Ω. A two-wire measurement adds 0.50 Ω per lead and reads 101 Ω. If the calculator treats 101 Ω as the element resistance, will it report a higher or lower temperature?',
  ta:'0 °C-ல் ஒரு இலட்சிய Pt100 உணரியின் மின்தடை 100 Ω. இரு கம்பிகளும் தலா 0.50 Ω சேர்த்தால், கருவி 101 Ω அளக்கும். 101 Ω-ஐ உணரியின் மின்தடையாகக் கொடுத்தால், காட்டப்படும் வெப்பநிலை அதிகமா, குறைவா? அதிகம்: சுமார் 2.56 °C. இலட்சிய நான்கு கம்பி அளவீட்டில் உணரியின் மின்தடை மட்டும் கணக்கில் வருவதால் 100 Ω கொடுத்தால் 0 °C கிடைக்கும்.',
  extension:'Higher. Open the RTD calculator and select PT100 CVD R → T. Enter 101 Ω under Measured resistance and click Calculate for about 2.56 °C. Enter 100 Ω and recalculate for 0 °C, as with ideal four-wire sensing at the element. These are hypothetical readings; no real probe is being tested.',
  links:[['Open the RTD calculator','/electro/#tools/calculators/c26']],
 },
 ref:['Texas Instruments: A Basic Guide to RTD Measurements','https://www.ti.com/lit/an/sbaa275a/sbaa275a.pdf'],
 notes:[['Analog Devices CN0383: two-, three- and four-wire RTD measurements','https://www.analog.com/en/resources/reference-designs/circuits-from-the-lab/CN0383.html']],
 photo:photo('3_wire_PT100_Sensor.jpg','Suyash Dwivedi','CC BY-SA 4.0','A labelled three-wire Pt100 temperature probe', 'Resized and converted to WebP; metadata removed.')
},
{
  "id": "ferrite-bead",
  "topic": "Ferrite Bead",
  "name": "Chip ferrite bead",
  "category": 2,
  "sub": "EMI filtering",
  "level": "Intermediate",
  "aliases": [
    "ferrite bead",
    "EMI suppression bead",
    "power rail filter bead",
    "BLM18SP601SN1D",
    "ஃபெரைட் பீட்",
    "ஃபெரைட் இரைச்சல் வடிகட்டி"
  ],
  "detail": "Low DC resistance passes supply current; frequency-dependent impedance can reduce high-frequency noise.",
  "tamil": "ஃபெரைட் பீட் DC மின்னோட்டத்துக்கு மிகக் குறைந்த மின்தடையைக் கொடுக்கும். அதிக அதிர்வெண்ணில் அதன் மின்மறுப்பு மாறும்; அதனால் குறிப்பிட்ட அதிர்வெண் பகுதிகளில் இரைச்சலைக் குறைக்க உதவும். 100 MHz-ல் தரப்பட்ட மின்மறுப்பு, DC மின்தடை அல்ல.",
  "use": "Reducing high-frequency interference conducted along some low-voltage supply rails.",
  "principle": "A chip bead is a series component; its resistive and reactive impedance vary with frequency. In a useful band, losses in the ferrite help dissipate noise energy. The 100 MHz catalogue impedance is not a DC value or a prediction of attenuation in the assembled circuit.",
  "identify": "The representative filter-board photograph shows L2, L3 and L4 beside capacitors. Small beads may resemble other surface-mount passives. Use the board reference and parts list; the photograph does not identify the Murata example below.",
  "choose": "Check the impedance curve at the noise frequency and actual DC bias, DC resistance, temperature-dependent current rating and filter response. For Murata BLM18SP601SN1D, the specification lists 1.5 A at 85 °C ambient and 1.0 A at 125 °C ambient; use the exact part specification, not these values for every bead.",
  "safety": "This is a calculation exercise, not a recommendation to modify an energized board, mains wiring or protective equipment.",
  "limits": "Supply current can reduce effective impedance, and the bead plus nearby capacitors can produce resonance peaking. The specified impedance alone does not determine decibels of noise reduction.",
  "related": [
    "inductor",
    "capacitor",
    "digital-multimeter"
  ],
  "labExercise": {
    "title": "Estimate DC drop without using the 100 MHz impedance",
    "en": "Murata specifies 600 Ω nominal at 100 MHz and 0.140 Ω maximum initial DC resistance for BLM18SP601SN1D. For a hypothetical steady DC current of 100 mA, use the tabulated initial DCR to estimate the voltage drop. Can either number tell you how much noise this board will lose at 5 MHz?",
    "ta": "Murata BLM18SP601SN1D-க்கு 100 MHz-ல் பெயரளவு மின்மறுப்பு 600 Ω; ஆரம்பநிலை அதிகபட்ச DC மின்தடை 0.140 Ω. எடுத்துக்காட்டில் 100 mA × 0.140 Ω = 14 mV. 5 MHz இரைச்சல் எவ்வளவு குறையும் என்பதை இந்த இரண்டு மதிப்புகளால் மட்டும் அறிய முடியாது.",
    "extension": "0.100 A × 0.140 Ω = 0.014 V, or 14 mV. The example uses the initial DCR limit, not a measured value or a guarantee under other conditions. For 5 MHz, check the biased impedance curve and the surrounding circuit.",
    "links": [
      [
        "Review the difference between a bead and an inductor",
        "/components/inductor/"
      ]
    ]
  },
  "ref": [
    "Murata: chip ferrite bead specification, page 2, BLM18SP601SN1D",
    "https://pim.murata.com/asset/pim4/ferriteBeadInductortypefilter/ENFA0003_PDF_FERRITEBEADINDUCTORTYPEFILTER?lastModifiedDatetime=20250707190934#page=2"
  ],
  "notes": [
    [
      "Analog Devices AN-1368: DC bias, impedance and resonance",
      "https://www.analog.com/en/resources/app-notes/an-1368.html"
    ]
  ],
  "photo": {
    "url": "https://commons.wikimedia.org/wiki/File:SMD_Ferrite_beads_and_Capicators_-_Filter_bank.jpg",
    "credit": "wdwd",
    "alt": "Three surface-mount ferrite beads labelled L2, L3 and L4 beside capacitors on a filter circuit board",
    "license": [
      "CC BY-SA 4.0",
      "https://creativecommons.org/licenses/by-sa/4.0/"
    ],
    "edits": "Converted to WebP and resized for the catalogue card without cropping; metadata removed."
  }
},
{
 id:'thermocouple',topic:'Thermocouple',name:'Thermocouple (Type K)',category:8,sub:'Temperature sensing',level:'Intermediate',
 aliases:['K type thermocouple','cold junction compensation','Seebeck effect','வெப்ப இணை','தெர்மோகப்பிள்','குளிர் இணை ஈடுசெய்தல்'],
 detail:'Two dissimilar metal leads produce a small voltage that depends on the temperatures of the sensing and reference junctions.',
 tamil:'வெப்ப இணை (Thermocouple) என்பது முனையில் இணைக்கப்பட்ட இரு வேறுபட்ட உலோகக் கம்பிகள். உணரும் முனைக்கும் கருவியின் குறிப்பு இணைப்புக்கும் இடையிலான வெப்பநிலை வேறுபாட்டால் சிறிய மின்னழுத்தம் உருவாகும். உணரும் முனையின் வெப்பநிலையை அறிய, குறிப்பு இணைப்பின் வெப்பநிலையையும் கருவி கணக்கில் எடுக்க வேண்டும்.',
 use:'Monitoring equipment or process temperatures with a compatible thermocouple input.',
 principle:'The Seebeck effect produces a voltage when the thermocouple legs span a temperature difference. The raw reading is the difference between two voltages on the same type-specific reference curve. A compatible instrument measures the terminal temperature and adds its equivalent voltage before converting the sum to temperature.',
 identify:'The representative Type K photo shows a small welded bead, insulated leads and a two-pin connector. A metal sheath may hide the junction on other probes. Read the type marking and data sheet; connector colour alone is not proof of type.',
 choose:'Match the thermocouple type, polarity, compatible extension wire and instrument input. Verify the assembly temperature rating, junction construction, accuracy and response time for the application.',
 safety:'The worked example uses hypothetical values only. Do not touch, remove or test an installed probe on live, hot or pressurised equipment.',
 limits:'The voltage-to-temperature curve is nonlinear. The sensing assembly and readout may have narrower ranges than the reference table. Junction temperature gradients, sensor tolerance and electrical noise can affect the reading. Unlike an RTD, a thermocouple is read as a voltage, not as a resistance.',
 related:['rtd','ntc-thermistor','digital-multimeter'],
 labExercise:{
  title:'Correct a Type K reading for the reference junction',
  en:'The sensing tip is at 100 °C and the instrument terminals are at 25 °C. From the Type K table with a 0 °C reference, the corresponding voltages are 4.096 mV and 1.000 mV. The ideal raw input is 4.096 − 1.000 = 3.096 mV. How does the instrument recover the tip temperature?',
  ta:'உணரும் முனை 100 °C; கருவியின் குறிப்பு இணைப்பு 25 °C. 0 °C-ஐக் குறிப்பாகக் கொண்ட Type K அட்டவணையில் இவற்றுக்கு முறையே 4.096 mV, 1.000 mV கிடைக்கும். கருவி அளப்பது 4.096 − 1.000 = 3.096 mV. கருவி மீண்டும் 1.000 mV சேர்த்து 4.096 mV-ஐ அட்டவணையில் பார்த்தால் 100 °C கிடைக்கும்.',
  extension:'Add the reference-junction equivalent: 3.096 + 1.000 = 4.096 mV. Look up that sum to get 100 °C. Looking up the raw 3.096 mV directly would give about 76 °C, not 100 °C. This example ignores probe and readout errors.',
  links:[['Compare with the resistance-based RTD profile','/components/rtd/']],
 },
 ref:['NIST Monograph 175: Type K voltage table, B7.1.1','https://nvlpubs.nist.gov/nistpubs/Legacy/MONO/nistmonograph175.pdf'],
 notes:[['Analog Devices: Cold-Junction Compensation in Thermocouples','https://www.analog.com/en/resources/technical-articles/cold-junction-compensation-in-thermocouple-guide.html'],['Analog Devices: MAX31856 thermocouple converter and data sheet','https://www.analog.com/en/products/max31856.html']],
 photo:photo('Thermocouple0003.jpg','Sovxx','CC BY-SA 3.0','Type K thermocouple with a small welded bead and a yellow two-pin plug','Resized without cropping and converted to WebP; metadata removed.')
},
{
 id:'photoelectric-sensor',topic:'Photoelectric Sensor',name:'Photoelectric sensor',category:8,sub:'Optical sensing',level:'Intermediate',
 aliases:['photo eye','photoelectric switch','through beam','retroreflective','diffuse reflective','ஒளிமின் உணரி','ஒளி அண்மை உணரி'],
 detail:'Detects an object by checking whether light reaches a receiver or reflects back from the target.',
 tamil:'ஒளிமின் உணரி, ஒளியை அனுப்பி அதன் பெறுநருக்கு எவ்வளவு ஒளி கிடைக்கிறது என்று பார்க்கிறது. நேர்கதிர் வகையில் பொருள் ஒளியை மறைக்கிறது. பிரதிபலிப்பான் வகையில் திரும்பும் கதிரைப் பொருள் மறைக்கிறது. பரவல் பிரதிபலிப்பு வகையில் பொருளே ஒளியை உணரிக்குத் திருப்புகிறது.',
 use:'Detecting cartons or checking the presence of a workpiece without contact.',
 principle:'Through-beam uses a separate emitter and receiver. Retroreflective combines them in one housing and returns the beam with a separate reflector. In diffuse-reflective sensing the target itself returns enough light to the receiver. Light-ON and Dark-ON describe which received-light state activates the output; neither label by itself means that an object is present.',
 identify:'The representative photograph shows a cable-connected optical head. Do not infer its optical mode, voltage, wiring or switching behavior from the housing alone. Read the model label and data sheet.',
 choose:'Check the optical arrangement, target colour, finish and size, available mounting, exact rated distance, response time, output interface and Light-ON or Dark-ON behavior. Transparent targets may need a purpose-designed model.',
 safety:'This example is for learning the signal states, not wiring. An ordinary photoelectric sensor does not substitute for a certified protective light curtain or an approved machine safety function.',
 limits:'Alignment, dirt on the optics, shiny backgrounds, transparent targets and some lighting conditions can affect detection. Diffuse range depends strongly on the target surface.',
 related:['inductive-proximity-sensor','hall-effect-sensor','plc'],
 labExercise:{
   title:'Predict the output when a box breaks the beam',
   en:'Assume an aligned through-beam pair, an opaque box and ideal detection. Before the box arrives the receiver sees light. The box blocks the beam, then the beam returns after the box has passed. What happens in each output mode?',
   ta:'நேர்கதிர் உணரியில் பெட்டி வருவதற்கு முன் பெறுநருக்கு ஒளி கிடைக்கும். பெட்டி கதிரை மறைக்கும்போது ஒளி கிடைக்காது; பெட்டி சென்றதும் மீண்டும் கிடைக்கும். Light-ON வெளியீடு ON → OFF → ON. Dark-ON வெளியீடு OFF → ON → OFF.',
   extension:'Light-ON goes ON → OFF → ON. Dark-ON goes OFF → ON → OFF. A diffuse sensor aimed at a suitably reflective box may instead gain received light when the box arrives, so do not copy the same interpretation across sensing arrangements.',
   links:[['Compare metal-only inductive sensing','/components/inductive-proximity-sensor/']],
 },
 ref:['OMRON: Technical Explanation for Photoelectric Sensors','https://www.ia.omron.com/data_pdf/guide/43/photoelectric_tg_e_8_2.pdf'],
 notes:[['OMRON: Definitions of Light-ON, Dark-ON and sensing distance','https://www.ia.omron.com/support/guide/43/explanation_of_terms.html']],
 photo:photo('Photoelectric_sensor.jpg','Honmingjun','CC BY-SA 3.0','Cable-connected photoelectric sensor with a rectangular optical head','Resized without cropping and converted to WebP; metadata removed.')
},
{
 id:'arduino-uno',topic:'Arduino',name:'Arduino UNO R3',category:13,sub:'Microcontroller development boards',level:'Beginner',aliases:['UNO Rev3','ATmega328P','Arduino board','ஆர்டுயினோ','அர்டுயினோ'],
 detail:'A programmable 5 V development board for learning inputs, outputs and basic control.',
 tamil:'ஆர்டுயினோ UNO R3 என்பது ATmega328P கொண்ட 5 V மைக்ரோகண்ட்ரோலர் பலகை. பொத்தான் போன்ற உள்ளீடுகளை வாசிக்கவும் LED போன்ற வெளியீடுகளைக் கட்டுப்படுத்தவும் நிரல் எழுதலாம். மற்ற Arduino பலகைகளின் மின்னழுத்தமும் பின் அமைப்பும் மாறலாம்.',
 use:'Reading buttons or analog sensors and controlling small indicators in training projects.',
 principle:'The ATmega328P runs the uploaded program, reads digital or analog inputs and drives digital outputs. Six of the UNO R3’s 14 digital pins can generate PWM. PWM is a timed digital pulse train, not a true analog output.',
 identify:'The photo shows a through-hole UNO R3 with a socketed ATmega328P, USB Type-B, a barrel power jack and rows of labeled headers. Other Arduino and UNO revisions can have a different processor.',
 choose:'Check the exact board’s logic voltage, input/output limits, memory and whether your project needs wireless connectivity.',
 safety:'Use isolated low-voltage training circuits. Do not drive a motor or relay coil directly from a GPIO pin.',
 limits:'The standard UNO R3 has no onboard Wi-Fi or Bluetooth; its flash and working memory are distinct resources.',
 related:['esp32','led','push-button'],ref:['Arduino: UNO R3 hardware documentation','https://docs.arduino.cc/hardware/uno-rev3/'],
 notes:[['Identify parts on an Arduino UNO R3 photo','/electro/pcb/']],
 photo:photo('Arduino_Uno_Rev3_with_Atmega328P.jpg','HonCode','CC0 1.0','Arduino UNO R3 board with socketed ATmega328P, USB Type-B port and pin headers','Cropped, resized, and converted to WebP.')
},
{
 id:'esp32',topic:'ESP32',name:'ESP32 development boards',category:13,sub:'Microcontroller development boards',level:'Intermediate',aliases:['ESP32-S3','ESP32-S3 N16R8','DevKitC-1','ESP32-S3-DevKitC-1-N16R8','Wi-Fi MCU','ஈஎஸ்பி32','மைக்ரோகண்ட்ரோலர்'],
 detail:'A family of programmable microcontrollers; the featured ESP32-S3 board supports Wi-Fi and Bluetooth Low Energy.',
 tamil:'ESP32 என்பது மைக்ரோகண்ட்ரோலர் குடும்பம். படத்தில் உள்ள ESP32-S3 பலகையில் Wi-Fi மற்றும் Bluetooth Low Energy வசதிகள் உள்ளன. S3 பின்கள் 3.3 V லாஜிக்கைப் பயன்படுத்துகின்றன; 5 V சிக்னலை நேரடியாக இணைக்கக் கூடாது.',
 use:'Wireless sensor projects, data logging and low-voltage embedded prototypes.',
 principle:'A development board combines a microcontroller or radio module, power regulation, programming interfaces and pin headers. On the pictured DevKitC-1, the ESP32-S3 runs the program and supports wireless communication; the board provides native USB and a separate USB-to-UART connection.',
 identify:'Espressif’s representative photograph shows an ESP32-S3-DevKitC-1 v1.1 with a WROOM-1 module, two USB connectors and rows of pin headers. The image does not verify the memory suffix. Check the ordering code or the board supplier’s documentation.',
 choose:'Check the exact module, board revision, flash, PSRAM, and available GPIO pins. Consult the applicable pinout rather than copying the pin assignments of another ESP32 board.',
 safety:'Use isolated, low-voltage learning circuits. ESP32-S3 GPIO is not 5 V tolerant.',
 limits:'Pin availability can vary with board revision and memory option. Bluetooth Low Energy on ESP32-S3 does not mean Bluetooth Classic support.',
 related:['arduino-uno','hall-effect-sensor','digital-multimeter'],ref:['Espressif: ESP32-S3-DevKitC-1 v1.1 user guide','https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html'],
 notes:[['Espressif documentation reuse terms','https://github.com/espressif/esp-dev-kits/blob/7f8b1c1334db243f284bcae0b4d46762dfbc4095/README.md#open-source-licensing']],
 supplement:{topic:'ESP32-S3 N16R8',en:'Espressif lists ESP32-S3-DevKitC-1-N16R8 with 16 MB flash, 8 MB PSRAM and a WROOM-1 module with an onboard PCB antenna. The DevKitC-1U-N16R8 ordering variant uses a WROOM-1U external antenna connector and lists the same memory sizes. Flash stores the program and data without power; PSRAM is volatile working memory. These are documented ordering variants, not a memory identification from the representative photograph.',ta:'Espressif பட்டியலின்படி ESP32-S3-DevKitC-1-N16R8 பலகையில் 16 MB ஃபிளாஷ், 8 MB PSRAM மற்றும் பலகை ஆண்டெனா உள்ள WROOM-1 மாட்யூல் உள்ளது. DevKitC-1U-N16R8 வகையில் அதே நினைவக அளவுகளுடன் வெளிப்புற ஆண்டெனா இணைப்பு உள்ளது. மின்சாரம் அணைந்த பிறகும் ஃபிளாஷ் தரவை வைத்திருக்கும்; PSRAM தற்காலிக நினைவகம். படத்தைப் பார்த்து மட்டும் நினைவக வகையை உறுதி செய்ய முடியாது.',ref:['Espressif: N16R8 ordering information','https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#ordering-information']},
 photo:{url:'https://github.com/espressif/esp-dev-kits/blob/7f8b1c1334db243f284bcae0b4d46762dfbc4095/docs/_static/esp32-s3-devkitc-1/esp32-s3-devkitc-1-v1.1-isometric.png',credit:'Espressif Systems',license:['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],alt:'Representative ESP32-S3-DevKitC-1 v1.1 with a WROOM-1 module, two USB connectors and pin headers; memory option not identifiable',edits:'Converted to WebP; catalogue thumbnail resized. Memory suffix not confirmed by this photograph.'}
},
{
 id:'vernier-caliper',topic:'Vernier Caliper',name:'Vernier caliper',category:5,sub:'Mechanical dimensional measurement',level:'Beginner',
 aliases:['caliper','calliper','vernier scale','least count','outside diameter','inside diameter','depth measurement','வெர்னியர் காலிப்பர்','விட்டம் அளவிடுதல்'],
 detail:'Measures external and internal dimensions, step height or depth with a main scale and a sliding vernier.',
 tamil:'வெர்னியர் காலிப்பரில் ஒரு நிலையான முதன்மை அளவுகோலும் நகரும் வெர்னியர் அளவுகோலும் இருக்கும். கருவியின் தாடைகளால் வெளி அல்லது உள் விட்டத்தையும், பொருத்தமான மாதிரியில் ஆழக் கம்பியால் ஆழத்தையும் அளக்கலாம். வெர்னியர் பூஜ்யத்துக்கு இடப்புறம் உள்ள முழு மில்லிமீட்டரை முதலில் படிக்கவும். பிறகு ஒத்துவரும் வெர்னியர் கோட்டின் மதிப்பைச் சேர்க்கவும். எடுத்துக்காட்டாக, 16 mm + 0.15 mm = 16.15 mm.',
 use:'Checking a tube’s outside diameter, a hole’s inside diameter, or the depth of a suitable recess.',
 principle:'First read the main-scale value at or immediately before the vernier zero. Then add the value represented by the vernier graduation that aligns with a main-scale mark. In Mitutoyo’s 0.05 mm graduation example, 16 mm plus 0.15 mm gives 16.15 mm.',
 identify:'The photo shows a mechanical caliper with fixed and sliding jaws and a vernier below the main scale. The two scales distinguish it from a dial or digital caliper. Read the graduation from the actual tool.',
 choose:'Match the jaws or depth rod, measurement range, graduation and specified error to the part and tolerance. Confirm the jaws close cleanly to zero before practice.',
 safety:'Use a clean stationary sample on a bench. Do not use a handheld caliper near moving or energized machinery or force the jaws.',
 limits:'Graduation is not accuracy. Jaw tilt, burrs, excess pressure and reading the scale at an angle can change the result.',
 related:['micrometer','feeler-gauge'],
 ref:['Mitutoyo: Quick Guide to Precision Measuring Instruments, Calipers (D-34)','https://www.mitutoyo.com/webfoo/wp-content/uploads/D_section.pdf#page=34'],
 notes:[['Try the virtual vernier reading exercise','/electro/#tools/simulations/vernier-caliper']],
 photo:photo('Vernier_caliper_2016.jpg','Santeri Viinamäki','CC BY-SA 4.0','Mechanical caliper with opposing jaws, a straight main scale and a sliding vernier scale')
},
{
 id:'micrometer',topic:'Micrometer',name:'Outside micrometer',category:5,sub:'Mechanical dimensional measurement',level:'Intermediate',
 aliases:['outside micrometer','external micrometer','micrometer screw gauge','anvil','spindle','thimble','மைக்ரோமீட்டர்','திருகு அளவி'],
 detail:'Measures an outside dimension between a fixed anvil and a spindle driven by a precision screw.',
 tamil:'வெளிப்புற மைக்ரோமீட்டர், நிலையான அளவுமுகத்துக்கும் திருகால் நகரும் அளவுமுகத்துக்கும் இடையில் பொருளின் வெளி அளவை அளக்கிறது. 0.01 mm கோட்டு இடைவெளியுள்ள பயிற்சி எடுத்துக்காட்டில், நிலையான ஸ்லீவில் 7 mm, சுழலும் திம்பிளில் 0.37 mm எனப் படித்தால் மொத்தம் 7.37 mm. இந்த வாசிப்பு படத்திலுள்ள 50–75 mm கருவிக்கானது அல்ல.',
 use:'Checking a pin’s outside diameter or the thickness of a rigid part when finer graduations are useful.',
 principle:'A precision screw converts thimble rotation into spindle travel. In the linked standard-scale teaching example, the sleeve contributes 7 mm and the thimble contributes 0.37 mm, giving 7.37 mm. That example requires an instrument range that includes 7.37 mm, such as 0–25 mm.',
 identify:'The photo is a VIS 50–75 mm outside micrometer. Look for the C-shaped frame, facing anvil and spindle, and the coaxial sleeve and thimble. The photograph is not the tool used in the 7.37 mm example.',
 choose:'Select the applicable measurement range, graduation and specified maximum error. Use the manufacturer’s setting standard or zero-check procedure and its method for repeatable measuring force.',
 safety:'Practice only on clean, stationary parts on a workbench. Keep fingers clear of the measuring faces and do not clamp or measure rotating parts.',
 limits:'Graduation, accuracy and measurement range are different. Temperature, alignment, measuring force and dirt on the contact faces can matter.',
 related:['vernier-caliper','feeler-gauge'],
 ref:['Mitutoyo: Outside Micrometer manual, 0.01 mm scale reading','https://manual.mitutoyo.co.jp/download/pdf?id=19738&type=web'],
 photo:photo('Outside_micrometer.jpg','Rrudzik','CC BY-SA 4.0','VIS 50–75 mm outside micrometer with a C-shaped frame, measuring faces and thimble')
},
{
 id:'feeler-gauge',topic:'Feeler Gauge',name:'Metric feeler gauge',category:5,sub:'Mechanical dimensional measurement',level:'Beginner',
 aliases:['feeler gage','thickness gauge','clearance gauge','blade gauge','gap gauge','ஃபீலர் கேஜ்','இடைவெளி அளவி'],
 detail:'Uses thin blades of marked thickness to check or bracket an accessible gap.',
 tamil:'ஃபீலர் கேஜில் தடிமன் குறிக்கப்பட்ட மெல்லிய உலோகத் தகடுகள் இருக்கும். 0.25 mm தகடு மெதுவாக நுழைந்து, அதே முறையில் 0.30 mm தகடு நுழையவில்லை என்றால், பெயரளவில் இடைவெளி 0.25 mm முதல் 0.30 mm-க்குக் குறைவாக இருக்கும். இது இடைவெளியின் சரியான மதிப்பு அல்ல; தகட்டின் தடிமன் சகிப்புத்தன்மையும் பொருத்தத்தை உணரும் முறையும் முடிவைப் பாதிக்கும்.',
 use:'Checking a specified gap between accessible surfaces on a stationary setup.',
 principle:'Compare the largest blade that fits gently with the next thicker blade that does not under the same conditions. If 0.25 mm fits and 0.30 mm does not, the nominal bracket is at least 0.25 mm and under 0.30 mm. This does not justify an exact midpoint reading.',
 identify:'The photo shows a fan of pivoting metric steel leaves. Each marked value is the nominal thickness of that leaf, not a reading from a continuous scale.',
 choose:'Check the needed blade thicknesses, thickness tolerance, blade shape and access. The linked Starrett model illustrates a separate metric leaf set; it is not the pictured gauge.',
 safety:'Use only clean, stationary, isolated parts. Keep clear of sharp leaf edges and do not force a blade into a gap. Follow the equipment procedure rather than changing a clearance from this lesson.',
 limits:'Fit depends on access, surface condition, blade tolerance and applied force. Dirt or a bent blade can invalidate the check.',
 related:['vernier-caliper','micrometer'],
 ref:['Starrett: 173MA metric thickness gauge (separate instrument example)','https://www.starrett.com/products/precision-measuring-tools/precision-hand-tools/fixed-gage-standards/thickness-or-feeler-gages/173MA'],
 photo:photo('Metric_feeler_gauge.jpg','Mauro Cateb','CC BY-SA 4.0','Metric feeler gauge with fanned metal leaves bearing thickness markings')
},
{
 id:'wire-stripper',topic:'Wire Stripper',name:'Wire stripper',category:6,sub:'Wire preparation and termination',level:'Beginner',
 aliases:['stripping pliers','insulation stripper','gauge slots','wire stripping','வயர் ஸ்ட்ரிப்பர்','கம்பி உறை நீக்கி'],
 detail:'Removes insulation from the end of an individual conductor without cutting the metal underneath.',
 tamil:'வயர் ஸ்ட்ரிப்பர் மின்கம்பியின் முனையிலுள்ள காப்பு உறையை மட்டும் நீக்கப் பயன்படுகிறது. கம்பியின் அளவுக்கும் அது ஒற்றைத் திடக் கம்பியா அல்லது பல இழைகள் கொண்ட கம்பியா என்பதற்கும் பொருந்தும் கருவியைத் தேர்ந்தெடுக்க வேண்டும். உலோகத்தில் கீறலோ அறுந்த இழைகளோ இருந்தால் அந்த முனையை இணைப்புக்குப் பயன்படுத்த வேண்டாம்.',
 use:'Preparing a loose training conductor for an appropriate terminal or connector.',
 principle:'Stripping jaws score the insulation while leaving clearance for the metal conductor, so the cut sleeve can separate from the end. An adjustable model uses a stop to limit jaw closure; a fixed-notch model instead provides openings for specific sizes. A separate cutting edge, if included, severs the wire.',
 identify:'The photograph shows an open adjustable manual stripper with a stop screw and facing stripping jaws. The linked Klein model is a separate fixed-notch example; its slots and marked size ranges are not features of the pictured tool.',
 choose:'Check conductor size and whether the manufacturer lists solid, stranded or both; their compatible size ranges can differ. Use the terminal manufacturer’s specified strip length, not a universal length.',
 safety:'Use only loose, unpowered training wire on a bench. Keep fingers clear of blades; a plastic grip does not establish electrical insulation.',
 limits:'An opening that is too small can nick metal or cut strands; an oversized opening can leave insulation attached. Fine strands and some insulation materials can require a dedicated stripper.',
 related:['cable-cutter','crimping-tool'],
 ref:['Klein Tools: 11055 solid and stranded wire stripper/cutter data sheet (separate example)','https://data.kleintools.com/sites/all/product_assets/documents/brochures/klein/kleintools_datasheet_11055.pdf'],
 photo:photo('Wire_stripper.jpg','Raul654','CC BY-SA 3.0','Open manual wire stripper with red grips, opposing stripping jaws and an adjustment screw')
},
{
 id:'cable-cutter',topic:'Cable Cutter',name:'Cable cutter',category:6,sub:'Wire preparation and termination',level:'Beginner',
 aliases:['cable shears','cable-cutting pliers','cable scissors','conductor cutter','கேபிள் கட்டர்','கேபிள் வெட்டி'],
 detail:'Shears through the full cable cross-section instead of just removing insulation.',
 tamil:'கேபிள் கட்டர் உறையையும் உள்ளே உள்ள கடத்திகளையும் சேர்த்துக் கேபிளை முழுவதுமாக வெட்டுகிறது. கேபிளின் பொருள், வெளி விட்டம் மற்றும் அமைப்பு ஆகியவை கருவியின் அனுமதிக்கப்பட்ட வரம்புக்குள் இருக்க வேண்டும். செம்பு அல்லது அலுமினியத்துக்கு ஏற்ற கட்டர் எல்லாம் எஃகு கம்பிக்குப் பொருந்தாது.',
 use:'Cutting an unpowered sample cable to length before preparing the end.',
 principle:'Curved shearing jaws close around the cable and concentrate force at the cutting edges. Unlike a stripper, a cutter severs both the covering and conductors.',
 identify:'The photograph shows hand-operated cable-cutting pliers with curved cutting jaws and covered grips. The separate KNIPEX datasheet illustrates material and size restrictions; do not transfer those ratings to the pictured tool.',
 choose:'Match the manufacturer’s material and capacity limits to the cable’s construction and outside diameter. Do not infer a steel, hard-drawn copper or armoured-cable rating from a soft copper or aluminium rating.',
 safety:'This profile is for loose, unpowered cable samples only. Keep hands clear of jaws and control loose cut ends. Never use a tool’s grip colour to infer an electrical safety rating.',
 limits:'An incompatible cable can damage the cutting edge or leave a crushed or burred end. A cutter does not set strip length or form a terminal crimp.',
 related:['wire-stripper','crimping-tool'],
 ref:['KNIPEX: Cable Shears 95 11 165, materials and cutting capacity (separate example)','https://www.knipex.com/products/cable-and-wire-rope-shears/cable-shears/cable-shears/9511165'],
 photo:photo('Z50106160.JPG','Dmitry G','CC BY-SA 3.0','Manual cable cutter with curved shearing jaws and covered handles')
},
{
 id:'crimping-tool',topic:'Crimping Tool',name:'Hand crimping tool',category:6,sub:'Wire preparation and termination',level:'Intermediate',
 aliases:['terminal crimper','crimp pliers','hand crimper','crimp die','wire terminal','கிரிம்பிங் கருவி','கிரிம்பிங் பிளையர்'],
 detail:'Forms a compatible terminal barrel around the prepared conductor with a shaped die.',
 tamil:'கிரிம்பிங் கருவியின் வடிவ அச்சு, டெர்மினலின் உலோகப் பகுதியைக் கம்பியைச் சுற்றிப் பொருந்துமாறு அழுத்தி வடிவமைக்கிறது. டெர்மினல், கம்பி மற்றும் அச்சு மூன்றும் ஒன்றுக்கொன்று பொருந்த வேண்டும். வெளிப்புறத் தோற்றம் மட்டும் நல்ல இணைப்பை உறுதிப்படுத்தாது; உற்பத்தியாளர் குறிப்பிட்ட பரிசோதனை முறையே முக்கியம்.',
 use:'Making a terminal connection on a loose, unpowered training wire using a compatible, documented tool and terminal.',
 principle:'A die plastically deforms the metal barrel to grip the conductor. The intended shape comes from the exact terminal and die geometry, not from squeezing harder with ordinary pliers. Some terminals have separate conductor and insulation-support crimps.',
 identify:'The close-up photograph shows a red-insulated terminal held in the shaped die of a hand crimping tool. The red sleeve is an identification clue in this photo, not a universal wire-size or terminal standard. Confirm the exact terminal and die specification.',
 choose:'Match the terminal part number, conductor size and construction, strip length, approved tool and die, and the specified inspection method. A ferrule, an open-barrel contact and an insulated terminal may require different dies.',
 safety:'Use only disconnected training specimens. Keep fingers clear of the closing die and do not use these identification notes to approve an installed connection.',
 limits:'Appearance alone does not establish retention or electrical performance. Apply the exact manufacturer inspection criteria and specified checks, such as crimp height or pull force where required.',
 related:['wire-stripper','cable-cutter','terminal-block','round-lug','bootlace-ferrule'],
 ref:['TE Connectivity: Crimp Quality Guidelines','https://www.te.com/content/dam/te-com/documents/application-tooling/global/65784_Crimp%20Quality%20Poster_ENGLISH_26x13%20version.pdf'],
 notes:[['TE Connectivity: hand crimping tool 2385410-1 (separate open-barrel tool example)','https://www.te.com/en/product-2385410-1.html']],
 photo:photo('Crimping_tool_04.jpg','Hundehalter','CC BY-SA 3.0','Close-up of a hand crimping tool holding a red-insulated wire terminal in its shaped die')
},
{
 id:'plc',topic:'PLC',name:'Programmable logic controller (PLC)',category:7,sub:'Machine control and drives',level:'Beginner',
 aliases:['programmable logic controller','SIMATIC S7-1200','PLC scan cycle','process image','பி.எல்.சி.','நிரல்படுத்தக்கூடிய கட்டுப்படுத்தி'],
 detail:'Reads machine signals and evaluates a stored program to decide how outputs should respond.',
 tamil:'பி.எல்.சி. என்பது நிரல்படுத்தக்கூடிய தொழிற்சாலைக் கட்டுப்படுத்தி. உணரிகள் மற்றும் பொத்தான்களிலிருந்து உள்ளீடுகளைப் படித்து, சேமித்த நிரலில் உள்ள நிபந்தனைகளைச் சரிபார்த்து வெளியீட்டு மதிப்புகளை மாற்றுகிறது. ஒரே நிரலை மீண்டும் மீண்டும் இயக்கும் முறைக்கு ஸ்கேன் சுழற்சி என்று பெயர். திரையில் நிலையை காட்டுவது பொதுவாக HMI-யின் வேலை.',
 use:'Sequencing a simulated machine or counting items detected by a sensor in a software trainer.',
 principle:'A typical cyclic task samples configured inputs, runs the user logic and calculates output values. Many PLCs use an input and output memory snapshot called a process image. Physical I/O refresh order and event handling depend on the CPU, task and configuration.',
 identify:'The representative Siemens SIMATIC S7-1200 photograph shows the controller with expansion modules alongside it. To establish I/O type, count, supply and firmware compatibility, check the individual module labels and documentation.',
 choose:'Check the required input and output signal types, timing, communication protocol and available expansion. A standard PLC and a safety-rated controller are not interchangeable.',
 safety:'Use a software simulation for practice. Do not connect to or change configuration on installed machinery or substitute ordinary control logic for a validated safety function.',
 limits:'A cyclic task can miss pulses shorter than its effective sampling interval; input filtering and task timing matter. Dedicated hardware or event features are model-dependent.',
 related:['hmi','vfd','inductive-proximity-sensor'],
 notes:[['Try the virtual 4–20 mA receiver exercise','/electro/#tools/simulations/current-loop']],
 ref:['Siemens SIMATIC S7-1200: processing the scan cycle in RUN mode','https://docs.tia.siemens.cloud/r/simatic_s7_1200_manual_collection_enus_20/plc-concepts/execution-of-the-user-program/processing-the-scan-cycle-in-run-mode'],
 photo:photo('Simatic_S7-1200.JPG','UlrichAAB','CC BY-SA 3.0','Siemens SIMATIC S7-1200 programmable logic controller shown beside expansion modules')
},
{
 id:'hmi',topic:'HMI',name:'Human–machine interface (HMI)',category:7,sub:'Machine control and drives',level:'Beginner',
 aliases:['human machine interface','operator panel','operator interface','SIMATIC OP77B','alarm display','HMI tags','எச்.எம்.ஐ.','இயக்குநர் திரை'],
 detail:'Displays machine data and lets the operator send configured requests to a controller.',
 tamil:'HMI என்பது இயக்குநருக்கும் இயந்திரத்துக்கும் இடையிலான திரை அல்லது பொத்தான் முகப்பு. இயந்திரத்தின் நிலை, அளவீடு, எச்சரிக்கை போன்றவற்றைக் காட்டும். இயக்குநர் கொடுக்கும் கோரிக்கையை HMI அனுப்பலாம்; அதை ஏற்றுச் செயல்படுத்தலாமா என்பதை கட்டுப்படுத்தியின் நிரல் தீர்மானிக்கும். எச்சரிக்கையைப் பார்த்ததாகப் பதிவு செய்வது மட்டும் கோளாறைச் சரிசெய்யாது.',
 use:'Viewing a simulated machine’s status or alarm history, and entering permitted values on a training interface.',
 principle:'A configured operator screen displays values from named variables called tags. External tags can exchange data with a PLC. A button may send a command request, while a separate feedback tag reports the actual machine state. A display, request and confirmed state are different.',
 identify:'The pictured Siemens SIMATIC OP77B is a keypad-operated panel with a display and physical function keys. Not all HMIs are touchscreens. Key assignments and the information shown depend on the project.',
 choose:'Check supported controller protocols, display and controls, engineering-software version, environment, permissions, and how communication failures will be shown to the operator.',
 safety:'Practice on a mock HMI or software trainer. Do not send commands to installed machinery or rely on a standard HMI screen, alarm acknowledgement or stop button as a safety function.',
 limits:'A displayed value can be stale if communication is lost. Clear separation of requests, alarms and feedback helps prevent misinterpretation.',
 related:['plc','vfd'],
 ref:['Siemens: OP 73, OP 77A and OP 77B operating instructions, section 5.2','https://cache.industry.siemens.com/dl/files/916/21084916/att_32248/v1/ba_op7xx_en_en-US.pdf#page=66'],
 notes:[['Siemens WinCC: external tags and PLC data exchange','https://docs.tia.siemens.cloud/r/en-us/v20/communicating-with-plcs-basic-panels-panels-comfort-panels-rt-advanced-rt-professional/data-exchange-basic-panels-panels-comfort-panels-rt-advanced-rt-professional/data-exchange-using-tags-basic-panels-panels-comfort-panels-rt-advanced-rt-professional/external-tags-basic-panels-panels-comfort-panels-rt-advanced']],
 photo:photo('Siemens_Operator_Panel_OP77B,_voorkant.JPG','Alf van Beem','CC0 1.0','Front of a Siemens SIMATIC OP77B operator panel with a display, function keys and a numeric keypad')
},
{
 id:'vfd',topic:'VFD',name:'Variable-frequency drive (VFD)',category:7,sub:'Machine control and drives',level:'Intermediate',
 aliases:['variable frequency drive','AC drive','VVVF','VVVF Drive','variable voltage variable frequency','வி.எஃப்.டி.','மாறும் அதிர்வெண் இயக்கி','மோட்டார் வேகக் கட்டுப்பாடு'],
 detail:'Changes the output frequency and effective voltage to control a compatible AC motor.',
 tamil:'வி.எஃப்.டி. என்பது ஏ.சி. மோட்டாரின் வேகத்தைக் கட்டுப்படுத்தும் இயக்கி. வேகம் மாறும் இயக்கிகள் என்ற பரந்த வகையில், டி.சி. மோட்டாருக்கான இயக்கியும் அடங்கும்; அது வி.எஃப்.டி. அல்ல. ஒரு பொதுவான வி.எஃப்.டி. வகையில், உள்ளீட்டு ஏ.சி. முதலில் டி.சி. ஆக மாற்றப்படுகிறது. அதிலிருந்து இன்வெர்டர் தேவையான அதிர்வெண்ணும் பயனுள்ள மின்னழுத்தமும் கொண்ட வெளியீட்டை உருவாக்குகிறது. திரையில் காட்டும் அதிர்வெண் மட்டும் மோட்டாரின் உண்மையான தண்டு வேகத்தையோ பாதுகாப்பான மின்துண்டிப்பையோ உறுதிப்படுத்தாது.',
 use:'Adjusting the speed of a compatible AC motor to suit the demand of a pump, fan or conveyor.',
 principle:'Variable-speed drive is the broader term: a DC motor drive can adjust speed without varying an AC output frequency. In a common voltage-source VFD, the rectifier feeds a DC link and a switched inverter produces a waveform whose fundamental frequency and effective voltage can be adjusted. Frequency sets the rotating-field speed for a given pole count. An induction motor’s shaft speed also depends on slip and load.',
 identify:'The representative photo shows a compact AC drive with a numeric display, keypad and ventilation slots. The visible terminals are identification context only; neither the photograph nor the separate ABB reference establishes this unit’s wiring or ratings.',
 choose:'Check the supply and motor compatibility, output current and overload duty, enclosure, cooling requirements and specified control features. A frequency setting is not a motor nameplate rating.',
 safety:'This is an identification profile, not wiring or commissioning guidance. A drive’s DC link can retain hazardous energy after switch-off, and a stopped display or motor does not prove isolation. Use only software examples for learning.',
 limits:'Cooling and available torque depend on the motor, drive and speed. Energy savings depend on the load and operating pattern, and are not guaranteed.',
 related:['plc','hmi','bridge-rectifier'],
 ref:['ABB: variable-speed drive conversion stages and motor speed control','https://www.abb.com/global/en/areas/motion/drives/expertise-technology/what-is-a-variable-speed-drive'],
 notes:[['Danfoss: what is a variable frequency drive?','https://www.danfoss.com/en/about-danfoss/our-businesses/drives/what-is-a-variable-frequency-drive/'],['ABB: DCS880-S industrial DC drives (different drive type)','https://new.abb.com/drives/dc-drives/dcs880-s']],
 photo:photo('Small_variable-frequency_drive.jpg','C J Cowie','CC BY-SA 3.0','Compact variable-frequency drive with a numeric display, keypad and ventilation slots')
},
{
 id:'round-lug',topic:'Round Lug',name:'Round lug (ring terminal)',category:10,sub:'Wire termination',level:'Beginner',
 aliases:['ring terminal','ring lug','ring cable lug','வளைய லக்','வளைய முனையம்'],
 detail:'Terminates a wire at a stud using a closed ring.',
 tamil:'வளைய முனையுள்ள கேபிள் லக், கம்பியை ஒரு போல்ட் முனையுடன் இணைக்கிறது. கம்பியின் பொருள், இழைகளின் வகை மற்றும் குறுக்குவெட்டுப் பரப்பளவு ஒரு பக்கம்; போல்ட் அளவு இன்னொரு பக்கம். ஒரே 25 mm² கடத்திக்கான இரண்டு லக்குகளில் M6, M8 என்று வேறு போல்ட் அளவுகள் இருக்கலாம்.',
 use:'Makes a detachable bolted electrical connection at the end of a compatible wire.',
 principle:'The crimp barrel grips the conductor and makes electrical contact. The ring tongue provides a separate interface for a stud or bolt.',
 identify:'The representative photo shows blue-insulated ring terminals. It does not show the referenced Klauke tubular lug or establish a wire size from colour.',
 choose:'Match conductor material, construction and cross-section, the stud designation and the maker-specified tool/die. For example, Klauke 4R6 and 4R8 both list 25 mm² copper but use M6 and M8 studs respectively.',
 safety:'Identify or compare only isolated sample parts. The example does not specify any installed equipment or approve a connection.',
 limits:'A hole that fits the stud does not confirm conductor compatibility or electrical rating.',
 related:['crimping-tool','bootlace-ferrule','terminal-block'],
 ref:['Klauke: tubular copper cable lugs (4R6 and 4R8 examples)','https://www.klauke.com/gb/en/tubular-cable-lugs-cu-standard-type-4957'],
 photo:photo('Ring_wire_end_connector.jpg','Mataresephotos','CC BY 3.0','Blue-insulated wire terminals with metal ring ends and crimp barrels')
},
{
 id:'bootlace-ferrule',topic:'Bootlace Ferrule',name:'Bootlace ferrule',category:10,sub:'Wire termination',level:'Beginner',
 aliases:['wire ferrule','cord end terminal','wire-end sleeve','end sleeve','பூட்லேஸ் ஃபெரூல்','கம்பி முனைக் குழாய்'],
 detail:'Holds the strands at the end of a flexible conductor in a crimped metal sleeve.',
 tamil:'பல இழைக் கம்பியின் முனையில் கிரிம்ப் செய்யப்படும் சிறிய உலோகக் குழாய் ஃபெரூல். கம்பியின் அளவு மட்டும் போதாது. உலோகத் தொடர்புப் பகுதியின் நீளம், பிளாஸ்டிக் காலரின் வடிவம், இணைக்கும் டெர்மினல் ஏற்கும் அளவு ஆகியவையும் பொருந்த வேண்டும்.',
 use:'Prepares stranded wire for a receiving terminal that explicitly accepts the ferrule.',
 principle:'The crimp sleeve holds the strands together. An optional plastic collar guides entry; it does not make an electrical connection.',
 identify:'The representative photo shows a crimped metal sleeve, plastic collar and visible wire end. It is not a workmanship acceptance example or the referenced Phoenix Contact part.',
 choose:'Compare conductor cross-section, applicable strand class, terminal acceptance, contact and preparation lengths, and tool profile. The Phoenix Contact 3200043 lists up to 1.5 mm² flexible wire, an 8 mm contact range, a 14 mm sleeve length and an 11 mm strip length; these are different measurements for that model.',
 safety:'Use de-energized samples for identification. Refer to the exact ferrule and terminal documentation for an installed connection.',
 limits:'Ferrules are not accepted by every terminal. The overall sleeve or collar may not fit the receiving clamp, even if the bare wire fits.',
 related:['terminal-block','crimping-tool','round-lug'],
 ref:['Phoenix Contact: AI 1,5-8 BK / 3200043 datasheet','https://www.phoenixcontact.com/en-us/products/ferrule-ai-15-8-bk-3200043?type=pdf'],
 notes:[['WAGO: ferrule fit and receiving connector guidance','https://www.wago.com/global/industries/building-technology/electrical-installers/helpful-tips/ferrules']],
 photo:photo('Wire_ferrule_crimped.jpg','Simon A. Eugster (LivingShadow)','CC BY-SA 3.0','Metal bootlace ferrule crimped onto a brown stranded wire with a grey collar')
},
{
 id:'cable-gland',topic:'Cable Gland',name:'Cable gland',category:10,sub:'Enclosure cable entry',level:'Beginner',
 aliases:['cord grip','strain relief','enclosure cable entry','cable entry gland','கேபிள் கிளாண்ட்','கேபிள் பிடிப்பான்'],
 detail:'Grips a cable jacket where it passes through an enclosure wall.',
 tamil:'கேபிள் பெட்டிக்குள் நுழையும் இடத்தில் அதன் வெளிப்புற உறையைப் பிடித்து நிலையாக வைத்திருப்பது கேபிள் கிளாண்ட். கேபிளின் வெளிப்புற விட்டத்தைப் பிடிப்பு வரம்புடன் ஒப்பிடுங்கள். பெட்டியில் பொருந்தும் திருகு அளவும் சீல் தேவையும் தனியாகச் சரிபார்க்கப்பட வேண்டும்.',
 use:'Supports strain relief at an enclosure entry; some models also provide a specified seal when correctly fitted.',
 principle:'A compression mechanism presses an insert around the outside jacket. The enclosure-side thread is a different interface from the cable-side grip.',
 identify:'The representative photo shows a disassembled plastic gland with a locknut, body, seal and cap; it does not identify a LAPP product or establish an ingress rating.',
 choose:'Compare the jacket outside diameter, entry thread, mounting and sealing conditions. As a diameter-only exercise, LAPP 53111410 (4–10 mm) and 53111510 (3.5–7 mm) both use M16 × 1.5 threads. An 8 mm jacket falls within the first range only.',
 safety:'Compare loose samples or catalogue specifications. Do not infer enclosure suitability, a seal or electrical bonding from this example.',
 limits:'Conductor cross-section is not jacket diameter. Neither a matching thread nor a fitting jacket alone confirms suitability for an enclosure.',
 related:['cable-cutter','terminal-block','round-lug'],
 ref:['LAPP: SKINTOP ST-M 53111410 (M16 × 1.5, 4–10 mm)','https://www.lapp.com/en/fr/skintop-st-m/skintop-str-m/p/53111410'],
 notes:[['LAPP: SKINTOP STR-M 53111510 (M16 × 1.5, 3.5–7 mm)','https://www.lapp.com/en_GB/gb/GBP/skintop-st-m/skintop-str-m/p/53111510']],
 photo:photo('Cable_glands06.jpg','Leotard','CC0 1.0','Disassembled plastic cable gland showing a locknut, threaded body, seal and compression cap')
},
{
  id: "thermal-overload-relay",
  topic: "Thermal Overload Relay",
  name: "Thermal overload relay",
  category: 3,
  sub: "Motor overload protection",
  level: "Intermediate",
  aliases: ["motor overload relay","thermal motor protection","bimetal overload relay","overload relay","வெப்ப ஓவர்லோடு ரிலே","மோட்டார் மிகைச்சுமை ரிலே"],
  detail: "Detects sustained motor overcurrent and changes an auxiliary contact state so the starter can stop the motor.",
  tamil: "மோட்டாரில் அதிக மின்னோட்டம் தொடர்ந்து பாயும்போது, வெப்ப ஓவர்லோடு ரிலே செயல்பட்டு அதன் துணைத் தொடர்பின் நிலையை மாற்றும். அந்தச் சிக்னலைப் பயன்படுத்தி மோட்டார் ஸ்டார்டர் மோட்டாரை நிறுத்தும். குறுக்குச் சுற்றைப் பாதுகாப்பதற்கான சாதனத்தின் பணி வேறு.",
  use: "In one common motor starter, the contactor switches motor power, the overload relay detects sustained overload, and a coordinated fuse or breaker clears a short circuit. Some designs combine roles.",
  principle: "Sustained current heats the relay’s bimetal elements. As they bend far enough, the trip mechanism changes the auxiliary contact state. The time to trip depends on the current and how warm the relay already is.",
  identify: "The photo shows a MAXGE SGR2-D1321 thermal overload relay. Schneider’s TeSys LRD22 is a separate datasheet example with a 16–24 A adjustment range and class 10A. Read the exact model markings and terminal diagram.",
  choose: "Read the manufacturer’s adjustment range, trip class, mounting and starter compatibility, and coordination documentation for the exact model. The model’s adjustment range is one selection input.",
  safety: "Use the photo or an unpowered training sample for identification. Real selection and settings depend on the motor nameplate, the relay’s position in the circuit and the approved design.",
  limits: "A thermal overload relay handles sustained overload. The coordinated short-circuit protective device has a separate job.",
  related: ["contactor","vfd","fuse"],
  ref: ["Schneider Electric TeSys LRD22 (different device from the photo)","https://www.se.com/in/en/product/LRD22/thermal-overload-relay-tesys-lrd-16-24-a-class-10a/"],
  photo: photo('MAXGE_SGR2-D1321.JPG', 'Dmitry G', 'CC BY-SA 3.0',
    'MAXGE SGR2-D1321 thermal overload relay')
},
{
 id:'buck-converter',topic:'Buck Converter',name:'Buck converter (DC step-down)',category:11,sub:'DC power conversion',level:'Intermediate',
 aliases:['step-down DC DC converter','XL4015','switching regulator','பக் கன்வெர்டர்','மின்னழுத்தக் குறைப்பி'],
 detail:'Converts a higher DC input voltage to a lower DC output voltage by switching energy through an inductor.',
 tamil:'பக் கன்வெர்டர், அதிக DC மின்னழுத்தத்தை குறைந்த DC மின்னழுத்தமாக மாற்றுகிறது. ஸ்விட்ச் ON நிலையில் இருக்கும் நேரத்தின் விகிதம் (duty cycle) மாறும்போது வெளியீட்டு மின்னழுத்தம் மாறுகிறது. தொடர்ச்சியான மின்னோட்ட நிலையில், ஸ்விட்ச் OFF ஆன பிறகும் இன்டக்டர் மின்னோட்டம் உடனே பூஜ்யம் ஆகாது.',
 use:'Teaching how a DC switching regulator can supply a lower-voltage load more efficiently than a resistive drop in suitable applications.',
 principle:'During ON, the inductor current rises; during OFF, it can continue through a freewheel path. The output capacitor helps smooth the output. Ideal steady-state continuous conduction gives average Vout ≈ duty × Vin. A regulating design uses feedback to adjust duty when operating conditions change.',
 identify:'The real photo shows two XL4015-based CC/CV modules with toroidal inductors, electrolytic capacitors and trim potentiometers. The XLSEMI datasheet specifies a nominal fixed 180 kHz for the IC in normal operation. This is not the virtual lab’s 100 kHz, or a tested module rating.',
 choose:'Compare the input range, output load and transient requirements, ripple, thermal limits and device documentation. The IC headline rating is not proof of safe continuous current for a pictured board.',
 safety:'Use the virtual exercise for this lesson. It is not a wiring, adjustment or test procedure for a real board or power source.',
 limits:'Real output voltage and ripple depend on component losses, control and load. Light loads may leave continuous conduction; these simplified values do not predict a particular module.',
 related:['inductor','capacitor','voltage-regulator'],
 ref:['XLSEMI XL4015 datasheet (Rev 2.0, PDF)','https://www.xlsemi.com/datasheet/XL4015-EN.pdf'],
 notes:[['Try the ideal buck converter exercise','/electro/#tools/simulations/buck-converter'],['TI: Understanding buck power stages (PDF)','https://www.ti.com/lit/an/slva057/slva057.pdf']],
 photo:photo('XL4015-based_CC-CV_buck_converter_modules_01.jpg','Retired electrician','CC0 1.0','Two XL4015-based buck converter boards showing toroidal inductors, electrolytic capacitors and trim potentiometers')
},
{
 id:'selector-switch',topic:'Selector Switch',name:'Panel selector switch',category:1,sub:'Switching and control',level:'Beginner',
 aliases:['mode selector','HAND OFF AUTO','maintained selector','XB5AD33','நிலைத் தேர்வு சுவிட்ச்','தேர்வு சுவிட்ச்'],
 detail:'Selects a control mode by changing the states of one or more contacts.',
 tamil:'கட்டுப்பாட்டுப் பலகையில் உள்ள தேர்வு சுவிட்சின் கைப்பிடியைத் திருப்பும்போது, அதன் மின் தொடர்புகளின் நிலை மாறும். நிலைத்திருக்கும் வகை தேர்ந்தெடுத்த நிலையிலேயே இருக்கும். ஸ்பிரிங் பொருத்தப்பட்ட வகையில், குறிப்பிட்ட நிலையிலிருந்து கையை விட்டதும் கைப்பிடி மீளும். கைப்பிடியின் நிலைகளை மட்டும் பார்த்து எந்தத் தொடர்பு மூடப்படும் என்று தீர்மானிக்க முடியாது.',
 use:'Selecting a panel mode, for example HAND / OFF / AUTO. These are example panel labels, not a universal contact sequence.',
 principle:'The knob moves a mechanism that operates one or more contacts. Detents define selectable positions. A maintained operator stays in the chosen position; a spring-return operator returns from specified positions when released.',
 identify:'The representative photo shows a rotary handle above a stack of switching sections on an unmounted device. It is not the Schneider model in the reference. Count and identify contacts from the exact device diagram, not the handle positions or the number of visible sections alone.',
 choose:'Check mounting size, positions, return action, the position-to-contact diagram and the exact electrical ratings. In the separate Schneider Harmony XB5AD33 example, the operator is 22 mm, stays in each of its three positions and is supplied with two normally open (NO) contacts.',
 safety:'Use only a disconnected training sample for visual identification. Selecting OFF does not prove electrical isolation. A mode selector is not an emergency stop or a safety isolator.',
 limits:'Three handle positions do not imply three poles or three throws. Two NO contacts and three positions alone do not tell you which contacts close in each position.',
 related:['toggle-switch','push-button','contactor'],
 labExercise:{
  title:'Can three positions tell you which contacts close?',
  en:'Two catalogue entries both say “three positions,” but one is maintained and the other returns from an end position. What else must you check before predicting the contact state at each position? Read the position-to-contact diagram for each assembled device.',
  ta:'இரண்டு தேர்வு சுவிட்சுகளுக்கும் மூன்று நிலைகள் உள்ளன. ஒன்று தேர்ந்தெடுத்த நிலையிலேயே நிற்கும்; மற்றொன்று ஓர் இறுதி நிலையிலிருந்து தானாக மீளும். ஒவ்வொரு நிலையிலும் எந்தத் தொடர்பு மூடும் என்பதை அறிய, அந்தந்த மாடலின் தொடர்பு வரைபடத்தைப் பாருங்கள்.',
  extension:'Paper exercise only. Compare manufacturer diagrams, not an energized panel.',
  links:[['Schneider Electric: Harmony XB5 selector-switch contact arrangements','https://productinfo.se.com/nadigest/5c51d645347bdf0001f1f280/Master/17719_MAIN%20%28bookmap%29_0000052086.xml/%24/_17719042_51082']]
 },
 ref:['Schneider Electric: Harmony XB5AD33 (separate model example)','https://www.se.com/in/en/product/XB5AD33/selector-switch-plastic-black-%C3%B822-3-positions-stay-put-2-no/'],
 photo:photo('Selector_switch_3_pole_3_throw.jpg','Mithilrkadam','CC BY-SA 4.0','Black selector handle above a stack of blue switching sections on a workbench')
}
];
