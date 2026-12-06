import {divider,rcStep,bridgeAt,bridgeSmoothing,halfWaveAt,quantizeAdc,hBridgeState,schmittDemo,hallDetection,hallExercise,switchDebounce,logicAt,vernierReading,pwmLedCurrent,currentLoop,idealBuck,buckDutyPresets} from './circuit-models.mjs?v=buck-1';

const fmt=new Intl.NumberFormat('en',{maximumFractionDigits:4});
const format=(n,unit='')=>(n!==0&&Math.abs(n)<1e-4?n.toExponential(2):fmt.format(n))+(unit?' '+unit:'');
const hallState=detected=>detected?'Detected':'Not detected';
const voltageFormat=new Intl.NumberFormat('en',{maximumFractionDigits:7});
const adcVolts=v=>voltageFormat.format(v)+' V';
const bridgeVoltage=v=>v===null?'Not driven':(v>0?'+':'')+format(v,'V');
const bridgeLogicChoices=[[0,'0 (LOW)'],[1,'1 (HIGH)']];
const configs={
 'loaded-divider':{
  fields:[['vin','Input voltage (V)',3,0,24],['rTop','Upper resistor (kΩ)',10,.01,1000],['rBottom','Lower resistor (kΩ)',10,.01,1000],['load','Load resistor (kΩ; leave blank for no load)','',.01,1000]],
  objective:'Compare the same divider with and without a load.',
  tamil:'சுமை எதிர்ப்பை இணைத்தால், கீழ் எதிர்ப்புடன் அது இணையாகும். அதனால் வெளியீட்டு மின்னழுத்தம் எவ்வளவு குறைகிறது என்று பாருங்கள்.',
  parts:'Ideal DC source, two resistors and an optional load resistor.',
  formula:'Rlower = Rbottom ∥ Rload; Vout = Vin × Rlower / (Rtop + Rlower). Without a load Rlower = Rbottom.',
  steps:'Start with 3 V and two 10 kΩ resistors. Record the output, add a 10 kΩ load, then compare. Clear the load field to disconnect it.',
  expected:'1.50 V unloaded; 1.00 V with a 10 kΩ load.',
  question:'Why does the output fall when you attach the load?',
  answer:'The load sits in parallel with the lower resistor, reducing the effective lower resistance from 10 kΩ to 5 kΩ.',
  links:[['Resistor profile','/components/resistor/'],['Voltage divider calculator','#tools/calculators/c7']],
  values:v=>{const r=divider({vin:v.vin,rTop:v.rTop*1000,rBottom:v.rBottom*1000,load:v.load===null?null:v.load*1000});return [['Output',format(r.voltage,'V')],['Unloaded output',format(r.unloaded,'V')],['Effective lower resistance',format(r.effective/1000,'kΩ')],['Source current',format(r.current*1000,'mA')],['Load current',format(r.loadCurrent*1000,'mA')]];}
 },
 'rc-step':{
  fields:[['vin','Source / initial voltage (V)',5,0,24],['resistance','Series resistor (kΩ)',10,.01,1000],['capacitance','Capacitance (µF)',100,.1,10000],['time','Readout time (× τ)',1,0,5]],
  modes:['charge','discharge'],
  objective:'Measure capacitor voltage and signed current after one time constant.',
  tamil:'ஒரு நேர மாறிலிக்குப் பிறகு, சார்ஜ் ஆகும் மின்தேக்கி இறுதி மின்னழுத்தத்தின் சுமார் 63.2% அடையும். டிஸ்சார்ஜ் ஆகும்போது சுமார் 36.8% மீதமிருக்கும்.',
  parts:'Ideal step source, series resistor, capacitor and a virtual voltage probe.',
  formula:'τ = RC. Charging starts at 0 V: Vc = Vin(1 − e⁻ᵗ⁄τ). Discharge starts at Vin with the source disconnected: Vc = Vin e⁻ᵗ⁄τ.',
  steps:'Run at 5 V, 10 kΩ, 100 µF and 1 × τ. Switch from Charge to Discharge and compare. The current sign uses the charging direction as positive.',
  expected:'τ = 1 s; 3.1606 V charging and 1.8394 V discharging at t = τ.',
  question:'What happens to τ if only the capacitance is doubled?',
  answer:'The time constant doubles. The percentages at t = τ stay the same, but they are reached later.',
  links:[['Capacitor profile','/components/capacitor/'],['Capacitor charging calculator','#tools/calculators/c11']],
  values:v=>{
   const p={vin:v.vin,resistance:v.resistance*1000,capacitance:v.capacitance/1e6,mode:v.mode},tau=p.resistance*p.capacitance;
   const r=rcStep({...p,time:v.time*tau});
   return [['Time constant',format(tau,'s')],['Readout time',format(v.time*tau,'s')],['Capacitor voltage',format(r.voltage,'V')],['Signed current',format(r.current*1000,'mA')]];
  },
  trace:v=>{
   const p={vin:v.vin,resistance:v.resistance*1000,capacitance:v.capacitance/1e6,mode:v.mode},tau=p.resistance*p.capacitance;
   return {duration:5*tau,marker:v.time/5,min:0,max:v.vin||1,series:[['Capacitor voltage',t=>rcStep({...p,time:t}).voltage]]};
  }
 },
 'schmitt-hysteresis':{
  fields:[['width','Hysteresis width (V)',.7,0,1.4],['cursorMs','Readout cursor (ms)',8,0,19]],
  objective:'Compare two inverting logic models driven by the same noisy input.',
  tamil:'ஒரே மின்னழுத்த வரம்பை இரைச்சல் மீண்டும் மீண்டும் கடக்கும்போது வெளியீடு பலமுறை மாறும். ஷ்மிட் ட்ரிக்கர் இரண்டு வரம்புகளைப் பயன்படுத்துவதால், அவற்றுக்கு இடையில் வெளியீடு முந்தைய நிலையிலேயே இருக்கும்.',
  parts:'A virtual 3.3 V logic supply and a fixed noisy teaching waveform feeding a single-threshold inverter and an inverting Schmitt trigger.',
  formula:'Both start HIGH. The single-threshold output goes LOW at or above 1.65 V. With hysteresis, the output goes LOW at or above the upper threshold and returns HIGH at or below the lower threshold. The thresholds are 1.65 V ± half the width. Width 0 is identical to the single-threshold case. Decisions use samples one millisecond apart; lines between input samples show interpolation, not extra switching decisions. These settings are illustrative, not specific IC ratings.',
  steps:'Run with 0 V width, then restore 0.7 V. Compare the transition counts. Read the outputs at 8, 9 and 18 ms to see when the two-threshold circuit changes state.',
  expected:'At 0.7 V width the thresholds are 1.30 V and 2.00 V. The single threshold gives ten transitions; the Schmitt model gives two, at 9 ms and 18 ms.',
  question:'Can a Schmitt trigger reject noise that crosses both of its thresholds?',
  answer:'Not in general. Hysteresis rejects chatter only while the noise fails to cross the opposite threshold after a transition.',
  links:[['Schmitt-trigger inverter profile','/components/schmitt-trigger/'],['Compare time-based debounce','#tools/simulations/switch-debounce'],['See magnetic hysteresis','#tools/simulations/hall-hysteresis'],['Texas Instruments: Schmitt-trigger inverter datasheet','https://www.ti.com/lit/ds/symlink/sn74hc14.pdf']],
  values:v=>{
   const {durationMs,upper,lower,samples,plain,filtered}=schmittDemo(v);
   if(!Number.isFinite(v.cursorMs)||v.cursorMs<0||v.cursorMs>durationMs)throw new RangeError('Use a cursor from 0 to 19 ms.');
   const t=Math.floor(v.cursorMs), level=edges=>edges.filter(e=>e.time<=v.cursorMs).at(-1)?.level??1;
   const input=samples[t]+(v.cursorMs-t)*((samples[t+1]??samples[t])-samples[t]);
   const label=edges=>level(edges)?'HIGH':'LOW';
   return [['Upper threshold',format(upper,'V')],['Lower threshold',format(lower,'V')],['Single-threshold transitions',String(plain.length)],['Schmitt transitions',String(filtered.length)],['Input at cursor',format(input,'V')],['Single-threshold output',label(plain)],['Schmitt output',label(filtered)]];
  },
  trace:v=>{
   const {durationMs,samples,plain,filtered}=schmittDemo(v);
   const input=t=>{const i=Math.floor(t);return samples[i]+(t-i)*((samples[i+1]??samples[i])-samples[i]);};
   const steps=edges=>edges.map(({time,level})=>({time,value:level*3.3}));
   return {duration:durationMs,marker:v.cursorMs/durationMs,min:0,max:3.3,timeUnit:'ms',series:[['Noisy input',input],['Single threshold',null,steps(plain),3.3],['Schmitt output',null,steps(filtered),3.3]]};
  }
 },
 'pwm-led-dimming':{
  fields:[['dutyPercent','Duty cycle (%)',25,0,100,1]],
  notice:'Simulation only. These values are not hardware settings, drive advice or LED ratings.',
  objective:'Change duty cycle and compare the width of the LED current pulses. The ON-current setting stays at 10 mA; only the fraction of time spent ON changes.',
  tamil:'துடிப்பு அகலப் பண்பேற்றத்தில் (PWM), LED எரியும் நேரத்தின் விகிதத்தை மாற்றுகிறோம். எரியும் போது மாதிரியின் மின்னோட்டம் 10 mA; அணைந்தால் 0 mA. அதனால் சராசரி மின்னோட்டம் = 10 mA × (ON நேரச் சதவீதம் ÷ 100).',
  parts:'An ideal LED current waveform at 200 Hz (5 ms per period). No real LED, driver, GPIO output, or wiring is modeled.',
  formula:'ON time = period × duty cycle / 100. Average current = 10 mA × duty cycle / 100, because the OFF current is 0 mA. This model switches instantly. It does not predict flicker, perceived brightness, or a real controller’s behavior.',
  steps:'Run at 25%, 50% and 75%. Compare pulse width, average current and the unchanged 10 mA ON-current setting. Try 0% and 100% to see the constant OFF and ON boundaries.',
  expected:'At 25%, 50% and 75%, ON times are 1.25, 2.50 and 3.75 ms, and the average currents are 2.5, 5 and 7.5 mA, respectively. The graph shows two periods.',
  question:'At 50% duty cycle, does the LED carry 5 mA while ON?',
  answer:'No. It carries the model’s 10 mA during the ON half and 0 mA during the OFF half. The average is 5 mA. That is not a claim that it looks half as bright.',
  answerTamil:'இல்லை. ON பாதியில் 10 mA, OFF பாதியில் 0 mA. எனவே சராசரி 5 mA. இதனால் LED பாதி பிரகாசமாகத் தோன்றும் என்று சொல்ல முடியாது.',
  links:[['LED photo profile','/components/led/'],['Compare an ideal buck converter','#tools/simulations/buck-converter'],['Texas Instruments AN-1644: PWM average current, equation 2 (PDF)','https://www.ti.com/lit/an/snva247a/snva247a.pdf#page=3']],
  calculate:pwmLedCurrent,
  values:(v,r)=>[['PWM frequency',format(r.frequencyHz,'Hz')],['Period',format(r.periodMs,'ms')],['ON time',format(r.onMs,'ms')],['OFF time',format(r.offMs,'ms')],['ON-current setting',format(r.onCurrentMa,'mA')],['Average LED current',format(r.avgCurrentMa,'mA')]],
  trace:(v,r)=>({duration:2*r.periodMs,min:0,max:r.onCurrentMa,timeUnit:'ms',valueUnit:'mA',quantity:'Current',series:[['Instantaneous LED current',null,r.edges,r.initial],['Average LED current',null,[],r.avgCurrentMa]]})
 },
 'buck-converter':{
  fields:[['example','Duty-cycle example',1,0,3,1,[[0,'20%'],[1,'41.7% approx. (exactly 5/12)'],[2,'50%'],[3,'80%']]]],
  notice:'Simulation only. These teaching values are not XL4015 settings or instructions for configuring a real converter.',
  objective:'Compare switch-node voltage, average output voltage and inductor current in an ideal steady-state buck converter.',
  tamil:'ஒரு முழு சுழற்சியில் ஸ்விட்ச் ON நிலையில் இருக்கும் நேரத்தின் விகிதமே duty cycle. 12 V உள்ளீட்டில் duty 5/12 (சுமார் 41.7%) என்றால், இந்த இலட்சிய மாதிரியின் சராசரி வெளியீடு 5 V. ஸ்விட்ச் OFF ஆனாலும் இன்டக்டர் மின்னோட்டம் உடனே நிற்காது.',
  parts:'Fixed 12 V ideal input, 100 kHz switching, ideal 100 µH inductor, fixed 10 Ω load, ideal freewheel path and an output assumed constant within each cycle.',
  formula:'Average Vout = D × Vin. Inductor current rises with slope (Vin − Vout)/L during ON and falls with slope −Vout/L during OFF. Average current = Vout/R. This steady-state continuous-conduction model does not predict output ripple, losses, feedback response or behavior at light load.',
  steps:'Start at the exact 5/12 example and compare the separate voltage and current graphs. Then select 20%, 50% and 80%. Notice that the switch node still toggles between 12 V and 0 V while average output rises with duty.',
  expected:'At exact 5/12: 5 V average output, 4.1667 µs ON time, about 0.2917 A peak-to-peak current ripple, and about 0.3542–0.6458 A inductor current.',
  question:'Does inductor current instantly fall to zero when the switch turns OFF?',
  answer:'No. It continues through the ideal freewheel path and decreases gradually. At 5/12 duty the switch node falls to 0 V, the average output is 5 V, and the inductor current stays above zero.',
  answerTamil:'இல்லை. ஸ்விட்ச் OFF ஆனதும் மின்னோட்டம் மாற்றுப் பாதையில் தொடர்ந்து பாய்ந்து படிப்படியாகக் குறைகிறது. 5/12 duty-ல் ஸ்விட்ச் முனை 0 V ஆகும்; சராசரி வெளியீடு 5 V, இன்டக்டர் மின்னோட்டம் பூஜ்யத்துக்கு மேல் இருக்கும்.',
  links:[['Buck converter photo profile','/components/buck-converter/'],['PWM LED duty-cycle exercise','#tools/simulations/pwm-led-dimming'],['TI: buck power stage, continuous conduction (PDF)','https://www.ti.com/lit/an/slva057/slva057.pdf']],
  calculate:({example})=>idealBuck({duty:buckDutyPresets[example]}),
  values:(v,r)=>[['Average output voltage',format(r.outputV,'V')],['ON time',format(r.onUs,'µs')],['Inductor ripple (peak to peak)',format(r.rippleA,'A')],['Minimum inductor current',format(r.valleyA,'A')],['Maximum inductor current',format(r.peakA,'A')]],
  traces:(v,r)=>[
   {duration:r.periodUs,min:0,max:r.inputV,timeUnit:'µs',series:[['Switch-node voltage',null,[{time:r.onUs,value:0}],r.inputV],['Average output voltage',null,[],r.outputV]]},
   {duration:r.periodUs,min:0,max:1.2,timeUnit:'µs',valueUnit:'A',quantity:'Current',series:[['Inductor current',t=>t<=r.onUs?r.valleyA+t*r.risePerUs:r.peakA-(t-r.onUs)*r.fallPerUs]]}
  ]
 },
 'current-loop':{
  fields:[['processPercent','Virtual process value (%)',0,0,100,1],['open','Loop condition',0,0,1,1,[[0,'Intact loop'],[1,'Simulated open loop']]]],
  notice:'Simulation only. These are ideal teaching values, not settings, wiring instructions or device fault thresholds.',
  objective:'Compare 0% of a valid process signal with the loss of current in the model’s open loop. Both may be described as zero, but they are not the same reading.',
  tamil:'இந்த மெய்நிகர் மின்னோட்ட வளையத்தில், அளவிடும் மதிப்பு 0% என்றாலும் வளையத்தில் 4 mA ஓடும். இதுவே live zero. வளையம் துண்டிக்கப்பட்டதாக அமைத்தால் 0 mA கிடைக்கும்; அது செல்லுபடியான 0% அளவீடு அல்ல.',
  parts:'An ideal 4–20 mA transmitter, one simulated break and a fixed ideal 250 Ω measuring resistor (shunt). The voltage across the resistor is the modeled receiver input.',
  formula:'Commanded current = 4 mA + 16 mA × process value / 100. The intact ideal loop carries the requested current; an open path carries none. Receiver voltage = measured current in amperes × 250 Ω. Supply headroom, resistor tolerance, overload, real fault signaling and PLC input configuration are not modeled.',
  steps:'Run the intact loop at 0%, 50% and 100%. Then choose Simulated open loop at 0% and 100%. Compare commanded and measured current.',
  expected:'The intact loop gives 4, 12 and 20 mA, or 1, 3 and 5 V. An open loop gives 0 mA and 0 V in this model; its process reading is unavailable.',
  question:'If the virtual receiver reads 0 V, should the process display say 0%?',
  answer:'No. A valid 0% signal produces 4 mA and 1 V. The simulated break gives no valid reading. This example does not identify the cause of a zero reading on a real installation.',
  answerTamil:'இல்லை. செல்லுபடியான 0% அளவீட்டில் 4 mA மற்றும் 1 V கிடைக்கும். துண்டிக்கப்பட்ட மாதிரியில் செல்லுபடியான அளவீடு இல்லை. நிஜ அமைப்பில் 0 V வருவதற்கான காரணத்தை இந்த மாதிரியால் கண்டறிய முடியாது.',
  links:[['Programmable logic controller profile','/components/plc/'],['NI: current loop fundamentals','https://www.ni.com/en/shop/data-acquisition/fundamentals--system-design--and-setup-for-the-4-to-20-ma-curren.html'],['TI Precision Labs: current loop transmitters','https://www.ti.com/video/series/precision-labs/ti-precision-labs-special-function-amplifiers.html']],
  calculate:currentLoop,
  values:(v,r)=>[['Commanded current',format(r.commandMa,'mA')],['Measured loop current',format(r.currentMa,'mA')],['Shunt resistance',format(r.resistance,'Ω')],['Receiver voltage',format(r.voltage,'V')],['Process reading',r.readingPercent===null?'Unavailable (simulated open loop)':r.readingPercent+'%']],
  table:(v)=>({caption:'Reference readings for the ideal 250 Ω receiver',headers:['Case','Measured current','Receiver voltage'],rows:[[0,0],[50,0],[100,0],[0,1]].map(([processPercent,open])=>{
   const r=currentLoop({processPercent,open});return [open?'Simulated open loop':processPercent+'% intact',format(r.currentMa,'mA'),format(r.voltage,'V')];
  }),activeIndex:v.open?3:[0,50,100].indexOf(v.processPercent)})
 },
 'vernier-caliper':{
  fields:[['example','Practice example',0,0,3,1,[[0,'A · 0.05 mm vernier'],[1,'B · 0.02 mm vernier'],[2,'C · 0.05 mm vernier'],[3,'D · 0.05 mm vernier']]]],
  notice:'Simulation only. The scales are ideal; this is not a calibration or tolerance check.',
  objective:'Read the last full millimetre at the left of the sliding scale’s zero, then find the vernier mark that lines up with a main-scale tick.',
  tamil:'நகரும் வெர்னியர் அளவுகோலின் பூஜ்யத்திற்கு இடப்புறம் உள்ள முழு மில்லிமீட்டரை முதலில் படியுங்கள். பிறகு, முதன்மை அளவுகோட்டுடன் நேராகப் பொருந்தும் வெர்னியர் கோட்டின் எண்ணைக் கண்டுபிடியுங்கள்.',
  parts:'One fixed scale with 1 mm divisions and one sliding direct vernier. The sliding scale has 20 intervals at 0.95 mm per interval for a 0.05 mm least count, or 50 intervals at 0.98 mm for a 0.02 mm least count.',
  formula:'Reading = last full millimetre + aligned mark number × least count. The full mark is included when the sliding zero is exactly on it. If the zero and final vernier ticks both align, use the zero mark, not the final tick. Resolution is the smallest modeled increment; it is not a real tool’s accuracy.',
  steps:'Choose A and follow the dashed guide from vernier mark 3 to the fixed scale. Change to B, C, and D. Compare the aligned mark numbers, and note what changes when the least count is smaller.',
  expected:'A: 16.15 mm. B: 23.28 mm. C: 10.00 mm. D: 41.95 mm. The guide shows alignment, not the point to use for the whole-millimetre reading.',
  question:'Why does example C add 0.00 mm, even though the final vernier mark also aligns?',
  answer:'The sliding zero already sits on a whole-millimetre tick. The final aligned tick repeats zero and does not add a millimetre.',
  answerTamil:'நகரும் அளவுகோலின் பூஜ்யம் ஏற்கெனவே முழு மில்லிமீட்டர் கோட்டில் உள்ளது. கடைசிக் கோடும் பொருந்தினாலும், அது பூஜ்யப் பொருத்தத்தின் மறுபதிப்பு; ஒரு மில்லிமீட்டரைச் சேர்க்கக்கூடாது.',
  links:[['Vernier caliper photo profile','/components/vernier-caliper/'],['Mitutoyo caliper guide: vernier reading example (PDF)','https://www.mitutoyo.com/webfoo/wp-content/uploads/D_section.pdf#page=34']],
  calculate:vernierReading,
  values:(v,r)=>[['Main scale at vernier zero',format(r.whole/100,'mm')],['Aligned vernier mark',String(r.match)],['Least count',vernierMm(r.leastCount)],['Vernier contribution',vernierMm(r.fine)],['Combined reading',vernierMm(r.reading)]],
  diagram:vernierScale
 },
 'h-bridge-logic':{
  fields:[['in1','Input IN1',0,0,1,1,bridgeLogicChoices],['in2','Input IN2',0,0,1,1,bridgeLogicChoices]],
  objective:'Set two virtual inputs. See how the bridge can reverse polarity, leave both outputs undriven, or hold both at the same level.',
  tamil:'இரண்டு மெய்நிகர் உள்ளீடுகளை மாற்றிப் பாருங்கள். 10 மற்றும் 01 நிலையில் வெளியீட்டு மின்னழுத்தத்தின் துருவம் மாறுகிறது. 00 நிலையில் இரு வெளியீடுகளும் இயக்கப்படாது (coast); 11 நிலையில் இரண்டும் LOW-ல் இருக்கும் (brake). இரண்டும் ஒன்றல்ல.',
  parts:'One ideal enabled H-bridge and a 5 V virtual supply. H is the virtual 5 V rail, L is 0 V, and Z means high impedance: the bridge is not driving that terminal.',
  formula:'The nominal driven differential is OUT1 − OUT2. Inputs 10 give H/L and +5 V (forward request); 01 gives L/H and −5 V (reverse request). Inputs 11 hold both outputs LOW, so the ideal differential is 0 V. With 00 both outputs are high impedance: there is no assigned driven voltage, not a 0 V clamp. This is the enabled logic table only. Wiring, motor motion, speed, winding current, PWM, sleep, and protection behavior are not modeled.',
  steps:'Try 10, then 01. Compare the sign of OUT1 − OUT2. Now compare 00 and 11: look at the two output states instead of assuming both commands mean the same thing.',
  expected:'10 and 01 give opposite electrical requests. 00 coasts with Z/Z. 11 brakes with L/L. The actual shaft direction and stopping time are outside this model.',
  question:'Why is coast different from brake even though neither requests forward or reverse drive?',
  answer:'Coast leaves both terminals undriven; brake holds both terminals LOW. The same absence of a forward or reverse request does not mean the output paths are the same.',
  answerTamil:'Coast நிலையில் இரு வெளியீடுகளும் இயக்கப்படாமல் உயர் மின்மறுப்பில் இருக்கும். Brake நிலையில் இரண்டும் LOW-ல் பிடித்து வைக்கப்படுகின்றன. அதனால் இரண்டு கட்டளைகளும் ஒரே மாதிரி அல்ல.',
  links:[['Brushed DC motor profile','/components/brushed-dc-motor/'],['Texas Instruments DRV8833 datasheet: H-bridge logic, Table 1 (PDF)','https://www.ti.com/lit/ds/symlink/drv8833.pdf#page=9']],
  calculate:hBridgeState,
  values:(v,r)=>[['Drive request',r.mode],['OUT1',r.out1],['OUT2',r.out2],['Nominal driven OUT1 − OUT2',bridgeVoltage(r.differential)]],
  table:v=>{
   const rows=[0,1,2,3].map(i=>{
    const in1=i>>1,in2=i%2,r=hBridgeState({in1,in2});
    return [String(in1)+String(in2),r.out1+'/'+r.out2,r.mode,bridgeVoltage(r.differential)];
   });
   return {caption:'Enabled H-bridge truth table · 5 V virtual source',headers:['IN1/IN2','OUT1/OUT2','Mode','OUT1 − OUT2'],rows,activeIndex:2*v.in1+v.in2};
  }
 },
 'adc-quantization':{
  fields:[['bits','Resolution (bits)',4,2,12,1],['vin','Virtual input voltage (V)',1.3,-1,5]],
  objective:'One voltage bin, one digital code. Change the input slightly and see when the code stays the same. The 3.3 V full scale belongs to this model, not to an ESP32-S3 input pin.',
  tamil:'ADC, தொடர்ச்சியாக மாறும் உள்ளீட்டு மின்னழுத்தத்தை எண் குறியீடாக மாற்றுகிறது. ஒரே மின்னழுத்தப் படிக்குள் உள்ள மதிப்புகளுக்கு ஒரே குறியீடுதான் கிடைக்கும். பிட்கள் அதிகரித்தால் படியின் அகலம் குறையும்.',
  parts:'A virtual input and an ideal unipolar ADC with a 3.3 V model full scale. This is not the ESP32-S3 measurement range or a voltage for a real pin.',
  formula:'An N-bit model has 2ᴺ codes, numbered 0 to 2ᴺ − 1. One LSB (the bin width) is 3.3 V ÷ 2ᴺ. Inside the range, the model rounds Vin ÷ LSB down to the nearest integer. An exact interior boundary enters the higher bin. At or below 0 V the code is 0; at or above 3.3 V it is the maximum code. The table shows nominal bins within full scale: lower limit included, upper limit excluded. Real ADCs can use different transition conventions. This model omits offset, gain error, noise, and sampling behavior.',
  steps:'At 4 bits, try 1.30 V and 1.35 V. Both are in one bin. Try 1.45 V to cross the upper edge, then compare 1.30 V and 1.35 V at 8 bits. Try −0.1 V and 3.4 V only as virtual inputs to see what clipping means.',
  expected:'At 4 bits the width is 0.20625 V. Both 1.30 V and 1.35 V give 6 (0110); 1.45 V gives 7 (0111). At 8 bits the width is about 0.0128906 V, and 1.30 V and 1.35 V give different codes.',
  question:'Does the binary code tell you the exact input voltage?',
  answer:'No. Several input voltages can yield the same code because they fall in the same bin. More bits narrow that bin, but resolution alone does not establish a real ADC’s accuracy.',
  answerTamil:'இல்லை. ஒரே படிக்குள் பல மின்னழுத்த மதிப்புகளுக்கு ஒரே குறியீடு கிடைக்கும். பிட்கள் அதிகமானால் படியின் அகலம் குறையும்; ஆனால் அதை மட்டும் வைத்து உண்மையான ADC-யின் துல்லியத்தைத் தீர்மானிக்க முடியாது.',
  links:[['Analog Devices: ADC terminology and LSB size','https://www.analog.com/en/resources/technical-articles/types-of-adcs-and-dacs.html'],['Espressif: ESP32-S3 ADC range and calibration','https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-reference/peripherals/adc/index.html']],
  calculate:quantizeAdc,
  values:(v,r)=>[['Decimal code',String(r.code)],['Binary code',r.binary],['Step size (1 LSB)',adcVolts(r.lsb)],['Number of codes',String(r.levels)],['Input range status',({below:'Below range · clamped',above:'Above range · clamped','full-scale':'At full scale · maximum code',in:'Within model range'})[r.range]]],
  table:(v,r)=>{
   const first=Math.max(0,r.code-1),last=Math.min(r.maxCode,r.code+1);
   const rows=Array.from({length:last-first+1},(_,i)=>{
    const code=first+i;
    return [code,adcVolts(code*r.lsb),adcVolts((code+1)*r.lsb)];
   });
   return {caption:'Nominal code bins (rounded for display)',headers:['Code','Lower limit','Upper limit'],rows,activeIndex:r.code-first};
  }
 },
 'hall-hysteresis':{
  fields:[['step','Readout sample (1–5)',4,1,5,1],['trial','Try a next field magnitude (mT)',6,0,20]],
  objective:'Compare two visits to 6 mT. The magnetic field is the same, but the Hall switch remembers whether it was already detecting.',
  tamil:'ஒரே 6 mT காந்தப்புலம் இரண்டு முறை வருகிறது. முதல்முறை சென்சார் காந்தத்தைக் கண்டறியவில்லை. 8 mT-ல் கண்டறிந்த பிறகு 6 mT-க்குத் திரும்பும்போது, அந்த நிலையிலேயே இருக்கும்.',
  parts:'A virtual magnetic-field sequence and an idealized digital Hall switch. mT means millitesla. The readout is detection status, not the electrical HIGH/LOW voltage of the output pin.',
  formula:'This model starts not detected. At or above 7 mT it detects; at or below 5.6 mT it releases. Between them it keeps its previous state. These are typical field magnitudes for the Texas Instruments DRV5032 AJ version. The datasheet’s min–max magnitudes are 4–9.5 mT to operate and 3–7.5 mT to release; typical points are not guarantees. The AJ version responds to either magnetic pole; only field magnitude is shown. Sampling time, actual pin voltage, and wiring are not modeled.',
  steps:'Read sample 2, then sample 4: both are 6 mT. With sample 4 selected, try a next field of 5 mT, then 6 mT. Each trial starts from the selected sample, leaving the five-sample sequence unchanged.',
  expected:'For 0, 6, 8, 6, and 5 mT, the model reads not detected, not detected, detected, detected, not detected.',
  question:'Why is 6 mT not detected on the way up but detected on the way back down?',
  answer:'On the way up, 6 mT has not reached the 7 mT operate threshold. On the way down, 6 mT has not fallen to the 5.6 mT release threshold, so detection stays on.',
  answerTamil:'காந்தப்புலம் அதிகரிக்கும்போது 6 mT இன்னும் 7 mT இயக்க வரம்பை அடையவில்லை. குறையும்போது 6 mT இன்னும் 5.6 mT விடுவிப்பு வரம்பை எட்டவில்லை. அதனால் கண்டறிந்த நிலை தொடர்கிறது.',
  links:[['Read the Hall-effect sensor profile','/components/hall-effect-sensor/'],['Compare voltage hysteresis (Schmitt trigger)','#tools/simulations/schmitt-hysteresis'],['Compare with time-based debounce','#tools/simulations/switch-debounce'],['TI DRV5032 datasheet: magnetic characteristics (PDF)','https://www.ti.com/lit/ds/symlink/drv5032.pdf#page=6']],
  calculate:v=>{
   const r=hallExercise(),sample=r.samples[v.step-1];
   if(!Number.isInteger(v.step)||!sample)throw new RangeError('Choose a sample from 1 to 5.');
   return {...r,sample,next:hallDetection({magnitude:v.trial,previous:sample.detected,operate:r.operate,release:r.release})};
  },
  values:(v,r)=>[['Readout field',format(r.sample.magnitude,'mT')],['Detection at sample',hallState(r.sample.detected)],['Trial detection',hallState(r.next)],['Operate threshold',format(r.operate,'mT')],['Release threshold',format(r.release,'mT')]],
  table:(v,r)=>({caption:'Preset magnetic-field sequence',headers:['Sample','Field','Detection'],rows:r.samples.map((sample,i)=>[i+1,format(sample.magnitude,'mT'),hallState(sample.detected)]),activeIndex:v.step-1})
 },
 'switch-debounce':{
  fields:[['bounceMs','Bounce duration per action (ms)',8,0,20],['stableMs','Debounce stable window (ms)',12,0,30],['cursorMs','Readout cursor (ms)',25,0,120]],
  objective:'Compare a bouncing switch input with a stable-time software filter on an ideal 3.3 V digital input.',
  tamil:'ஒரு பொத்தானை ஒருமுறை அழுத்தினாலும், அதன் தொடர்புகள் துள்ளுவதால் உள்ளீடு பலமுறை மாறலாம். உள்ளீட்டு நிலை குறிப்பிட்ட நேரம் மாறாமல் இருந்தால் மட்டுமே மென்பொருள் அதை ஏற்கும்.',
  parts:'Simulated 3.3 V logic input, active-high button and pull-down, and a software filter. No real circuit is required.',
  formula:'Press starts at 5 ms, release at 65 ms. Each action alternates at fixed fractions (0%, 12.5%, 30%, 55%, 100%) of the chosen bounce duration; 0 ms gives one clean edge per action. An edge is accepted after the input stays unchanged for the chosen stable window. If the next raw edge lands exactly at that deadline, it wins and the pending edge is not accepted. This ideal, continuous-time model does not simulate analog thresholds, measured contact behavior, or firmware sampling.',
  steps:'Run the 8 ms bounce with a 0 ms stable window, then try 12 ms. Move the cursor to 15 ms and 25 ms to see the difference. A longer window rejects more chatter but delays the response.',
  expected:'At 8 ms bounce and 12 ms stable time, ten raw transitions become two filtered transitions. The first accepted press is at 25 ms (5 + 8 + 12).',
  question:'Why does increasing the stable window delay a clean press?',
  answer:'The filter must wait for the new level to remain unchanged for the full window, even when the input has no bounce.',
  links:[['Push-button profile','/components/push-button/'],['Microchip: switch-input lesson and debouncing','https://ww1.microchip.com/downloads/en/DeviceDoc/41370A.pdf#page=33']],
  values:v=>{
   const {durationMs,raw,filtered}=switchDebounce(v);
   if(!Number.isFinite(v.cursorMs)||v.cursorMs<0||v.cursorMs>durationMs)throw new RangeError('Use a cursor from 0 to 120 ms.');
   const level=(events)=>logicAt(events,v.cursorMs)?'3.3 V (HIGH)':'0 V (LOW)';
   const first=filtered.find(edge=>edge.level===1);
   return [['Raw transitions',String(raw.length)],['Filtered transitions',String(filtered.length)],['First accepted press',first?format(first.time,'ms'):'None'],['Cursor time',format(v.cursorMs,'ms')],['Raw input at cursor',level(raw)],['Filtered output at cursor',level(filtered)]];
  },
  trace:v=>{
   const {durationMs,raw,filtered}=switchDebounce(v);
   const volts=edges=>edges.map(({time,level})=>({time,value:level*3.3}));
   return {duration:durationMs,marker:v.cursorMs/durationMs,min:0,max:3.3,timeUnit:'ms',series:[['Raw switch input',null,volts(raw)],['Debounced output',null,volts(filtered)]]};
  }
 },
 'half-wave-rectifier':{
  fields:[['peak','AC input peak (V; not RMS)',5,0,24],['frequency','Input frequency (Hz)',50,1,1000],['drop','Forward drop of the diode (V)',0.7,0,2],['resistance','Load resistor (Ω)',1000,10,1000000],['angle','Readout angle (°)',90,0,360]],
  objective:'Use the virtual oscilloscope to see what one diode does to the two halves of an AC signal.',
  tamil:'உள்ளீட்டு மின்னழுத்தம் டையோடின் முன்னோக்கு மின்னழுத்த வீழ்ச்சியை விட அதிகமாக இருக்கும்போது மட்டுமே சுமையில் மின்னோட்டம் பாயும். எதிர்மறை அரைச் சுழற்சி தடுக்கப்படுகிறது. அதனால் ஒரு சுழற்சிக்கு ஒரே ஒரு வெளியீட்டுத் துடிப்பு கிடைக்கும்.',
  parts:'Ideal isolated sine source, one constant-drop diode and a resistive load. The scope shows input and load voltage.',
  formula:'Vin = Vpeak × sin(2πft); Vout = max(0, Vin − Vf); Iload = Vout / R. This model has no smoothing capacitor, source impedance, reverse leakage, or switching effects.',
  steps:'Run with the default 5 V peak and 50 Hz. Check 90°, then move the cursor to 270° and run again. Reduce the source peak below the diode drop to see both halves blocked. Then open the bridge simulation and compare the same settings.',
  expected:'At 90°: 4.3 V across the 1 kΩ load and 4.3 mA through it. At 270°: −5 V at the input and 0 V at the load. The unsmoothed pulses repeat at 50 Hz when the diode conducts.',
  question:'Why does the full-wave bridge give two pulses per input cycle, while this circuit gives one?',
  answer:'The single diode blocks the negative half-cycle. A bridge routes both half-cycles through the load in the same direction, with two diode drops instead of one.',
  links:[['Compare with the full-wave bridge','#tools/simulations/bridge-rectifier'],['Diode profile','/components/diode/'],['IIT Kharagpur Virtual Labs: half-wave theory','https://be-iitkgp.vlabs.ac.in/exp/half-wave-rectification/theory.html']],
  values:v=>{
   const r=halfWaveAt({...v,time:v.angle/360/v.frequency});
   return [['Input at cursor',format(r.input,'V')],['Load at cursor',format(r.voltage,'V')],['Load current',format(r.current*1000,'mA')],['Peak output',format(r.peakOut,'V')],['Pulse repetition',r.peakOut>0?format(r.frequencyOut,'Hz'):'No conduction']];
  },
  trace:v=>({duration:2/v.frequency,marker:v.angle/720,min:-(v.peak||1),max:v.peak||1,series:[['AC input',t=>halfWaveAt({...v,time:t}).input],['Half-wave output',t=>halfWaveAt({...v,time:t}).voltage]]})
 },
 'bridge-rectifier':{
  fields:[['peak','AC input peak (V; not RMS)',5,0,24],['frequency','Input frequency (Hz)',50,1,1000],['drop','Forward drop per diode (V)',0.7,0,2],['resistance','Load resistor (Ω)',1000,10,1000000],['angle','Readout angle (°)',90,0,360]],
  objective:'See how a bridge inverts the negative half-cycle at the load.',
  tamil:'பிரிட்ஜ் ரெக்டிஃபையரில், ஒவ்வொரு அரைச் சுழற்சியிலும் இரண்டு டையோடுகள் கடத்தும். சுமையில் மின்னோட்டம் இரு அரைச் சுழற்சிகளிலும் ஒரே திசையில் பாயும்.',
  parts:'Isolated ideal sine source, four constant-drop diodes, resistive load and two virtual voltage probes.',
  formula:'Vin = Vpeak × sin(2πft); Vout = max(0, |Vin| − 2Vf); Iload = Vout / R. No smoothing capacitor, diode recovery, source impedance or real-device heating is modeled.',
  steps:'Run at 5 V peak and 50 Hz. Compare 90° and 270°. The input changes sign, but the load voltage stays positive at both peaks.',
  expected:'3.6 V at both peaks with 0.7 V per diode. The rectified pulses repeat at 100 Hz when the diodes conduct.',
  question:'Why is the output peak 3.6 V and not 4.3 V?',
  answer:'There are two conducting diodes in series with the load on each half-cycle. Each drops 0.7 V in this model.',
  links:[['Compare with a half-wave rectifier','#tools/simulations/half-wave-rectifier'],['See how a capacitor smooths the output','#tools/simulations/bridge-smoothing'],['Bridge rectifier profile','/components/bridge-rectifier/'],['Diode profile','/components/diode/']],
  values:v=>{
   const r=bridgeAt({...v,time:v.angle/360/v.frequency});
   return [['Input at cursor',format(r.input,'V')],['Load at cursor',format(r.voltage,'V')],['Load current',format(r.current*1000,'mA')],['Peak output',format(r.peakOut,'V')],['Pulse repetition',r.peakOut>0?format(r.frequencyOut,'Hz'):'No conduction']];
  },
  trace:v=>({duration:2/v.frequency,marker:v.angle/720,min:-(v.peak||1),max:v.peak||1,series:[['AC input',t=>bridgeAt({...v,time:t}).input],['Rectified output',t=>bridgeAt({...v,time:t}).voltage]]})
 },
 'bridge-smoothing':{
  fields:[['peak','AC input peak (V; not RMS)',5,0,12],['frequency','Input frequency (Hz)',50,1,1000],['drop','Forward drop per diode (V)',.7,0,2],['resistance','Load resistor (Ω)',1000,10,1000000],['capacitance','Filter capacitance (µF; 0 for none)',10,0,10000],['cursor','Position in pulse period (%)',50,0,100]],
  objective:'See how a filter capacitor fills the gaps between rectified pulses without making the output perfectly flat.',
  tamil:'துடிப்பின் உச்சியில் மின்தேக்கி சார்ஜ் ஆகிறது. துடிப்புகளுக்கு இடையில் அது சுமைக்கு மின்னோட்டம் வழங்குவதால் மின்னழுத்தம் மெதுவாகக் குறைகிறது. 10 µF மற்றும் 100 µF மதிப்புகளை ஒப்பிட்டு, உச்சத்துக்கும் குறைந்த மின்னழுத்தத்துக்கும் இடையிலான வேறுபாட்டைப் பாருங்கள்.',
  parts:'Ideal isolated sine source, fixed-drop full-wave bridge, a resistive load and an optional ideal capacitor across the load.',
  formula:'The raw pulse is max(0, |Vin| − 2Vf). The capacitor follows the bridge when it can charge and otherwise decays through R with time constant RC. The graph starts at a pulse peak and shows one repeated period with 4,096 simulation steps. The capacitor is already charged at the first plotted peak. Ripple is peak minus minimum; source impedance, diode dynamics, capacitor losses and charging currents are not modeled.',
  steps:'With 5 V peak, 50 Hz, 0.7 V per diode, and 1 kΩ, run with 0 µF, then 10 µF, then 100 µF. Compare peak-to-peak ripple, not just the voltage at the cursor.',
  expected:'All three have a 3.6 V peak. Ripple is 3.6 V without a capacitor, about 1.79 V with 10 µF, and about 0.30 V with 100 µF. The pulses repeat every 10 ms in each case.',
  question:'Why does the larger capacitor reduce ripple even though the peak stays the same in this model?',
  answer:'The same bridge limits the peak. A larger capacitance increases RC and slows discharge through the same load between peaks, so the minimum rises.',
  answerTamil:'பிரிட்ஜ்தான் உச்ச மின்னழுத்தத்தை நிர்ணயிக்கிறது. மின்தேக்கத் திறன் அதிகமானால் RC நேர மாறிலி அதிகரிக்கும். அதே சுமையில் மின்னழுத்தம் மெதுவாகக் குறைவதால் குறைந்தபட்ச மின்னழுத்தம் உயரும்.',
  links:[['Back to the unfiltered bridge','#tools/simulations/bridge-rectifier'],['Capacitor profile','/components/capacitor/'],['Compare RC discharge','#tools/simulations/rc-step'],['Analog Devices: rectifier output smoothing','https://wiki.analog.com/university/courses/electronics/text/chapter-6#rectifier_output_smoothing']],
  calculate:v=>bridgeSmoothing({...v,capacitance:v.capacitance/1e6}),
  values:(v,r)=>{
   const {raw,filtered}=r.atPhase(v.cursor/100);
   return [['Peak-to-peak ripple',format(r.ripple,'V')],['Peak output',format(r.peakOut,'V')],['Minimum output',format(r.minimum,'V')],['Pulse repetition',r.peakOut>0?format(r.frequencyOut,'Hz'):'No conduction'],['Raw pulse at cursor',format(raw,'V')],['Load voltage at cursor',format(filtered,'V')]];
  },
  trace:(v,r)=>{
   const duration=r.period*1000;
   const at=t=>r.atPhase(Math.min(1,t/duration));
   return {duration,marker:v.cursor/100,min:0,max:r.peakOut||1,timeUnit:'ms',series:[['Raw bridge pulse',t=>at(t).raw],['Load with selected capacitance',t=>at(t).filtered]]};
  }
 }
};

function el(parent,tag,text,attrs={}){
 const n=document.createElement(tag);if(text!=null)n.textContent=text;
 for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
 parent.append(n);return n;
}
function svg(parent,tag,attrs){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
 parent.append(n);return n;
}
const vernierMm=hundredths=>(hundredths/100).toFixed(2)+' mm';

function vernierScale(root,r){
 const figure=el(root,'figure',null,{class:'circuit-schematic'});
 el(figure,'figcaption','Virtual vernier scales · dashed guide marks aligned ticks');
 const graphic=svg(figure,'svg',{viewBox:'0 0 420 118',class:'circuit-diagram','aria-hidden':'true'});
 const start=Math.max(0,r.whole-100),end=Math.ceil(r.ticks.at(-1)/100)*100+100;
 const x=v=>24+(v-start)*372/(end-start);
 const draw=(d,attrs={})=>svg(graphic,'path',{d,stroke:'currentColor',fill:'none',...attrs});
 const write=(position,y,value,anchor='start')=>{
  svg(graphic,'text',{x:position,y,'text-anchor':anchor}).textContent=value;
 };
 write(24,14,'Main scale (mm)');
 write(24,109,'Vernier mark number');
 draw('M24 26H396 M24 88H396');
 const labelEvery=r.intervals===50?10:5;
 for(let mm=start;mm<=end;mm+=100){
  const xx=x(mm);
  draw(`M${xx} 26v${mm===r.whole?19:mm/100%5===0?17:10}`,mm===r.whole?{'stroke-width':2}:{});
  if(mm===r.whole||((mm-r.whole)/100>=labelEvery&&(mm-r.whole)/100%labelEvery===0))
   write(xx,22,String(mm/100),'middle');
 }
 for(let i=0;i<r.ticks.length;i++){
  const xx=x(r.ticks[i]);
  draw(`M${xx} 88v-${i===r.match?19:i%5===0?15:9}`,i===r.match?{'stroke-width':2}:{});
  if(i%labelEvery===0)write(xx,101,String(i),'middle');
 }
 svg(graphic,'path',{d:`M${x(r.alignment)} 46V69`,class:'scope-cursor','stroke-width':2});
 // The caption and reading text identify the guide without overlapping the ticks.
 el(figure,'p',`The sliding zero is at or just beyond ${r.whole/100} mm. Vernier mark ${r.match} aligns at the fixed ${r.alignment/100} mm tick. The reading is ${r.whole/100} mm + ${vernierMm(r.fine)} = ${vernierMm(r.reading)}.`);
}

function schematic(root,id){
 const circuits={
  'loaded-divider':['DC source → Rtop → Vout','Vout → Rbottom → return','Vout → optional Rload → return'],
  'rc-step':['Charge: DC source → R → Vc; Vc → C → return','Discharge: C discharges through R; DC source disconnected'],
  'half-wave-rectifier':['Sine source → diode anode','Diode cathode → Vout → load resistor → return'],
  'bridge-rectifier':['Sine source → AC terminals (~, ~)','Bridge DC terminals (+, −) → load resistor','Two diodes conduct in each half-cycle']
 };
 if(id==='buck-converter'||id==='current-loop'||id==='pwm-led-dimming'||id==='switch-debounce'||id==='schmitt-hysteresis'||id==='bridge-smoothing'||id==='hall-hysteresis'||id==='adc-quantization'||id==='h-bridge-logic'){
  const diagram=el(root,'figure',null,{class:'circuit-schematic'});
  el(diagram,'figcaption','Signal flow · simplified');
  if(id==='buck-converter'){el(diagram,'code','Virtual DC source → switch node → inductor and output filter → virtual load');return;}
  if(id==='current-loop'){el(diagram,'code','Virtual process value → loop current → voltage across the ideal shunt');return;}
  if(id==='pwm-led-dimming'){el(diagram,'code','Virtual duty command → ideal ON/OFF LED current → period average');return;}
  if(id==='h-bridge-logic'){el(diagram,'code','Two virtual logic inputs → bridge state → two output terminals');return;}
  if(id==='adc-quantization'){el(diagram,'code','Virtual voltage → equal-width bins → straight binary code');return;}
  if(id==='hall-hysteresis'){el(diagram,'code','Virtual magnetic field → two thresholds → detection state');return;}
  if(id==='bridge-smoothing'){el(diagram,'code','Simulated sine source → full-wave bridge → load with optional capacitor');return;}
  el(diagram,'code',id==='schmitt-hysteresis'?'Same noisy input → single-threshold inverter and Schmitt inverter → separate logic outputs':'Virtual button → raw logic input → stable-time filter → debounced output');
  return;
 }
 const diagram=el(root,'figure',null,{class:'circuit-schematic'});
 el(diagram,'figcaption','Circuit connections · simplified');
 const art=svg(diagram,'svg',{viewBox:'0 0 290 126',role:'img','aria-label':circuits[id].join('. '),class:'circuit-diagram'});
 const path=(d,dash=false)=>svg(art,'path',{d,fill:'none',stroke:'currentColor','stroke-width':2,...(dash?{'stroke-dasharray':'4 3'}:{})});
 const text=(x,y,label)=>{svg(art,'text',{x,y}).textContent=label;};
 const box=(x,y,w,h)=>svg(art,'rect',{x,y,width:w,height:h,rx:2,stroke:'currentColor',fill:'none','stroke-width':2});
 const point=(cx,cy)=>svg(art,'circle',{cx,cy,r:3,fill:'currentColor'});
 if(id==='loaded-divider'){
  path('M34 37H72 M127 37H239 M34 98H239 M162 37V54 M162 80V98');path('M239 37V54 M239 80V98',true);
  box(72,29,55,16);box(154,54,16,26);box(231,54,16,26);
  point(162,37);point(162,98);point(34,37);point(34,98);
  text(15,25,'Vin');text(85,25,'Rtop');text(151,25,'Vout');text(176,71,'Rbottom');text(251,70,'Rload');text(15,114,'Return');
 }else if(id==='rc-step'){
  path('M33 34H88 M145 34H216V60 M216 73V101H33 M199 60h34 M199 73h34');
  box(88,26,57,16);point(33,34);point(33,101);point(216,34);
  text(8,21,'Step input');text(111,21,'R');text(206,21,'Vc');text(243,70,'C');text(10,116,'Return');text(82,119,'Charging configuration');
 }else if(id==='half-wave-rectifier'){
  path('M31 38H83 M83 27L103 38L83 49Z M104 27V49 M104 38H218V58 M218 82V103H31');
  box(210,58,16,24);point(31,38);point(31,103);point(218,38);
  text(8,22,'AC in');text(75,21,'Diode');text(204,22,'Vout');text(236,74,'Load');text(9,120,'Return');
 }else {
  box(71,22,127,82);path('M27 43H71 M27 82H71 M198 43H239V54 M239 78V82H198');
  box(231,54,16,24);point(27,43);point(27,82);
  text(8,27,'Sine source');text(77,46,'~');text(77,85,'~');text(109,66,'Bridge');text(182,46,'+');text(182,86,'−');text(254,69,'Load');
 }
 for(const line of circuits[id])el(diagram,'code',line);
}
function plot(root,trace){
 const {duration,marker,min,max,series,timeUnit='s',valueUnit='V',quantity='Voltage'}=trace;
 const section=el(root,'section',null,{class:'circuit-scope','aria-label':'Virtual oscilloscope'});
 el(section,'h3','Virtual oscilloscope');
 const caption=el(section,'p','Simulated '+quantity.toLowerCase()+' versus time.'+(marker==null?'':' Dashed vertical line marks the readout.'));
 const chart=svg(section,'svg',{viewBox:'0 0 340 158',role:'img','aria-label':quantity+' versus time: '+series.map(([label])=>label).join(', ')});
 const x=t=>34+t*286,y=v=>127-(v-min)/(max-min)*110;
 for(let i=0;i<=4;i++){
  const xx=x(i/4),yy=17+i*27.5;
  svg(chart,'path',{d:`M${xx} 17V127 M34 ${yy}H320`,class:'scope-grid'});
 }
 svg(chart,'path',{d:`M34 ${y(0)}H320`,class:'scope-zero'});
 if(marker!=null)svg(chart,'path',{d:`M${x(marker)} 17V127`,class:'scope-cursor'});
 const legend=el(section,'ul',null,{class:'scope-legend'});
 series.forEach(([label,fn,steps,initial=0],i)=>{
  if(steps){
   let d=`M${x(0)} ${y(initial)}`;
   for(const {time,value} of steps)d+=` H${x(time/duration).toFixed(2)} V${y(value).toFixed(2)}`;
   d+=` H${x(1)}`;
   svg(chart,'path',{d,class:'scope-trace trace-'+i});
  }else{
   const points=Array.from({length:241},(_,k)=>`${x(k/240).toFixed(2)},${y(fn(duration*k/240)).toFixed(2)}`).join(' ');
   svg(chart,'polyline',{points,class:'scope-trace trace-'+i});
  }
  el(legend,'li',label,{class:'trace-key trace-'+i});
 });
 for(const [xx,yy,label] of [[34,146,'0 '+timeUnit],[320,146,format(duration,timeUnit)],[26,22,format(max,valueUnit)],[26,129,format(min,valueUnit)]]){
  svg(chart,'text',{x:xx,y:yy,'text-anchor':xx===34?'start':'end'}).textContent=label;
 }
 caption.className='circuit-caption';
}
function renderSampleTable(root,{caption,headers,rows,activeIndex}){
 const table=el(el(root,'div',null,{class:'lab-table'}),'table');
 el(table,'caption',caption);
 const head=el(el(table,'thead'),'tr');
 headers.forEach(label=>el(head,'th',label,{scope:'col'}));
 const body=el(table,'tbody');
 rows.forEach(([sample,...cells],i)=>{
  const row=el(body,'tr');
  el(row,'th',i===activeIndex?sample+' (readout)':sample,{scope:'row'});
  cells.forEach(value=>el(row,'td',value));
 });
}
export function mountWorkbench(root,id){
 const c=configs[id];if(!c)throw new Error('Unknown circuit');
 const section=el(root,'section',null,{class:'circuit-workbench'});
 el(section,'p',c.notice||'Simulation only. This is not a mains wiring or measurement guide.',{class:'lab-notice'});
 el(section,'p',c.objective);
 el(section,'p',c.tamil,{lang:'ta'});
 if(!c.diagram)schematic(section,id);
 const form=el(section,'form',null,{class:'circuit-form'}),grid=el(form,'div',null,{class:'lab-fields'});
 const inputs=c.fields.map(([key,name,initial,min,max,step='any',choices])=>{
  const label=el(grid,'label',name);
  if(choices){
   const select=el(label,'select',null,{name});
   for(const [value,caption] of choices)el(select,'option',caption,{value,...(value===initial?{selected:''}:{})});
   return [key,select];
  }
  const attrs={type:'number',name,min,max,step,value:initial};
  if(key!=='load')attrs.required='';
  return [key,el(label,'input',null,attrs)];
 });
 let mode;
 if(c.modes){
  mode=el(el(grid,'label','Mode'),'select',null,{'aria-label':'RC mode'});
  for(const key of c.modes)el(mode,'option',key[0].toUpperCase()+key.slice(1),{value:key});
 }
 const actions=el(form,'div',null,{class:'lab-actions'});
 el(actions,'button','Run simulation',{type:'submit',class:'primary'});
 const reset=el(actions,'button','Reset inputs',{type:'button'});
 const result=el(section,'div',null,{class:'circuit-result'});
 const summary=el(result,'div',null,{'aria-live':'polite'});
 const graph=el(result,'div',null);
 function run(){
  summary.replaceChildren();graph.replaceChildren();
  const values=Object.fromEntries(inputs.map(([key,input])=>[key,input.tagName==='SELECT'?Number(input.value):key==='load'&&input.value===''?null:input.valueAsNumber]));
  if(mode)values.mode=mode.value;
  try{
   const computed=c.calculate?.(values),calculated=c.values(values,computed);
   const dl=el(summary,'dl',null,{class:'circuit-metrics'});
   for(const [key,val] of calculated){const tile=el(dl,'div');el(tile,'dt',key);el(tile,'dd',val);}
   if(c.diagram)c.diagram(graph,computed);
   if(c.trace)plot(graph,c.trace(values,computed));
   if(c.traces)for(const trace of c.traces(values,computed))plot(graph,trace);
   if(c.table)renderSampleTable(graph,c.table(values,computed));
  }catch(error){el(summary,'p',error.message,{role:'alert'});}
 }
 form.addEventListener('submit',event=>{event.preventDefault();run();});
 reset.addEventListener('click',()=>{form.reset();run();});
 const details=el(section,'details',null,{class:'circuit-experiment'});
 el(details,'summary','Guided experiment');
 for(const [title,body] of [['Components',c.parts],['Model and assumptions',c.formula],['Try it',c.steps],['Expected result',c.expected],['Observation check',c.question]]){el(details,'h3',title);el(details,'p',body);}
 const answer=el(details,'details');el(answer,'summary','Show answer');el(answer,'p',c.answer);if(c.answerTamil)el(answer,'p',c.answerTamil,{lang:'ta'});
 const nav=el(section,'nav',null,{class:'lab-actions','aria-label':'Related profiles and tools'});
 for(const [label,url] of c.links)el(nav,'a',label,{href:url,class:'channel-button'});
 run();
}
