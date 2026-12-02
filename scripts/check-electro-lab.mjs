import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as engine from '../public/electro/engine.mjs';
const read = name => readFileSync(new URL('../public/electro/'+name,import.meta.url),'utf8');
const registry=JSON.parse(read('registry.json'));
const lessons=JSON.parse(read('lessons.json'));
function run(id,inputs={},mode=0){const s=engine.calculatorSpec(id);return engine.calculate(id,s.fields.map(f=>f.key),s.fields.map(f=>inputs[f.key]??f.initial),mode)}
assert.equal(registry.filter(x=>x.tab==='CALCULATORS').length,31);
assert.equal(registry.filter(x=>x.tab==='PIN-OUTS').length,55);
assert.equal(registry.filter(x=>x.tab==='RESOURCES').length,21);
assert.equal(registry.filter(x=>x.tab==='PLUGINS').length,3);
assert.equal(lessons.length,7);
assert(lessons.every(l=>l.sections.every(([t,en,ta])=>t&&en&&/[\u0b80-\u0bff]/u.test(ta))));
assert.match(run(4,{v:'5',r:'1k',i:'',p:''}).text,/5 mA/);
assert.match(run(11).text,/Time constant: 1 s/);
assert.equal(run(4,{v:'garbage'}).ok,false);
assert.equal(engine.utility('transformer',['12','200','100']).text,'6 V');
assert.equal(engine.utility('scientific',['sqrt(16)+2^3']).text,'12');
assert.equal(engine.utility('scientific',['x + 2']).ok,false);
assert.equal(engine.utility('cable',['15','0','0.02','1']).ok,false);
assert.equal(engine.unitGroups().length,8);
assert.equal(engine.convert('Voltage','V','mV','2.5').text,'2500 mV');
assert.equal(engine.convert('Temperature','°C','K','-274').ok,false);
const baseline=process.argv[2];
if(baseline)for(const row of readFileSync(baseline,'utf8').trim().split('\n')){
 const [id,mode,ok,expected,n]=row.split('\t');
 const result=run(Number(id),{},Number(mode));
 assert.equal(result.ok,ok==='true',id+' mode '+mode);
 assert.equal(result.text.replaceAll('\n','\\n'),expected,id+' mode '+mode);
 assert.equal(result.plot.length,Number(n),id+' mode '+mode+' plot');
}
console.log('ELECTRO catalogue, Tamil sections, calculators, utilities and conversions passed.');
