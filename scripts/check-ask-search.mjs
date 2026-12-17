import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {isCircuitScopeUrl, searchCircuitScope, SEARCH_INDEX_PATH} from '../public/assets/ask-search.mjs';

const pub=new URL('../public/',import.meta.url);
const read=path=>readFileSync(new URL(path,pub),'utf8');
const index=JSON.parse(read(SEARCH_INDEX_PATH.slice(1)));
const hits=(q,options)=>searchCircuitScope(index,q,options);
const urls=(q,options)=>hits(q,options).map(p=>p.url);
const clear=index.entries.map(e=>e.url);
const staticBase='https://circuitscope.pages.dev';

const sourceCheck=spawnSync(process.execPath,[new URL('./build-ask-index.mjs',import.meta.url).pathname,'--check'],{encoding:'utf8'});
assert.equal(sourceCheck.status,0,sourceCheck.stderr || sourceCheck.stdout);
assert.ok(index.entries.length>=100);
assert.equal(new Set(clear).size,clear.length);
const declaredSitemap=read('sitemap.xml');
for (const entry of index.entries) {
  assert.ok(isCircuitScopeUrl(entry.url),entry.url);
  const target=new URL(entry.url,staticBase);
  assert.equal(target.origin,staticBase);
  const location=read(target.pathname.slice(1)+'index.html');
  if(!entry.url.startsWith('/electro/#')) {
    assert.ok(location.includes('<link rel="canonical" href="'+staticBase+target.pathname+'"'),entry.url);
    if(target.hash)assert.ok(location.includes('id="'+target.hash.slice(1)+'"'),entry.url);
    assert.ok(declaredSitemap.includes(staticBase+target.pathname),entry.url);
  }
  for(const p of entry.passages) {
    assert.ok(p.en || p.ta);
    for(const excerpt of Object.values(p))assert.ok(typeof excerpt==='string' && excerpt.length>0 && excerpt.length<=360);
  }
}
for(const candidate of [
  'javascript:alert(1)','https://circuitscope.pages.dev/components/led/','//other.com/components/led/','/electro/../other/',
  '/components/%2e%2e/','/components/led/?x=bad','/electro/#tools/simulations/x;y','/electro/pcb/#bad',
  '/electro/#tools/pinouts/p1','/components/led/\n','/components/LED/',null,{}
]) assert.equal(isCircuitScopeUrl(candidate),false,String(candidate));

const comparison=hits('What’s the difference between RCCB and RCBO?');
assert.deepEqual(comparison.slice(0,2).map(e=>e.url).sort(),['/components/rcbo/','/components/rccb/']);
assert.match(comparison.find(e=>e.url.endsWith('/rccb/')).excerpt,/no integral overcurrent protection/u);
assert.match(comparison.find(e=>e.url.endsWith('/rcbo/')).excerpt,/overload and short-circuit protection/u);
assert.equal(urls('loaded voltage divider simulation')[0],'/electro/#tools/simulations/loaded-divider');
assert.equal(urls('Switch bounce and debounce')[0],'/electro/#tools/simulations/switch-debounce');
for (const q of ['PCB part identification','PCB markings and bill of materials','கூறு அடையாளம் பாகப் பட்டியல்'])
  assert.equal(urls(q)[0],'/electro/pcb/#part-identification');
for(const query of ['panel selector switch','XB5AD33','நிலைத் தேர்வு சுவிட்ச்'])
  assert.equal(urls(query)[0],'/components/selector-switch/');
assert.match(hits('நிலைத் தேர்வு சுவிட்ச்')[0].excerpt,/\p{Script=Tamil}/u);
assert.equal(urls('type k thermocouple')[0],'/components/thermocouple/');
assert.equal(urls('PCB solder inspection')[0],'/electro/pcb/#solder-inspection');
assert.equal(urls('PCB decoupling return path')[0],'/electro/pcb/#decoupling-layout');
assert.equal(urls('எஸ்கலேட்டரை நிறுத்தும் பாதுகாப்புச் சுவிட்சுகள்')[0],'/notes/escalator-safety-switches/');
assert.equal(urls('ஓம் விதி')[0],'/electro/#tools/calculators/c4');
assert.ok(hits('மின்தேக்கி எப்படி வேலை செய்கிறது?')[0].url==='/components/capacitor/');
assert.match(hits('மின்தேக்கி எப்படி வேலை செய்கிறது?')[0].excerpt,/\p{Script=Tamil}/u);
assert.equal(urls('ஃப்ளைபேக் டையோடு')[0],'/notes/flyback-diode/');
assert.ok(urls('multimeter')[0].startsWith('/components')&&urls('multimeter').includes('/electro/#learn/lessons/multimeter'));
assert.equal(hits('voltage',{limit:100}).length,8);
assert.equal(hits('RCCB vs RCBO',1).length,1);
for(const q of ['','   ','how is it','unicorn bananas spaghetti','இரண்டாம் ஷிப்ட்','meaning of life','no-match-123','A'.repeat(501),null])
  assert.deepEqual(hits(q),[],String(q));
assert.deepEqual(searchCircuitScope({version:2,entries:[]},'RCCB'),[]);
assert.deepEqual(searchCircuitScope({version:1,entries:[{type:{toString:12},url:'/components/rccb/',title:'RCCB',passages:[{en:'x'}]}]},'RCCB'),[]);

const original=globalThis.fetch;
globalThis.fetch=()=>{throw Error('Network is disabled');};
try { assert.equal(urls('Hall sensor hysteresis')[0],'/electro/#tools/simulations/hall-hysteresis'); }
finally { globalThis.fetch=original; }
console.log(`Ask static search: ${clear.length} real destinations, deterministic index, English/Tamil, compare excerpts, bounded offline search and invalid links passed.`);
