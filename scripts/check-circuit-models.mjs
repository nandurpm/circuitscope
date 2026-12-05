import assert from 'node:assert/strict';
import {divider,rcStep,bridgeAt,bridgeSmoothing,halfWaveAt,quantizeAdc,hBridgeState,schmittDemo,hallDetection,hallExercise,switchDebounce,logicAt,vernierReading,pwmLedCurrent,currentLoop,idealBuck,buckDutyPresets} from '../public/electro/circuit-models.mjs';
const near=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<=eps,`${a} != ${b}`);
const d={vin:3,rTop:10_000,rBottom:10_000,load:null};
near(divider(d).voltage,1.5);near(divider(d).loadCurrent,0);
const loaded=divider({...d,load:10_000});
near(loaded.effective,5000);near(loaded.voltage,1);near(loaded.current,.0002);near(loaded.loadCurrent,.0001);
near(loaded.current,loaded.loadCurrent+loaded.voltage/d.rBottom);near(divider({...d,vin:0}).voltage,0);
assert.throws(()=>divider({...d,load:0}),RangeError);
const c={vin:5,resistance:10000,capacitance:100e-6,time:1,mode:'charge'};
near(rcStep(c).tau,1);near(rcStep(c).voltage,3.1606027941);
near(rcStep({...c,mode:'discharge'}).voltage,1.8393972059);
near(rcStep({...c,mode:'discharge',time:0}).current,-.0005);
near(rcStep({...c,time:0}).voltage,0);
near(rcStep({...c,capacitance:200e-6,time:2}).voltage,3.1606027941);
assert.throws(()=>rcStep({...c,time:-1}),RangeError);
assert.throws(()=>rcStep({...c,capacitance:0}),RangeError);
assert.throws(()=>rcStep({...c,mode:'invalid'}),RangeError);
const b={peak:5,frequency:50,drop:.7,resistance:1000,time:.005};
near(bridgeAt(b).voltage,3.6);near(bridgeAt(b).current,.0036);near(bridgeAt(b).input,5);
near(bridgeAt({...b,time:.015}).input,-5);near(bridgeAt({...b,time:.015}).voltage,3.6);
near(bridgeAt({...b,time:0}).voltage,0);near(bridgeAt({...b,peak:1}).peakOut,0);
near(bridgeAt({...b,drop:0}).peakOut,5);near(bridgeAt(b).frequencyOut,100);
assert.throws(()=>bridgeAt({...b,frequency:0}),RangeError);
// Independent fixtures use a 5 µs time step from a discharged capacitor,
// measuring 1.18–1.20 s after the transient. The steady-state sweep samples
// one period and should agree within 1 mV despite the different method.
const zeroC=bridgeSmoothing({...b,capacitance:0});
const smallC=bridgeSmoothing({...b,capacitance:10e-6});
const largeC=bridgeSmoothing({...b,capacitance:100e-6});
near(zeroC.ripple,3.6);near(zeroC.minimum,0);
near(smallC.ripple,1.787113,0.001);near(largeC.ripple,0.304697,0.001);
assert.ok(largeC.minimum>smallC.minimum);
for(const f of [zeroC,smallC,largeC]){
 near(f.peakOut,3.6);near(f.period,.01);near(f.frequencyOut,100);
 for(const phase of [0,.1,.25,.5,.8,1]){
  const expected=bridgeAt({...b,time:b.time+phase*f.period}).voltage;
  const {raw,filtered}=f.atPhase(phase);
  near(raw,expected);assert.ok(filtered>=raw&&filtered<=f.peakOut);
  if(f===zeroC)near(filtered,expected);
 }
 assert.deepEqual(f.atPhase(0),f.atPhase(1));
}
near(bridgeSmoothing({...b,capacitance:100e-6,peak:1}).ripple,0);
assert.throws(()=>bridgeSmoothing({...b,capacitance:-1}),RangeError);
assert.throws(()=>bridgeSmoothing({...b,capacitance:Infinity}),RangeError);
assert.throws(()=>largeC.atPhase(1.1),RangeError);
console.log('Bridge smoothing: independent ripple fixtures, baseline, period, no conduction and invalid values passed.');

const half=halfWaveAt(b);
near(half.input,5);near(half.voltage,4.3);near(half.peakOut,4.3);near(half.current,.0043);
near(half.frequencyOut,50);near(halfWaveAt({...b,time:.015}).input,-5);
near(halfWaveAt({...b,time:.015}).voltage,0);near(halfWaveAt({...b,time:.025}).voltage,4.3);
near(halfWaveAt({...b,peak:.7}).voltage,0);near(halfWaveAt({...b,drop:0}).voltage,5);
near(halfWaveAt({...b,resistance:2000}).current,.00215);
assert.throws(()=>halfWaveAt({...b,frequency:0}),RangeError);
assert.throws(()=>halfWaveAt({...b,resistance:0}),RangeError);
assert.throws(()=>halfWaveAt({...b,drop:-1}),RangeError);
const sw=switchDebounce({bounceMs:8,stableMs:12});
assert.equal(sw.durationMs,120);
assert.equal(sw.raw.length,10);
assert.deepEqual(sw.filtered,[{time:25,level:1},{time:85,level:0}]);
assert.equal(logicAt(sw.raw,15),1);
assert.equal(logicAt(sw.filtered,15),0);
assert.equal(logicAt(sw.filtered,25),1);
assert.equal(logicAt(sw.filtered,85),0);
const bypass=switchDebounce({bounceMs:8,stableMs:0});
assert.deepEqual(bypass.filtered,bypass.raw);
const clean=switchDebounce({bounceMs:0,stableMs:12});
assert.deepEqual(clean.raw,[{time:5,level:1},{time:65,level:0}]);
assert.deepEqual(clean.filtered,[{time:17,level:1},{time:77,level:0}]);
const tie=switchDebounce({bounceMs:8,stableMs:1});
assert.equal(tie.filtered[0].time,8.4); // competing raw edge at 6 ms wins over acceptance
assert.equal(switchDebounce({bounceMs:8,stableMs:.5}).filtered.length,10);
assert.deepEqual(switchDebounce({bounceMs:20,stableMs:30}).filtered,[{time:55,level:1},{time:115,level:0}]);
assert.throws(()=>switchDebounce({bounceMs:NaN,stableMs:12}),RangeError);
assert.throws(()=>switchDebounce({bounceMs:8,stableMs:-1}),RangeError);
assert.throws(()=>switchDebounce({bounceMs:21,stableMs:12}),RangeError);
assert.throws(()=>switchDebounce({bounceMs:8,stableMs:31}),RangeError);
console.log('Independent loaded-divider, RC step, full-wave bridge, half-wave rectifier and switch debounce cases passed.');

const hysteresis=schmittDemo({width:.7});
near(hysteresis.upper,2);near(hysteresis.lower,1.3);
assert.equal(hysteresis.durationMs,19);
assert.equal(hysteresis.plain.length,10);
assert.deepEqual(hysteresis.filtered,[{time:9,level:0},{time:18,level:1}]);
const withoutHysteresis=schmittDemo({width:0});
assert.deepEqual(withoutHysteresis.filtered,withoutHysteresis.plain);
assert.deepEqual(schmittDemo({width:1.4}).filtered,[{time:10,level:0},{time:19,level:1}]);
assert.throws(()=>schmittDemo({width:1.41}),RangeError);
assert.throws(()=>schmittDemo({width:-.01}),RangeError);
assert.throws(()=>schmittDemo({width:NaN}),RangeError);
console.log('Schmitt hysteresis sample transitions and edge cases passed.');

const hall=hallExercise();
assert.equal(hall.operate,7);near(hall.release,5.6);
assert.deepEqual(hall.samples.map(({magnitude})=>magnitude),[0,6,8,6,5]);
assert.deepEqual(hall.samples.map(({detected})=>detected),[false,false,true,true,false]);
assert.deepEqual(hall.samples.map(({previous})=>previous),[false,false,false,true,true]);
assert.equal(hallDetection({magnitude:7,previous:false}),true);
assert.equal(hallDetection({magnitude:5.6,previous:true}),false);
assert.equal(hallDetection({magnitude:6,previous:false}),false);
assert.equal(hallDetection({magnitude:6,previous:true}),true);
assert.equal(hallDetection({magnitude:8,previous:false}),true);
assert.equal(hallDetection({magnitude:0,previous:true}),false);
assert.throws(()=>hallDetection({magnitude:-6}),RangeError);
assert.throws(()=>hallDetection({magnitude:NaN}),RangeError);
assert.throws(()=>hallDetection({magnitude:6,previous:1}),RangeError);
assert.throws(()=>hallDetection({magnitude:6,operate:5,release:6}),RangeError);
console.log('Hall hysteresis: preset sequence, both histories at 6 mT, exact model thresholds and invalid inputs passed.');

const adc=(vin,bits,fullScale=3.3)=>quantizeAdc({vin,bits,fullScale});
near(adc(1.3,4).lsb,.20625);
assert.equal(adc(1.3,4).levels,16);
assert.equal(adc(1.3,4).code,6);
assert.equal(adc(1.3,4).binary,'0110');
assert.equal(adc(1.35,4).code,6);
assert.equal(adc(1.45,4).code,7);
assert.equal(adc(1.3,8).code,100);
assert.equal(adc(1.35,8).code,104);
assert.equal(adc(1,2,4).code,1);
assert.equal(adc(0,4).range,'in');
assert.equal(adc(0,4).code,0);
assert.equal(adc(-.1,12).range,'below');
assert.equal(adc(-.1,12).binary,'000000000000');
assert.equal(adc(3.3,12).range,'full-scale');
assert.equal(adc(3.3,12).binary,'111111111111');
assert.equal(adc(3.4,12).range,'above');
assert.equal(adc(3.4,12).code,4095);
const float64=new DataView(new ArrayBuffer(8));
function justBelow(n){
 float64.setFloat64(0,n);
 float64.setBigUint64(0,float64.getBigUint64(0)-1n);
 return float64.getFloat64(0);
}
for(const fs of [1.25,3.3,5]){
 const lsb=adc(0,12,fs).lsb;
 for(let i=1;i<4096;i++){
  const threshold=i*lsb;
  assert.equal(adc(threshold,12,fs).code,i);
  assert.equal(adc(justBelow(threshold),12,fs).code,i-1);
 }
 assert.equal(adc(justBelow(fs),12,fs).code,4095);
}
assert.throws(()=>adc(NaN,4),RangeError);
assert.throws(()=>adc(Infinity,4),RangeError);
for(const bits of [1,4.5,13])assert.throws(()=>adc(1,bits),RangeError);
for(const fs of [0,-1,NaN])assert.throws(()=>adc(1,4,fs),RangeError);
console.log('ADC quantization: code bins, both endpoints, clipping and 24,570 boundary decisions passed.');

const bridgeStates=[0,1,2,3].map(i=>hBridgeState({in1:i>>1,in2:i%2}));
assert.deepEqual(bridgeStates,[
 {out1:'Z',out2:'Z',mode:'Coast',differential:null},
 {out1:'L',out2:'H',mode:'Reverse request',differential:-5},
 {out1:'H',out2:'L',mode:'Forward request',differential:5},
 {out1:'L',out2:'L',mode:'Brake',differential:0}
]);
assert.equal(hBridgeState({in1:1,in2:0,supply:3.3}).differential,3.3);
assert.equal(hBridgeState({in1:0,in2:1,supply:3.3}).differential,-3.3);
for(const input of [null,NaN,.5,2,'1'])assert.throws(()=>hBridgeState({in1:input,in2:0}),RangeError);
assert.throws(()=>hBridgeState({in1:0,in2:-1}),RangeError);
assert.throws(()=>hBridgeState({in1:1,in2:1,supply:0}),RangeError);
console.log('H-bridge logic: all four output states, differential sign, undriven coast, and invalid inputs passed.');

for(const [example,reading,whole,leastCount,match,alignment] of [
 [0,1615,1600,5,3,1900],[1,2328,2300,2,14,3700],[2,1000,1000,5,0,1000],[3,4195,4100,5,19,6000]
]){
 const r=vernierReading({example});
 assert.deepEqual([r.reading,r.whole,r.leastCount,r.match,r.alignment],[reading,whole,leastCount,match,alignment]);
 assert.equal(r.reading,r.whole+r.fine);
 assert.equal(r.ticks.filter(t=>t%100===0).length,example===2?2:1);
 assert.equal(r.ticks.length,r.intervals+1);
 assert.equal(r.ticks[1]-r.ticks[0],100-leastCount);
}
for(const example of [-1,4,1.5,'1',undefined,NaN])assert.throws(()=>vernierReading({example}),RangeError);
console.log('Four virtual vernier readings, physical mark alignment, duplicate zero endpoint and invalid presets passed.');

for(const [dutyPercent,onMs,current] of [[0,0,0],[25,1.25,2.5],[50,2.5,5],[75,3.75,7.5],[100,5,10]]){
 const r=pwmLedCurrent({dutyPercent});
 assert.deepEqual([r.frequencyHz,r.periodMs,r.onCurrentMa,r.onMs,r.avgCurrentMa],[200,5,10,onMs,current]);
 if(dutyPercent===0||dutyPercent===100)assert.deepEqual(r.edges,[]);
}
for(let dutyPercent=0;dutyPercent<=100;dutyPercent++){
 const r=pwmLedCurrent({dutyPercent});
 let previous=0,current=r.initial,total=0;
 for(const {time,value} of [...r.edges,{time:2*r.periodMs,value:0}]){
  assert(time>=previous);
  total+=(time-previous)*current;
  previous=time;current=value;
 }
 near(total/(2*r.periodMs),r.avgCurrentMa);
 near(r.onMs+r.offMs,r.periodMs);
}
for(const dutyPercent of [-1,101,50.5,'50',NaN,Infinity,undefined])assert.throws(()=>pwmLedCurrent({dutyPercent}),RangeError);
console.log('PWM LED: three teaching values, zero/full output, all 101 waveform averages and invalid ranges passed.');

for(const open of [0,1]){
 for(let processPercent=0;processPercent<=100;processPercent++){
  const r=currentLoop({processPercent,open});
  near(r.commandMa,4+.16*processPercent);
  near(r.currentMa,open?0:4+.16*processPercent);
  assert.equal(r.resistance,250);
  near(r.voltage,open?0:1+.04*processPercent);
  assert.equal(r.readingPercent,open?null:processPercent);
 }
}
for (const processPercent of [-1,101,.5,NaN,Infinity,'50']) assert.throws(()=>currentLoop({processPercent,open:0}),RangeError);
for (const open of [2,NaN,false,undefined]) assert.throws(()=>currentLoop({processPercent:50,open}),RangeError);
console.log('Ideal current loop: 202 process/topology combinations, valid zero versus open loop, and invalid inputs passed.');

const buckFixtures=[[.2,2.4,2,.192,.144,.336],[5/12,5,25/6,7/24,17/48,31/48],[.5,6,5,.3,.45,.75],[.8,9.6,8,.192,.864,1.056]];
for(const [i,[d,v,t,ripple,low,high]] of buckFixtures.entries()){
 assert.equal(buckDutyPresets[i],d);
 const m=idealBuck({duty:d});
 for(const [actual,expected] of [[m.outputV,v],[m.onUs,t],[m.rippleA,ripple],[m.valleyA,low],[m.peakA,high]])near(actual,expected);
}
let prior=0,minValley=Infinity;
for(let i=200;i<=800;i++){
 const m=idealBuck({duty:i/1000});
 assert.ok(m.outputV>prior);
 near(m.risePerUs*m.onUs,m.fallPerUs*m.offUs);
 near(m.peakA-m.fallPerUs*m.offUs,m.valleyA);
 near((m.valleyA+m.peakA)/2,m.outputV/10);
 minValley=Math.min(minValley,m.valleyA);
 prior=m.outputV;
}
near(minValley,.144);
for(const duty of [NaN,Infinity,.1999,.8001,'0.5',null])assert.throws(()=>idealBuck({duty}),RangeError);
console.log('Ideal buck: 601 continuous-current cases, four fixtures, voltage monotonicity and cycle closure passed.');
