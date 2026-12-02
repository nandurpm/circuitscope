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

export function halfWaveAt({peak,frequency,drop,resistance,time}){
 nonnegative(peak,'Input peak');positive(frequency,'Frequency');nonnegative(drop,'Forward voltage drop');
 positive(resistance,'Load resistance');nonnegative(time,'Time');
 const input=peak*Math.sin(2*Math.PI*frequency*time),voltage=Math.max(0,input-drop);
 return {input,voltage,current:voltage/resistance,peakOut:Math.max(0,peak-drop),frequencyOut:frequency};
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
