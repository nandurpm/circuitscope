import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as engine from '../public/electro/engine.mjs';
import {PRACTICE_QUESTIONS} from '../public/electro/practice-questions.mjs';
import {createPracticeSession, gradePracticeAnswer, makePracticeDeck, parsePracticeAnswer} from '../public/electro/practice.mjs';
const read = name => readFileSync(new URL('../public/electro/'+name,import.meta.url),'utf8');
const registry=JSON.parse(read('registry.json'));
const lessons=JSON.parse(read('lessons.json'));
function run(id,inputs={},mode=0){const s=engine.calculatorSpec(id);return engine.calculate(id,s.fields.map(f=>f.key),s.fields.map(f=>inputs[f.key]??f.initial),mode)}
assert.equal(registry.filter(x=>x.tab==='CALCULATORS').length,31);
assert.equal(registry.filter(x=>x.tab==='PIN-OUTS').length,55);
assert.equal(registry.filter(x=>x.tab==='RESOURCES').length,21);
assert.equal(registry.filter(x=>x.tab==='PLUGINS').length,3);
const dataset = name => JSON.parse(read('reference-data/'+name+'.json'));
const pages=dataset('pages'), modules=dataset('modules'), components=dataset('components'), guides=dataset('component_guides');
const referenceIds=registry.filter(x=>x.screenType==='reference').map(x=>x.contentId);
assert.equal(referenceIds.length,76);
assert.equal(new Set(referenceIds).size,72);
for(const id of referenceIds){
 assert(Object.hasOwn(pages,id)&&pages[id].sections.length,'Missing reference: '+id);
 for(const section of pages[id].sections) assert(Array.isArray(section.headers)&&Array.isArray(section.rows)&&Array.isArray(section.diagrams),id);
}
const moduleIds=registry.filter(x=>x.screenType==='module').map(x=>x.contentId);
assert.equal(moduleIds.length,3);
for(const id of moduleIds) assert(Object.hasOwn(modules,id)&&modules[id].length,'Missing module: '+id);
assert.equal(components.length,98);
assert.equal(new Set(components.map(x=>x.id)).size,components.length);
for(const component of components) assert(Object.hasOwn(guides,component.family)&&guides[component.family].principle,'Missing guide: '+component.family);
assert.match(read('reference-data/LICENSE.txt'),/ElectroKit contributors/);
assert.equal(lessons.length,10);
assert.equal(new Set(lessons.map(lesson => lesson.id)).size, lessons.length);
const dcPairing = lessons.find(lesson => lesson.id === 'plc-dc-input-pairing');
const pairingCopy = dcPairing.sections[1][1];
assert.match(pairingCopy,/PNP \+ sinking and NPN \+ sourcing complete the DC loop/);
assert.match(pairingCopy,/PNP \+ sourcing and NPN \+ sinking do not/);
assert.match(pairingCopy,/actual module and input group mode/);
assert.equal(dcPairing.sources[0], 'https://cdn.automationdirect.com/static/manuals/c0userm/ch3.pdf#page=31');
const plcScaling = lessons.find(lesson => lesson.id === 'plc-analog-scaling');
assert.equal(plcScaling?.sections.length,4);
const scalingCopy = plcScaling.sections.map(([,en]) => en).join(' ');
for (const [raw, pressure] of [[13824,4],[20736,6],[27648,8]]) {
  assert.equal(raw / 27648 * 8, pressure);
  assert.match(scalingCopy,new RegExp(String(raw)));
  assert.match(scalingCopy,new RegExp(pressure+' bar'));
}
assert.match(scalingCopy,/30000 is above the rated endpoint/);
assert.match(scalingCopy,/zero word alone is not proof/);
const headroom = lessons.find(lesson => lesson.id === "opamp-headroom");
assert.equal(headroom?.sections.length,4);
assert(headroom.sections.every(([,en,ta]) => en.length > 30 && /[\u0b80-\u0bff]/u.test(ta)));
assert.equal(headroom.sources[0],"https://www.ti.com/lit/ds/symlink/lm358b.pdf#page=6");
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
// Energy Meter guide: compare the existing tools at fixed active power.
assert.match(run(21,{v:'400',kw:'2.4',pf:'0.8'},3).text,/Apparent power: 3 kVA[\s\S]*Active power: 2\.4 kW[\s\S]*Current: 4\.33013 A/);
assert.match(run(21,{v:'400',kw:'2.4',pf:'1'},3).text,/Apparent power: 2\.4 kVA[\s\S]*Active power: 2\.4 kW[\s\S]*Current: 3\.4641 A/);
assert.match(engine.utility('energy',['2400','0.5','0']).text,/Energy: 1\.2 kWh/);
assert.match(engine.utility('energy',['2400',String(1/3),'0']).text,/Energy: 0\.8 kWh/);
assert.match(engine.utility('energy',['1200',String(1/6),'0']).text,/Energy: 0\.2 kWh/);
const baseline=process.argv[2];
if(baseline)for(const row of readFileSync(baseline,'utf8').trim().split('\n')){
 const [id,mode,ok,expected,n]=row.split('\t');
 const result=run(Number(id),{},Number(mode));
 assert.equal(result.ok,ok==='true',id+' mode '+mode);
 assert.equal(result.text.replaceAll('\n','\\n'),expected,id+' mode '+mode);
 assert.equal(result.plot.length,Number(n),id+' mode '+mode+' plot');
}
console.log('ELECTRO catalogue, Tamil sections, calculators, utilities and conversions passed.');

const bank=PRACTICE_QUESTIONS;
assert(bank.length>=100);
assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
assert.equal(new Set(bank.map(q=>q.question.toLowerCase().replace(/\s+/g,' ').trim())).size,bank.length);
const byCategory=new Map();
for(const q of bank){
 for(const field of ['id','category','question','hint','explanation']) assert(typeof q[field]==='string'&&q[field].trim(),q.id+' '+field);
 assert.match(q.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
 assert(['beginner','intermediate'].includes(q.difficulty),q.id+' difficulty');
 assert(typeof q.unit==='string',q.id+' unit');
 assert(Number.isFinite(q.acceptedTolerance)&&q.acceptedTolerance>=0&&q.acceptedTolerance<=.1,q.id+' tolerance');
 byCategory.set(q.category,(byCategory.get(q.category)||0)+1);
 if(q.choices){
  assert(q.choices.length>=3&&new Set(q.choices).size===q.choices.length,q.id+' choices');
  assert(q.choices.includes(q.answer),q.id+' answer must match a choice');
  assert.equal(gradePracticeAnswer(q,q.choices.find(a=>a!==q.answer)).kind,'incorrect',q.id);
 }else assert(Number.isFinite(q.answer),q.id+' numeric answer');
 assert.equal(gradePracticeAnswer(q,q.answer).kind,'correct',q.id);
}
assert.equal(byCategory.size,19);
assert(Math.max(...byCategory.values())-Math.min(...byCategory.values())<=1);
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32}
const first=makePracticeDeck(bank,'',rng(2026)),second=makePracticeDeck(bank,'',rng(42));
assert.equal(new Set(first.map(q=>q.id)).size,bank.length);
assert.equal(new Set(first.slice(0,19).map(q=>q.category)).size,19);
assert.notDeepEqual(first.map(q=>q.id),second.map(q=>q.id));
assert.notEqual(makePracticeDeck(bank,first[0].id,rng(2026))[0].id,first[0].id);
const session=createPracticeSession(bank,rng(42)),seen=new Set();
assert.equal(session.read().attempted,0);
assert.equal(session.submit('').kind,'invalid');
assert.equal(session.read().attempted,0);
session.showHint();
assert.equal(session.read().hint,true);
session.setDraft('scratch');
assert.equal(session.read().draft,'scratch');
assert.equal(session.submit(session.read().question.answer).kind,'correct');
session.submit(session.read().question.answer);
assert.equal(session.read().attempted,1);
assert.equal(session.read().correct,1);
assert.equal(session.read().percent,100);
for(let i=0;i<bank.length;i++){
 const state=session.read();
 assert.equal(state.position,i+1);
 assert(!seen.has(state.question.id));
 if(i)assert(!state.hint && !state.draft && !state.result);
 seen.add(state.question.id);
 session.next();
 assert.notEqual(session.read().question.id,state.question.id);
}
assert.equal(session.read().position,1);
session.reset();
assert.equal(session.read().correct,0);
assert.equal(session.read().attempted,0);
assert.equal(session.read().position,1);
assert.equal(session.read().hint,false);
const numeric={answer:12,unit:'mA',acceptedTolerance:.03};
assert.equal(gradePracticeAnswer(numeric,'0.012 A').kind,'correct');
assert.equal(gradePracticeAnswer(numeric,'12mA').kind,'correct');
assert.equal(gradePracticeAnswer(numeric,'12000 μA').kind,'correct');
assert.equal(gradePracticeAnswer(numeric,'12.6 mA').kind,'almost');
assert.equal(gradePracticeAnswer(numeric,'10 mA').kind,'incorrect');
assert.equal(gradePracticeAnswer(numeric,'12 V').kind,'invalid');
assert.equal(gradePracticeAnswer(numeric,'12 cats').kind,'invalid');
assert.equal(gradePracticeAnswer(numeric,'12 + 4 mA').kind,'invalid');
assert.deepEqual(parsePracticeAnswer('1,000 Ω','kΩ'),{value:1});
assert.deepEqual(parsePracticeAnswer('500 nF','µF'),{value:.5});
assert.deepEqual(parsePracticeAnswer('90 min','hours'),{value:1.5});
assert.deepEqual(parsePracticeAnswer('1e3 mV','V'),{value:1});
assert.equal(gradePracticeAnswer({answer:.014,unit:'A',acceptedTolerance:.03},'0.020 A').kind,'incorrect');
console.log(bank.length+' unique practice questions across '+byCategory.size+' balanced topics; units, tolerance, shuffle, scoring, hints, and reset passed.');
