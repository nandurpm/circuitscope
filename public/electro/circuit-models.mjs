const positive=(value,label)=>{
 if(!Number.isFinite(value)||value<=0)throw new RangeError(label+' must be greater than zero.');
 return value;
};
const nonnegative=(value,label)=>{
 if(!Number.isFinite(value)||value<0)throw new RangeError(label+' must be zero or greater.');
 return value;
};
export function divider({vin,rTop,rBottom,load}){
 nonnegative(vin,'Input voltage');positive(rTop,'Upper resistance');positive(rBottom,'Lower resistance');
 if(load!==null)positive(load,'Load resistance');
 const effective=load===null?rBottom:1/(1/rBottom+1/load);
 const current=vin/(rTop+effective), voltage=current*effective;
 return {effective,current,voltage,unloaded:vin*rBottom/(rTop+rBottom),loadCurrent:load===null?0:voltage/load};
}
export function rcStep({vin,resistance,capacitance,time,mode}){
 nonnegative(vin,'Source voltage');positive(resistance,'Resistance');positive(capacitance,'Capacitance');nonnegative(time,'Time');
 if(!['charge','discharge'].includes(mode))throw new RangeError('Choose charge or discharge.');
 const tau=resistance*capacitance;
 const remaining=Math.exp(-time/tau),charging=mode==='charge';
 return {tau,voltage:vin*(charging?-Math.expm1(-time/tau):remaining),current:(charging?1:-1)*vin/resistance*remaining};
}
export function bridgeAt({peak,frequency,drop,resistance,time}){
 nonnegative(peak,'Input peak');positive(frequency,'Frequency');nonnegative(drop,'Forward voltage drop');
 positive(resistance,'Load resistance');nonnegative(time,'Time');
 const input=peak*Math.sin(2*Math.PI*frequency*time),voltage=Math.max(0,Math.abs(input)-2*drop);
 return {input,voltage,current:voltage/resistance,peakOut:Math.max(0,peak-2*drop),frequencyOut:2*frequency};
}

// A bounded, sampled steady-state envelope over one full-wave pulse period.
export function bridgeSmoothing({peak,frequency,drop,resistance,capacitance}){
 nonnegative(peak,'Input peak');positive(frequency,'Frequency');nonnegative(drop,'Forward voltage drop');
 positive(resistance,'Load resistance');nonnegative(capacitance,'Capacitance');
 const period=0.5/frequency,tau=resistance*capacitance,steps=4096;
 if(!(period>0)||!Number.isFinite(period)||!Number.isFinite(tau)||!Number.isFinite(2*frequency))throw new RangeError('Use finite simulation parameters.');
 const peakOut=Math.max(0,peak-2*drop);
 const rawAt=phase=>Math.max(0,peak*Math.abs(Math.cos(Math.PI*phase))-2*drop);
 const decay=tau===0?0:Math.exp(-(period/steps)/tau);
 const samples=new Float64Array(steps+1);
 // The ideal source clamps the capacitor to peakOut at every pulse peak.
 samples[0]=peakOut;
 let minimum=peakOut;
 for(let i=1;i<=steps;i++){
  samples[i]=Math.max(rawAt(i/steps),samples[i-1]*decay);
  minimum=Math.min(minimum,samples[i]);
 }
 function atPhase(phase){
  if(!Number.isFinite(phase)||phase<0||phase>1)throw new RangeError('Readout must be inside the pulse period.');
  const index=phase*steps,k=Math.floor(index),fraction=index-k;
  const raw=rawAt(phase);
  return {raw,filtered:tau===0?raw:Math.max(raw,samples[k]+fraction*((samples[k+1]??samples[k])-samples[k]))};
 }
 return {period,tau,peakOut,minimum,ripple:peakOut-minimum,frequencyOut:2*frequency,atPhase};
}

export function halfWaveAt({peak,frequency,drop,resistance,time}){
 nonnegative(peak,'Input peak');positive(frequency,'Frequency');nonnegative(drop,'Forward voltage drop');
 positive(resistance,'Load resistance');nonnegative(time,'Time');
 const input=peak*Math.sin(2*Math.PI*frequency*time),voltage=Math.max(0,input-drop);
 return {input,voltage,current:voltage/resistance,peakOut:Math.max(0,peak-drop),frequencyOut:frequency};
}

// One enabled virtual bridge, using the DRV8833 input/state mapping.
export function hBridgeState({in1,in2,supply=5}){
 if((in1!==0&&in1!==1)||(in2!==0&&in2!==1))throw new RangeError('Use 0 or 1 for each bridge input.');
 positive(supply,'Virtual supply');
 if(in1===0&&in2===0)return {out1:'Z',out2:'Z',mode:'Coast',differential:null};
 if(in1===0&&in2===1)return {out1:'L',out2:'H',mode:'Reverse request',differential:-supply};
 if(in1===1&&in2===0)return {out1:'H',out2:'L',mode:'Forward request',differential:supply};
 return {out1:'L',out2:'L',mode:'Brake',differential:0};
}

// Ideal unipolar truncating ADC; one bin is one LSB wide within full scale.
export function quantizeAdc({vin,bits,fullScale=3.3}){
 if(!Number.isFinite(vin))throw new RangeError('Input voltage must be finite.');
 if(!Number.isInteger(bits)||bits<2||bits>12)throw new RangeError('Choose a whole-number resolution from 2 to 12 bits.');
 positive(fullScale,'Full-scale input');
 const levels=2**bits,maxCode=levels-1,lsb=fullScale/levels;
 if(lsb<2**-1022)throw new RangeError('Full-scale input is too small to represent its nominal bins.');
 let code,range='in';
 if(vin<0){code=0;range='below';}
 else if(vin>=fullScale){code=maxCode;range=vin===fullScale?'full-scale':'above';}
 else{
  code=Math.min(maxCode,Math.floor(vin/lsb));
  // Prevent a floating-point division rounded onto the next threshold from promoting the code.
  if(vin<code*lsb)code--;
  else if(code<maxCode&&vin>=(code+1)*lsb)code++;
 }
 return {code,binary:code.toString(2).padStart(bits,'0'),levels,maxCode,lsb,fullScale,range};
}

// A teaching model of magnetic detection, not the device's pin voltage.
export function hallDetection({magnitude,previous=false,operate=7,release=5.6}){
 nonnegative(magnitude,'Field magnitude');
 positive(operate,'Operate threshold');
 nonnegative(release,'Release threshold');
 if(release>=operate||typeof previous!=='boolean')throw new RangeError('Use ordered thresholds and a valid previous detection state.');
 if(magnitude>=operate)return true;
 if(magnitude<=release)return false;
 return previous;
}

export function hallExercise(){
 const operate=7,release=5.6;
 let previous=false;
 const samples=[0,6,8,6,5].map(magnitude=>{
  const detected=hallDetection({magnitude,previous,operate,release});
  const row={magnitude,previous,detected};
  previous=detected;
  return row;
 });
 return {operate,release,samples};
}

// Ideal active-high switch: one rehearsed press/release and repeatable contact bounce.
// A new edge at the filter deadline cancels the pending level before it can be accepted.
export function switchDebounce({bounceMs,stableMs}){
 nonnegative(bounceMs,'Bounce duration');nonnegative(stableMs,'Stable window');
 if(bounceMs>20||stableMs>30)throw new RangeError('Use 0–20 ms bounce and 0–30 ms stable window.');
 const durationMs=120;
 const bounce=bounceMs===0?[0]:[0,.125,.3,.55,1];
 const raw=[];
 for(const [start,level] of [[5,1],[65,0]]){
  bounce.forEach((offset,i)=>raw.push({time:start+offset*bounceMs,level:i%2?1-level:level}));
 }
 if(stableMs===0)return {durationMs,raw,filtered:raw.slice()};
 const filtered=[];
 let output=0,pending=null;
 function accept(){
  if(pending&&pending.level!==output){filtered.push(pending);output=pending.level;}
 }
 for(const edge of raw){
  if(pending&&pending.time<edge.time)accept();
  pending=edge.level===output?null:{time:edge.time+stableMs,level:edge.level};
 }
 if(pending&&pending.time<=durationMs)accept();
 return {durationMs,raw,filtered};
}
export function logicAt(edges,time){
 let level=0;
 for(const edge of edges){if(edge.time>time)break;level=edge.level;}
 return level;
}


const schmittSamples=Object.freeze([.4,.8,1.25,1.55,1.76,1.57,1.81,1.52,1.92,2.3,2.7,2.1,1.89,1.53,1.75,1.51,1.74,1.44,1,.4]);
export function schmittDemo({width}){
 nonnegative(width,'Hysteresis width');
 if(width>1.4)throw new RangeError('Use a hysteresis width from 0 to 1.4 V.');
 const center=1.65, upper=center+width/2, lower=center-width/2;
 const plain=[],filtered=[];
 let a=1,b=1;
 for(const [time,value] of schmittSamples.entries()){
  const nextA=value>=center?0:1;
  // At zero width the two thresholds collapse to the same single comparator.
  const nextB=width===0?nextA:(b===1&&value>=upper?0:b===0&&value<=lower?1:b);
  if(nextA!==a)plain.push({time,level:nextA});
  if(nextB!==b)filtered.push({time,level:nextB});
  a=nextA;b=nextB;
 }
 return {samples:schmittSamples,upper,lower,center,durationMs:schmittSamples.length-1,plain,filtered};
}

// Distances are integer hundredths of a millimetre; no rounded match decisions.
const vernierCases=Object.freeze({
 0:[1615,5], // Mitutoyo's 16 mm + 3 × 0.05 mm example
 1:[2328,2],
 2:[1000,5],
 3:[4195,5]
});
export function vernierReading({example}){
 if(!Number.isInteger(example)||!Object.hasOwn(vernierCases,example))throw new RangeError('Choose one of the four virtual examples.');
 const [reading,leastCount]=vernierCases[example];
 const whole=Math.floor(reading/100)*100;
 const intervals=100/leastCount;
 const spacing=100-leastCount;
 const ticks=Array.from({length:intervals+1},(_,i)=>reading+i*spacing);
 // At zero fine offset, the endpoint is a repeated zero alignment.
 const match=ticks.findIndex((tick,i)=>i<intervals&&tick%100===0);
 return {reading,whole,leastCount,intervals,ticks,match,alignment:ticks[match],fine:match*leastCount};
}

// Ideal current pulses; constants are teaching values, not LED/driver ratings.
export function pwmLedCurrent({dutyPercent}){
 if(!Number.isInteger(dutyPercent)||dutyPercent<0||dutyPercent>100)
  throw new RangeError('Choose a whole-number duty cycle from 0% to 100%.');
 const frequencyHz=200,periodMs=1000/frequencyHz,onCurrentMa=10;
 const onMs=periodMs*dutyPercent/100,avgCurrentMa=onCurrentMa*dutyPercent/100;
 const initial=dutyPercent===0?0:onCurrentMa;
 const edges=dutyPercent===0||dutyPercent===100?[]:[
  {time:onMs,value:0},{time:periodMs,value:onCurrentMa},{time:periodMs+onMs,value:0}
 ];
 return {frequencyHz,periodMs,onCurrentMa,onMs,offMs:periodMs-onMs,avgCurrentMa,initial,edges};
}

// An ideal 4–20 mA measurement and one simulated open connection, not fault thresholds.
export function currentLoop({processPercent,open}){
 if(!Number.isInteger(processPercent)||processPercent<0||processPercent>100||![0,1].includes(open))
  throw new RangeError('Choose a whole-number process value from 0% to 100% and a valid loop state.');
 const resistance=250,commandMa=4+16*processPercent/100;
 const currentMa=open?0:commandMa, voltage=currentMa*resistance/1000;
 return {resistance,commandMa,currentMa,voltage,readingPercent:open?null:processPercent};
}

// Ideal steady-state buck, restricted to a verified continuous-current teaching range.
export const buckDutyPresets=Object.freeze([.2,5/12,.5,.8]);
export function idealBuck({duty}){
 if(!Number.isFinite(duty)||duty<.2||duty>.8)throw new RangeError('Use duty between 20% and 80%.');
 const inputV=12,periodUs=10,inductanceUh=100,loadOhms=10;
 const outputV=inputV*duty,onUs=periodUs*duty,offUs=periodUs-onUs,averageA=outputV/loadOhms;
 const risePerUs=(inputV-outputV)/inductanceUh,fallPerUs=outputV/inductanceUh;
 const rippleA=risePerUs*onUs,valleyA=averageA-rippleA/2,peakA=averageA+rippleA/2;
 return {inputV,periodUs,inductanceUh,loadOhms,outputV,onUs,offUs,averageA,rippleA,valleyA,peakA,risePerUs,fallPerUs};
}
