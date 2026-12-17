// Build only from checked-in, public CircuitScope pages and the data used to render them.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import profiles from '../data/component-profiles.mjs';
import {workbenchEntries} from '../public/electro/circuit-registry.mjs';
import {calculatorSpec} from '../public/electro/engine.mjs';
import {isCircuitScopeUrl} from '../public/assets/ask-search.mjs';

const SITE='https://circuitscope.pages.dev';
const PUBLIC=new URL('../public/', import.meta.url);
const read=path=>readFileSync(new URL(path,PUBLIC),'utf8');
const decode=value=>value.replace(/&(?:#[xX][0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gu,entity=>{
  if(entity.startsWith('&#')) {
    const hexadecimal=entity[2].toLowerCase()==='x';
    const point=Number.parseInt(entity.slice(hexadecimal?3:2,-1),hexadecimal?16:10);
    return Number.isSafeInteger(point)&&point<=0x10ffff&&!(point>=0xd800&&point<=0xdfff)?String.fromCodePoint(point):' ';
  }
  return ({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':' '})[entity];
});
function plain(s) {
  return decode(String(s??'').replace(/<[^>]*>/gu,' ')).replace(/\s+/gu,' ').trim();
}
function shorten(value, max=360) {
  const s=String(value??'').replace(/\s+/gu,' ').trim();
  if(s.length<=max)return s;
  const space=s.lastIndexOf(' ',max-1);
  return (space>max/2?s.slice(0,space):s.slice(0,max-1))+'…';
}
function paragraphs(html, language) {
  return [...html.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/gu)]
    .filter(([,attrs])=>language==='ta'?/\blang="ta"/u.test(attrs):!/\blang="ta"/u.test(attrs))
    .map(([, ,p])=>plain(p)).filter(Boolean);
}
function excerptPairs(en,ta) {
  return Array.from({length:Math.max(en.length,ta.length)},(_,i)=>({en:en[i],ta:ta[i]}));
}
function canonical(path) {
  const html=read(path.slice(1)+'index.html');
  const url=html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/u)?.[1];
  assert.equal(url,SITE+path,`Unexpected canonical URL for ${path}`);
  return html;
}
function indexedTitle(html,tag='h1') {
  const t=html.match(new RegExp('<'+tag+'\\b[^>]*>([\\s\\S]*?)<\\/'+tag+'>','u'))?.[1];
  return plain(t);
}
const entries=[];
const used=new Set();
function add({type,url,title,keywords,passages}) {
  assert.ok(isCircuitScopeUrl(url),`Unexpected route ${url}`);
  assert.ok(!used.has(url),`Duplicate route ${url}`);
  assert.ok(title&&title.length<=180,`Missing or oversized title at ${url}`);
  // Omit empty locale fields to keep the static download within budget.
  const content=passages.slice(0,8).map(p=>{
    const en=shorten(p.en), ta=shorten(p.ta);
    return {...(en?{en}:{}),...(ta?{ta}:{})};
  }).filter(p=>p.en||p.ta);
  assert.ok(content.length,`No excerpts for ${url}`);
  used.add(url);
  entries.push({type,url,title,keywords:shorten(keywords,1200),passages:content});
}

function componentRows() {
  for(const p of profiles) {
    const url=`/components/${p.id}/`, html=canonical(url);
    const body=plain(html);
    assert.ok(body.includes(plain(p.detail)) && body.includes(plain(p.tamil)),`Profile data differs from published page ${url}`);
    for (const t of [p.principle,p.use,p.identify,p.limits,p.safety].filter(Boolean))
      assert.ok(body.includes(plain(t)),`An excerpt is not on the published profile ${url}: ${t}`);
    add({type:'component',url,title:indexedTitle(html),keywords:[p.topic,p.sub,...p.aliases].join(' '),passages:[
      {en:p.detail+' '+p.principle,ta:p.tamil},
      {en:p.use}, {en:p.identify}, {en:p.limits}, {en:p.safety}
    ]});
  }
}
function labRows() {
  canonical('/electro/');
  const router=read('electro/lab.mjs');
  for(const route of ["'simulations'","'calculators'","'lessons'","entries.push(...workbenchEntries)"])
    assert.ok(router.includes(route),`Update the Ask index for changed ElectroLab routes: ${route}`);
  for(const s of workbenchEntries)
    add({type:'simulation',url:`/electro/#tools/simulations/${s.id}`,title:s.title,keywords:s.keywords,passages:[{en:s.description}]});
  const lessons=JSON.parse(read('electro/lessons.json'));
  for(const l of lessons)
    add({type:'lesson',url:`/electro/#learn/lessons/${l.id}`,title:l.title,
      keywords:l.sections.map(s=>s[0]).join(' '),passages:l.sections.map(([,en,ta])=>({en,ta}))});
  const registry=JSON.parse(read('electro/registry.json'));
  for(const item of registry.filter(x=>x.tab==='CALCULATORS'&&x.screenType==='calculator')) {
    const spec=calculatorSpec(Number(item.id.slice(1)));
    const aliases={c4:'ohm law ஓம் விதி ஓமின் விதி',c7:'மின்னழுத்தப் பிரிப்பான்',c13:'எல்இடி மின்தடை',c19:'மின்னழுத்த வீழ்ச்சி'};
    add({type:'calculator',url:`/electro/#tools/calculators/${item.id}`,title:item.title,
      keywords:'calculator '+(aliases[item.id]??'')+' '+spec.fields.map(f=>f.label).join(' ')+' '+spec.modes.join(' '),passages:[{en:spec.formula}]});
  }

  const contactorUrl='/electro/contactor/', contactor=canonical(contactorUrl);
  const contactorBody=contactor.split('<h1>')[1]?.split('<h2')[0]??'';
  add({type:'simulation',url:contactorUrl,title:indexedTitle(contactor),
    keywords:'contactor latch holding coil overload stop start state contact துணைத் தொடர்பு சுருள் கான்டாக்டர் simulation',
    passages:excerptPairs(paragraphs(contactorBody,'en'),paragraphs(contactorBody,'ta'))});
  const pcbUrl='/electro/pcb/', pcb=canonical(pcbUrl);
  const pcbIntro=pcb.split('<h1>')[1]?.split('<h2')[0]??'';
  add({type:'lesson',url:pcbUrl,title:indexedTitle(pcb),keywords:'printed circuit board arduino surface mount through hole pcb பலகை',
    passages:excerptPairs(paragraphs(pcbIntro,'en'),paragraphs(pcbIntro,'ta'))});
  const partId='part-identification', partMarker='id="'+partId+'"';
  assert.equal(pcb.split(partMarker).length,2,'Expected exactly one PCB identification anchor');
  const partIntro=pcb.slice(pcb.indexOf(partMarker)).split(/<figure\b|<\/section>/u,1)[0];
  const en=paragraphs(partIntro,'en'), ta=paragraphs(partIntro,'ta');
  assert.equal(en.length,1,'Expected one English PCB identification introduction');
  assert.equal(ta.length,1,'Expected one Tamil PCB identification introduction');
  add({type:'lesson',url:pcbUrl+'#'+partId,title:indexedTitle(partIntro,'h2'),
    keywords:'pcb parts part identification smd resistor marking 103 bill of materials bom reference designator கூறு அடையாளம் பலகைக் குறியீடு பாகப் பட்டியல்',
    passages:excerptPairs(en,ta)});
  for(const [id,keywords] of [
    ['solder-inspection','pcb solder inspection cracked joint tombstone jumper defect சால்டர் குறைபாடு ஆய்வு'],
    ['decoupling-layout','pcb capacitor decoupling loop current grounding layout return path மின்தேக்கி திரும்பும் பாதை'],
    ['ferrite-bead-impedance','pcb ferrite bead exercise dc drop 14 mV 100 MHz DCR resonance ஃபெரைட் பீட் மின்னழுத்த வீழ்ச்சி']
  ]) {
    const marker='id="'+id+'"', start=pcb.indexOf(marker);
    assert.ok(start>=0,`Missing PCB lesson anchor ${id}`);
    const block=pcb.slice(start).split(/<\/section>/u,1)[0];
    add({type:'lesson',url:pcbUrl+'#'+id,title:indexedTitle(block,'h2'),keywords,
      passages:excerptPairs(paragraphs(block,'en'),paragraphs(block,'ta'))});
  }
}

function fieldNotes() {
  for(const dir of readdirSync(new URL('notes/',PUBLIC),{withFileTypes:true}).filter(e=>e.isDirectory())) {
    const url=`/notes/${dir.name}/`, html=canonical(url);
    const en=[...html.matchAll(/<section class="detail-section">([\s\S]*?)<\/section>/gu)].flatMap(([,block])=>paragraphs(block,'en'));
    const taBlock=html.match(/<section\b[^>]*\bid="tamil"[^>]*>([\s\S]*?)<\/section>/u)?.[1]??'';
    const ta=paragraphs(taBlock,'en'); // These paragraphs inherit the containing Tamil section.
    const lead=plain(html.match(/<p class="lead">([\s\S]*?)<\/p>/u)?.[1]);
    const description=plain(html.match(/<meta name="description" content="([^"]+)"/u)?.[1]);
    const subtitle=plain(html.match(/<p class="sub" lang="ta">([\s\S]*?)<\/p>/u)?.[1]);
    add({type:'field-note',url,title:indexedTitle(html),keywords:subtitle+' '+description,
      passages:[{en:lead||description,ta:subtitle},...excerptPairs(en,ta)]});
  }
}

componentRows();
labRows();
fieldNotes();
entries.sort((a,b)=>a.url<b.url?-1:a.url>b.url?1:0);
const raw=JSON.stringify({version:1,entries})+'\n';
assert.ok(Buffer.byteLength(raw)<200000,`Static search index too large: ${Buffer.byteLength(raw)} bytes`);
const path=fileURLToPath(new URL('assets/ask-index.json',PUBLIC));
if(process.argv.includes('--check')) assert.equal(readFileSync(path,'utf8'),raw,'Ask search index is stale; run node scripts/build-ask-index.mjs');
else writeFileSync(path,raw);
console.log(`Ask search: ${entries.length} published routes, ${Buffer.byteLength(raw)} bytes (${process.argv.includes('--check')?'verified':'generated'}).`);
