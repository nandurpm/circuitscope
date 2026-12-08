import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import rows from '../data/component-profiles.mjs';
const get = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const exists = path => existsSync(new URL('../'+path,import.meta.url));
const inventory = JSON.parse(get('data/component-inventory.json'));
assert.equal(inventory.categories.length,14);
assert.equal(inventory.categories.reduce((n,c)=>n+c.topics.length,0),360);
assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
const expectedLicenses = new Map([
 ['Public domain','https://creativecommons.org/publicdomain/mark/1.0/'],
 ['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
 ['CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'],
 ['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/'],
 ['CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/'],
 ['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
]);
const expectedZener = rows.find(r=>r.id==='zener-diode');
assert.deepEqual(expectedZener?.photo.license,['CC BY 2.0','https://creativecommons.org/licenses/by/2.0/']);
assert.match(expectedZener.photo.credit,/Windell Oskay/);
const index=get('public/components/index.html');
const sitemap=get('public/sitemap.xml');
for(const r of rows){
 assert.match(r.id,/^[a-z][a-z0-9-]*$/);
 const memberships=[r.category,...(r.additionalCategories??[])];
 assert.equal(new Set(memberships).size,memberships.length,r.id);
 for(const category of memberships)assert.ok(inventory.categories.find(c=>c.id===category)?.topics.includes(r.topic),r.topic+' category '+category);
 assert.match(r.tamil,/\p{Script=Tamil}/u);
 assert.match(r.ref[1],/^https:\/\//);
 if(r.id==='esp32'){
  assert.equal(r.photo.url,'https://github.com/espressif/esp-dev-kits/blob/7f8b1c1334db243f284bcae0b4d46762dfbc4095/docs/_static/esp32-s3-devkitc-1/esp32-s3-devkitc-1-v1.1-isometric.png');
  assert.deepEqual([r.photo.credit,r.photo.license[0]],['Espressif Systems','CC BY-SA 4.0']);
  assert.ok(inventory.additional.includes(r.supplement.topic));
  assert.match(r.supplement.en,/16 MB flash, 8 MB PSRAM/);
  assert.match(r.supplement.ta,/\p{Script=Tamil}/u);
  assert.match(r.supplement.ref[1],/^https:\/\/docs\.espressif\.com\/.*#ordering-information$/);
 }else assert.match(r.photo.url,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
 assert.ok(r.photo.credit&&r.photo.license.length===2&&r.photo.alt);
 assert.ok(expectedLicenses.has(r.photo.license[0]),r.id);
 assert.equal(r.photo.license[1],expectedLicenses.get(r.photo.license[0]),r.id);
 assert.ok(get('public/components/'+r.id+'/index.html').includes('href="'+r.photo.license[1]+'"'),r.id);
 for(const sign of ['','-card'])assert.ok(exists('public/components/photos/'+r.id+sign+'.webp'));
 assert.ok(index.includes('href="/components/'+r.id+'/'));
 assert.ok(sitemap.includes('/components/'+r.id+'/</loc>'));
 assert.match(get('public/components/'+r.id+'/index.html'),/Real photograph.*Original.*WebP/);
 for(const x of r.related)assert.ok(x!==r.id&&rows.some(t=>t.id===x));
}
for(const nav of ['public/index.html','public/electro/index.html']) assert.ok(get(nav).includes('href="/components/">Component Library'));
assert.equal(new Set(rows.map(x=>x.photo.url)).size,rows.length);
const labSource=get('public/electro/circuit-registry.mjs');
const found=new Set();
for(const r of rows){
 const page=get('public/components/'+r.id+'/index.html');
 for(const [,id] of page.matchAll(/href="\/electro\/#tools\/simulations\/([a-z-]+)"/g)){
  assert.ok(labSource.includes("id:'"+id+"'"),id);
  found.add(id);
 }
}
assert.deepEqual([...found].sort(),['adc-quantization','bridge-rectifier','buck-converter','current-loop','h-bridge-logic','half-wave-rectifier','hall-hysteresis','loaded-divider','pwm-led-dimming','rc-step','schmitt-hysteresis','switch-debounce','vernier-caliper']);
assert.match(index,/data-compare-preset="vernier-caliper micrometer feeler-gauge"/);
for (const [id,creator,license] of [['digital-multimeter','Whiteknight','CC BY-SA 4.0'],['clamp-meter','Shriram','CC BY-SA 3.0'],['oscilloscope','Draconichiaro','CC BY-SA 4.0']]) {
 const photo=rows.find(r=>r.id===id).photo;
 assert.deepEqual([photo.credit,photo.license[0]],[creator,license]);
}
assert.match(get('public/components/digital-multimeter/index.html'),/href="\/electro\/#learn\/lessons\/multimeter"/);
assert.match(index,/data-compare-preset="digital-multimeter clamp-meter oscilloscope"/);
assert.match(index,/data-compare-preset="ldr ntc-thermistor potentiometer"/);
assert.match(index,/data-compare-preset="mcb rccb rcbo"/);
assert.deepEqual(rows.find(r=>r.id==='crystal-oscillator').photo.license,['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/']);
assert.match(index,/data-compare-preset="timer-555 schmitt-trigger crystal-oscillator"/);
assert.equal(rows.find(r=>r.id==='timer-555').photo.credit,'Swift.Hg');
assert.equal(rows.find(r=>r.id==='schmitt-trigger').photo.credit,'© Raimond Spekking (via Wikimedia Commons)');
for(const [id,credit,license] of [['schottky-diode','Steffen Maisch','Public domain'],['photodiode','Dantor','CC BY-SA 3.0'],['varistor','Soumyapatra13','CC BY-SA 4.0']]){
 const {photo}=rows.find(r=>r.id===id);
 assert.deepEqual([photo.credit,photo.license[0]],[credit,license]);
}
assert.match(index,/data-compare-preset="diode schottky-diode zener-diode"/);
assert.match(index,/data-compare-preset="operational-amplifier comparator"/);
assert.deepEqual(rows.filter(r=>['operational-amplifier','comparator'].includes(r.id)).map(r=>[r.topic,r.category,r.photo.license[0]]),[
 ['Operational Amplifier',2,'CC0 1.0'],['Comparator',2,'CC BY-SA 4.0']
]);
const opAmp=rows.find(r=>r.id==='operational-amplifier');
const voltageComparator=rows.find(r=>r.id==='comparator');
assert.match(opAmp.labExercise.en,/1 \+ 20\/10 = 3.*0\.40 V.*1\.20 V/);
assert.ok(opAmp.related.includes(voltageComparator.id));
assert.ok(voltageComparator.related.includes(opAmp.id));
assert.match(voltageComparator.labExercise.en,/0\.80 V gives LOW.*1\.20 V.*pull-up produces HIGH/);
const hall=rows.find(r=>r.id==='hall-effect-sensor');
assert.deepEqual([hall.category,...hall.additionalCategories],[2,8]);
assert.equal((index.match(/data-id="hall-effect-sensor"/g)??[]).length,1);
assert.equal((sitemap.match(/\/components\/hall-effect-sensor\/<\/loc>/g)??[]).length,1);
assert.match(get('public/components/hall-effect-sensor/index.html'),/Electronics? Components \/ Sensors and Detection Devices/);
assert.match(index,/data-category="2" data-additional-categories="8"/);
assert.match(index,/data-compare-preset="inductive-proximity-sensor reed-switch hall-effect-sensor"/);
for(const [id,credit,license] of [['inductive-proximity-sensor','Ekbsensor','CC BY-SA 4.0'],['reed-switch','Bidgee','CC BY 3.0'],['hall-effect-sensor','AgataOst','CC BY-SA 4.0']]){
 const {photo}=rows.find(r=>r.id===id);
 assert.deepEqual([photo.credit,photo.license[0]],[credit,license]);
}
console.log(`Component Library verified: 360 inventory slots, ${rows.length} live-ready profiles, matching real photo attribution and routes.`);

assert.match(index,/data-compare-preset="wire-stripper cable-cutter crimping-tool"/);
for(const id of ['wire-stripper','cable-cutter','crimping-tool']) assert.equal(rows.find(r=>r.id===id)?.category,6,id);

assert.match(index,/data-compare-preset="plc hmi vfd"/);
assert.match(get('public/components/capacitor/index.html'),/href="\/electro\/pcb\/#decoupling-layout"/);

assert.deepEqual(rows.find(r=>r.id==='buck-converter').photo.license,['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/']);

const hrc=rows.find(r=>r.id==='hrc-fuse');
assert.ok(hrc && hrc.category===3 && hrc.topic==='HRC Fuse');
assert.deepEqual([hrc.photo.credit,hrc.photo.license[0]],['Jjeka','CC0 1.0']);
assert.match(hrc.ref[1],/^https:\/\/www\.eaton\.com\/.*80NHG1B\.html$/);
assert.match(hrc.identify,/80 A rated current, 500 V AC rated voltage and 120 kA breaking capacity/);
assert.ok(hrc.related.includes('fuse'));
assert.ok(rows.find(r=>r.id==='fuse').related.includes('hrc-fuse'));

const rtd=rows.find(r=>r.id==='rtd');
assert.ok(rtd && rtd.category===8 && rtd.topic==='RTD');
assert.deepEqual([rtd.photo.credit,rtd.photo.license[0]],['Suyash Dwivedi','CC BY-SA 4.0']);
assert.match(rtd.labExercise.en,/100 Ω.*0\.50 Ω per lead.*101 Ω/);
assert.match(rtd.labExercise.extension,/about 2\.56 °C.*0 °C/);
assert.match(rtd.labExercise.ta,/2\.56 °C/);
assert.match(get('public/components/rtd/index.html'),/href="\/electro\/#tools\/calculators\/c26"/);
const {calculatorSpec,calculate}=await import('../public/electro/engine.mjs');
const spec=calculatorSpec(26);
const mode=spec.modes.indexOf('PT100 CVD R → T');
assert.notEqual(mode,-1);
const inputs=spec.fields.map(f=>f.key);
assert.match(calculate(26,inputs,['100','0'],mode).text,/^Temperature: 0 °C$/);
assert.match(calculate(26,inputs,['101','0'],mode).text,/^Temperature: 2\.55963 °C$/);

const thermocouple=rows.find(r=>r.id==='thermocouple');
assert.deepEqual([thermocouple.topic,thermocouple.category,thermocouple.photo.credit],['Thermocouple',8,'Sovxx']);
assert.match(thermocouple.labExercise.en,/100 °C.*25 °C.*4\.096 mV.*1\.000 mV.*3\.096 mV/);
assert.match(thermocouple.labExercise.extension,/3\.096 \+ 1\.000 = 4\.096 mV.*100 °C.*76 °C/);
assert.match(thermocouple.labExercise.ta,/\p{Script=Tamil}.*3\.096 mV.*100 °C/u);
assert.match(index,/data-compare-preset="thermocouple rtd ntc-thermistor"/);
assert.equal(Math.round((4.096-1)*1000),3096);
