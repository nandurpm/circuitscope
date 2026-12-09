import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import rows from '../data/component-profiles.mjs';
const file = p => fileURLToPath(new URL('../'+p, import.meta.url));
const read = p => readFileSync(file(p),'utf8');
const inv = JSON.parse(read('data/component-inventory.json'));
const categories = new Map(inv.categories.map(x=>[x.id,x.label]));
const esc = s => String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a = (url,label) => '<a href="'+esc(url)+'">'+esc(label)+'</a>';
const path = id => '/components/'+(id?id+'/':'');
const name = row => row.name ?? row.topic;
const memberships = row => [row.category,...(row.additionalCategories??[])];
const image = (row, card) => '<img src="'+path()+'photos/'+row.id+(card?'-card':'')+'.webp" alt="'+esc(row.photo.alt)+'"'+(card?' loading="lazy" decoding="async"':'')+'>';
const home = read('public/index.html');
const header = home.match(/<header class="shell top">[\s\S]*?<\/header>/)?.[0].replace('<h1 class="signature-wordmark">','<div class="signature-wordmark">').replace('</h1>','</div>').replace(/href="#/g, 'href="/#').replace(/<a href="\/components\/"[^>]*>Component Library<\/a>/,'').replace('<a href="/electro/">','<a href="/components/">Component Library</a><a href="/electro/">');
const write = (p,body) => {mkdirSync(dirname(file(p)),{recursive:true});writeFileSync(file(p),body);};
const shell = (id,title,desc,body,js='',og='/media/social-preview.png') => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | CircuitScope</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://circuitscope.pages.dev${path(id)}">
<meta property="og:type" content="${id?'article':'website'}"><meta property="og:title" content="${esc(title)} | CircuitScope"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="https://circuitscope.pages.dev${og}"><meta property="og:url" content="https://circuitscope.pages.dev${path(id)}">
<link rel="icon" href="/favicon.ico"><script src="/theme.js?v=ist-edition-2"></script><link rel="stylesheet" href="/style.css?v=component-nav-1"><link rel="stylesheet" href="/components/library.css">
${js}</head><body class="home component-library"><a class="skip" href="#library-content">Skip to content</a>${header}
<main class="shell encyclopedia" id="library-content" tabindex="-1">${body}</main>
<footer class="shell footer"><p>Real components. Tamil and English explanations.</p><nav aria-label="Related sections">${a('/','CircuitScope')} · ${a('/electro/','ELECTRO Lab')}</nav></footer></body></html>`;
const card = row => `<article class="component-card" data-id="${row.id}" data-name="${esc(name(row))}" data-terms="${esc([row.topic,name(row),row.detail,row.use,...row.aliases,row.tamil].join(' '))}" data-category="${row.category}"${row.additionalCategories?.length?' data-additional-categories="'+esc(row.additionalCategories.join(' '))+'"':''} data-level="${row.level}" data-sub="${esc(row.sub)}">
<div class="card-photo">${image(row,true)}</div><div class="card-copy">
<p class="label">${esc(row.sub)} · ${row.level}</p><h3>${a(path(row.id),name(row))}</h3><p>${esc(row.detail)}</p><p class="card-use">${esc(row.use)}</p>
<div class="card-actions" hidden><button type="button" data-save aria-pressed="false" aria-label="Bookmark ${esc(name(row))}">Save</button><label><input type="checkbox" data-compare> Compare <span class="sr-only">${esc(name(row))}</span></label></div></div></article>`;
const labLinks = {
 led:[['PWM LED dimming','pwm-led-dimming']],
 'brushed-dc-motor':[['H-bridge direction, coast and brake','h-bridge-logic']],
 'arduino-uno':[['Learn how an ideal ADC counts voltage','adc-quantization']],
 esp32:[['Learn how an ideal ADC counts voltage','adc-quantization']],
 'timer-555':[['RC charging and discharging','rc-step']],
 'schmitt-trigger':[['Schmitt trigger and hysteresis','schmitt-hysteresis'],['Contrast with time-based switch debounce','switch-debounce']],
 'toggle-switch':[['Switch bounce and debounce','switch-debounce']],
 'push-button':[['Switch bounce and debounce','switch-debounce']],
 'hall-effect-sensor':[['Explore magnetic hysteresis','hall-hysteresis']],
 'reed-switch':[['Switch bounce and debounce (generic contact model)','switch-debounce']],
 'digital-multimeter':[['Virtual multimeter','/electro/#learn/lessons/multimeter']],
 oscilloscope:[['RC charging and discharging','rc-step'],['Half-wave rectifier','half-wave-rectifier'],['Full-wave bridge rectifier','bridge-rectifier']],
 resistor:[['Loaded voltage divider','loaded-divider'],['RC charging and discharging','rc-step']],
 potentiometer:[['Loaded voltage divider','loaded-divider']],
 ldr:[['Loaded voltage divider','loaded-divider']],
 'ntc-thermistor':[['Loaded voltage divider','loaded-divider']],
 capacitor:[['RC charging and discharging','rc-step'],['Compare PCB decoupling loops','/electro/pcb/#decoupling-layout']],
 diode:[['Half-wave rectifier','half-wave-rectifier'],['Full-wave bridge rectifier','bridge-rectifier']],
 'bridge-rectifier':[['Half-wave rectifier','half-wave-rectifier'],['Full-wave bridge rectifier','bridge-rectifier']],
};
const labSection = id => labLinks[id]
 ? '<section><h2>Try it in ELECTRO Lab</h2>'
   + (id==='digital-multimeter'
     ? '<p>Practice viewing virtual measurements on an isolated trainer. Simulation only.</p><p lang="ta">மெய்நிகர் மல்டிமீட்டரில் அளவீடுகளைப் பயிற்சி செய்யலாம்.</p><ul>'
     : '<p>Change the inputs and see how the circuit responds. Simulation only.</p><p lang="ta">உள்ளீடுகளை மாற்றி, சுற்றின் வெளியீடு எப்படி மாறுகிறது என்று பாருங்கள்.</p><ul>')
   + labLinks[id].map(([label,key])=>'<li>'+a(key.startsWith('/electro/')?key:'/electro/#tools/simulations/'+key,label)+'</li>').join('')+'</ul></section>\n'
 : '';
const option = (value,label=value) => '<option value="'+esc(value)+'">'+esc(label)+'</option>';
rows.sort((a,b)=>name(a).localeCompare(name(b),'en'));
const groups = [...new Set(rows.flatMap(memberships))].sort((a,b)=>a-b);
const subs = [...new Set(rows.map(x=>x.sub))].sort();
write('public/components/index.html',shell('', 'Electrical & Electronics Encyclopedia', 'Identify real electrical and electronic components with credited photos, Tamil and English explanations, and a comparison tool.', `
<nav class="crumb" aria-label="Breadcrumb">${a('/','Home')} / <span aria-current="page">Component Library</span></nav>
<section class="catalog-hero"><p class="eyebrow">CIRCUITSCOPE COMPONENT LIBRARY</p><h1>Electrical &amp; Electronics Encyclopedia</h1><p class="lead">See what real parts look like, what they do, and what to check before choosing one.</p><p lang="ta">மின் மற்றும் மின்னணுக் கூறுகளைப் படங்களுடன் அடையாளம் காணலாம்.</p><p class="release-line">${rows.length} published profiles · ${groups.length} categories · ${rows.length} real photographs</p></section>
<section aria-labelledby="browse-title"><h2 id="browse-title">Browse components</h2>
<form id="catalog-controls" class="catalog-controls" hidden>
<label>Search<input type="search" id="query" placeholder="Try LED, RCD or மின்தடை" autocomplete="off"></label>
<label>Category<select id="category">${option('','All categories')}${groups.map(n=>option(n,categories.get(n))).join('')}</select></label>
<label>Subcategory<select id="subcategory">${option('','All subcategories')}${subs.map(x=>option(x)).join('')}</select></label>
<label>Level<select id="level">${option('','All levels')}${['Beginner','Intermediate'].map(x=>option(x)).join('')}</select></label>
<label>Sort<select id="sort">${option('az','A–Z')}${option('za','Z–A')}</select></label>
<label>View<select id="layout">${option('grid','Grid')}${option('list','List')}</select></label>
<label class="saved-only"><input id="saved-only" type="checkbox"> Bookmarked only</label><button type="reset">Reset filters</button>
</form>
<div class="catalog-status"><p id="results" role="status"></p><p id="bookmark-status" role="status"></p></div>
<div id="compare-controls" class="compare-controls" hidden><button id="compare-open" type="button" disabled>Compare (0/3)</button><button type="button" data-compare-preset="rccb rcbo">RCCB vs RCBO</button><button type="button" data-compare-preset="inductor transformer">Inductor vs Transformer</button><button type="button" data-compare-preset="bjt mosfet voltage-regulator">BJT vs MOSFET vs regulator</button><button type="button" data-compare-preset="diode zener-diode">Diode vs Zener</button><button type="button" data-compare-preset="ldr ntc-thermistor potentiometer">LDR vs NTC vs potentiometer</button><button type="button" data-compare-preset="toggle-switch push-button contactor">Toggle vs push button vs contactor</button><button type="button" data-compare-preset="digital-multimeter clamp-meter oscilloscope">DMM vs clamp meter vs oscilloscope</button><button type="button" data-compare-preset="timer-555 schmitt-trigger crystal-oscillator">555 vs Schmitt trigger vs crystal oscillator</button><button type="button" data-compare-preset="mcb rccb rcbo">MCB vs RCCB vs RCBO</button><button type="button" data-compare-preset="diode schottky-diode zener-diode">PN diode vs Schottky vs Zener</button><button type="button" data-compare-preset="inductive-proximity-sensor reed-switch hall-effect-sensor">Inductive vs reed vs Hall-effect</button><button type="button" data-compare-preset="arduino-uno esp32">Arduino UNO R3 vs ESP32</button><button type="button" data-compare-preset="vernier-caliper micrometer feeler-gauge">Caliper vs micrometer vs feeler gauge</button><button type="button" data-compare-preset="wire-stripper cable-cutter crimping-tool">Stripper vs cutter vs crimper</button><button type="button" data-compare-preset="plc hmi vfd">PLC vs HMI vs VFD</button><button type="button" data-compare-preset="round-lug bootlace-ferrule cable-gland">Round lug vs ferrule vs cable gland</button><button type="button" data-compare-preset="operational-amplifier comparator">Op-amp vs comparator</button><button type="button" data-compare-preset="thermocouple rtd ntc-thermistor">Thermocouple vs RTD vs NTC</button><button type="button" data-compare-preset="photoelectric-sensor inductive-proximity-sensor hall-effect-sensor">Photoelectric vs inductive vs Hall-effect</button><button id="compare-reset" type="button" disabled>Clear comparison</button><p id="compare-status" role="status"></p></div>
<div class="component-grid" id="component-grid">${rows.map(card).join('\n')}</div>
<section id="recent-section" hidden><h2>Recently viewed</h2><ul id="recent-list"></ul></section>
</section>
<p class="coverage-note">This edition covers the published topics above. Other inventory topics are being researched and are not shown as finished pages.</p>
<dialog id="compare-dialog" aria-labelledby="compare-title"><div class="player-head"><h2 id="compare-title">Component comparison</h2><form method="dialog"><button aria-label="Close comparison">×</button></form></div><div id="compare-content" class="table-scroll" tabindex="0" role="region" aria-label="Scrollable comparison table"></div></dialog>
<script id="compare-data" type="application/json">${JSON.stringify(rows.map(row=>({id:row.id,name:name(row),detail:row.detail,use:row.use,identify:row.identify,choose:row.choose,limits:row.limits,photo:row.photo.alt}))).replaceAll('<','\\u003c')}</script>`, '<script type="module" src="/components/catalog.mjs?v=category-membership-1"></script>'));
const lookup = new Map(rows.map(x=>[x.id,x]));
for (const row of rows) {
 write('public/components/'+row.id+'/index.html',shell(row.id,name(row),row.detail,`
<nav class="crumb" aria-label="Breadcrumb">${a('/','Home')} / ${a(path(),'Component Library')} / <span aria-current="page">${esc(row.topic)}</span></nav>
<article data-component-id="${row.id}" data-component-name="${esc(name(row))}">
<div class="detail-hero"><div><p class="eyebrow">${esc(memberships(row).map(id=>categories.get(id)).join(' / '))} · ${row.level}</p><h1>${esc(name(row))}</h1><p class="lead">${esc(row.detail)}</p><p lang="ta">${esc(row.tamil)}</p><p class="detail-use"><strong>Typical use:</strong> ${esc(row.use)}</p></div>
<figure><a id="photo-open" class="detail-photo" href="${path()}photos/${row.id}.webp" aria-label="Enlarge photograph: ${esc(name(row))}">${image(row,false)}</a><figcaption>Real photograph · ${esc(row.photo.credit)} · ${a(row.photo.url,'Original')} · ${a(row.photo.license[1],row.photo.license[0])} · ${esc(row.photo.edits)}</figcaption></figure></div>
<div class="detail-sections"><section><h2>Identify it</h2><p>${esc(row.identify)}</p>${row.symbol?`<figure class="symbol"><svg viewBox="0 0 120 56" role="img" aria-label="Schematic symbol for ${esc(row.topic)}" fill="none" stroke="currentColor" stroke-width="2.5">${row.symbol}</svg><figcaption>Illustrated schematic symbol</figcaption></figure>`:''}</section>
<section><h2>How it works</h2><p>${esc(row.principle)}</p><details><summary>Selection checks and limitations</summary><p>${esc(row.choose)}</p><p>${esc(row.limits)}</p></details></section>
${row.supplement?`<section data-inventory-supplement="${esc(row.supplement.topic)}"><h2>${esc(row.supplement.topic)}</h2><p>${esc(row.supplement.en)}</p><p lang="ta">${esc(row.supplement.ta)}</p><p>${a(row.supplement.ref[1],row.supplement.ref[0])}</p></section>\n`:''}${labSection(row.id)}${row.labExercise?`<section aria-labelledby="lab-exercise-title"><h2 id="lab-exercise-title">${esc(row.labExercise.title)}</h2><p>${esc(row.labExercise.en)}</p><p lang="ta">${esc(row.labExercise.ta)}</p><p>${esc(row.labExercise.extension)}</p><ul>${row.labExercise.links.map(([label,url])=>'<li>'+a(url,label)+'</li>').join('')}</ul></section>`:''}<section class="safe-note"><h2>Safe learning</h2><p>${esc(row.safety)}</p></section>
<section><h2>References &amp; related topics</h2><ul><li>${a(row.ref[1],row.ref[0])}</li>${row.related.map(id=>'<li>'+a(path(id),name(lookup.get(id)))+'</li>').join('')}${(row.notes??[]).map(([label,url])=>'<li>'+a(url,label)+'</li>').join('')}</ul></section></div>
</article>
<dialog id="photo-dialog" aria-labelledby="photo-title"><div class="player-head"><h2 id="photo-title">Component photograph</h2><form method="dialog"><button aria-label="Close photograph">×</button></form></div><div class="photo-tools"><button type="button" id="photo-zoom" aria-pressed="false">Zoom in</button>${a(path()+'photos/'+row.id+'.webp','Open full image')}</div><div id="zoom-area" class="zoom-area" tabindex="0" aria-label="Photograph viewing area"></div></dialog>`, '<script type="module" src="/components/detail.mjs"></script>',path()+'photos/'+row.id+'.webp'));
}
const hs = read('public/sitemap.xml').replace(/^  <url><loc>https:\/\/circuitscope\.pages\.dev\/components\/[^<]*<\/loc><\/url>\n/gm,'');
write('public/sitemap.xml',hs.replace('</urlset>', ['',...rows.map(r=>r.id)].map(id=>'  <url><loc>https://circuitscope.pages.dev'+path(id)+'</loc></url>').join('\n')+'\n</urlset>'));
