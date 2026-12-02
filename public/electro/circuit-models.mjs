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
