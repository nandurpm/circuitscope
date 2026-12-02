import * as engine from './engine.mjs';
const $=id=>document.getElementById(id);
const raw='https://raw.githubusercontent.com/nandurpm/electro/bc4b161dad7aeeacef7ed95c31f8cdccb1a21a2f/app/src/main/assets/';
const ui={nav:$('lab-nav'),list:$('lab-items'),search:$('lab-search'),status:$('lab-status'),detail:$('lab-detail'),listTitle:$('lab-list-title')};
const navTabs=[
 ['home','Home','home'],['tools/calculators','Tools','calculator'],['learn/lessons','Learn','book'],['saved','Favorites','star'],['profile','Profile','user']
];
const categories={
 tools:[['calculators','Calculators','calculator',e=>e.type==='calculator'],['utilities','Utilities','bolt',e=>e.type==='utility'||e.type==='converter'],['pinouts','Pinouts','plug',e=>e.group==='Pinouts'],['references','References','library',e=>e.group==='Resources'],['parts','Parts & data','chip',e=>e.group==='Parts']],
 learn:[['lessons','Lessons','book',e=>e.group==='Learn'],['components','Components','chip',e=>e.group==='Components']]
};
const launcher=[
 ['tools/calculators','Calculators','Ohm’s law, LEDs, and more','calculator'],['learn/components','Components','Identify parts and how they work','chip'],
 ['tools/pinouts','Pinouts','Connector diagrams and wiring references','plug'],['tools/utilities','Utilities','Practical electrical tools','bolt'],
 ['learn/lessons','Learn','Electronics in English and Tamil','book'],['tools/utilities/converter','Unit converter','Convert electrical and everyday units','arrows']
];
const glyphs={
 home:'M3 10 12 3l9 7v10H3Zm6 10v-7h6v7',
 calculator:'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 4h8M8 12h1m6 0h1m-8 4h1m6 0h1',
 book:'M12 6C9 3 6 3 3 4v15c4-1 6-1 9 1 3-2 5-2 9-1V4c-3-1-6-1-9 2Zm0 0v14',
 star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z',
 user:'M20 21H4v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5Zm-8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
 chip:'M7 7h10v10H7zM10 10h4v4h-4zM4 9h3m-3 6h3m10-6h3m-3 6h3M9 4v3m6-3v3m-6 10v3m6-3v3',
 plug:'M7 3v5m10-5v5M5 8h14v3a7 7 0 0 1-14 0Zm7 10v4',
 bolt:'m13 2-9 12h7l-1 8 10-12h-7Z',
 arrows:'M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4',
 library:'M4 4h4v16H4zm6 0h4v16h-4zm6 1 4-1 3 15-4 1Z',
 arrow:'M5 12h14m-5-5 5 5-5 5',
 moon:'M20 15a8.5 8.5 0 0 1-11-11A8.6 8.6 0 1 0 20 15Z',
 sun:'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',
 search:'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l5 5'
};
const popularIds=['c4','c1','c13','c7','c21','c17'];
const beginnerIds=['c4','c1','c7','c13'];
const descriptions={
 c1:'Read resistor bands and calculate resistance.',
 c4:'Find voltage, current, resistance, or power.',
 c7:'Calculate the output from two resistors.',
 c13:'Choose a safe resistor for an LED.',
 c17:'Estimate how long a battery can power a load.',
 c21:'Work out watts, volts, amps, or resistance.',
 c24:'Search the formulas behind the calculators.',
 p1:'Identify USB pins before connecting a cable.',
 m1:'Search component specifications and families.'
};
let entries=[],attempt=0,lang='en',view=null,ready=false,loadFailed=false,componentsFailed=false;
const queries=new Map();
const dataCache=new Map();
const state=(()=>{try{const s=JSON.parse(localStorage.getItem('cs-electro-lab-v1'));return s?.saved&&s?.inputs&&Array.isArray(s.recent)&&Array.isArray(s.snapshots)?s:{saved:{},inputs:{},recent:[],snapshots:[]}}catch{return {saved:{},inputs:{},recent:[],snapshots:[]}}})();
function persist(){try{localStorage.setItem('cs-electro-lab-v1',JSON.stringify(state));return true}catch{return false}}
function el(tag,value,attrs={},parent){const n=document.createElement(tag);if(value!=null)n.textContent=value;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n}
function button(label,parent,f,attrs={}){const b=el('button',label,{type:'button',...attrs},parent);b.addEventListener('click',f);return b}
function safeLink(url,title,parent){try{const u=new URL(url);if(u.protocol==='https:')el('a',title,{href:u.href},parent)}catch{}}
function normalization(x){return String(x).normalize('NFC').toLocaleLowerCase().trim()}
async function json(path){if(!dataCache.has(path)){const task=fetch(path,{signal:AbortSignal.timeout(16000)}).then(r=>{if(!r.ok)throw Error('Could not load resource');return r.json()}).catch(e=>{dataCache.delete(path);throw e});dataCache.set(path,task)}return dataCache.get(path)}
function icon(name,parent){
 const n=svg('svg',parent,{viewBox:'0 0 24 24','aria-hidden':'true',class:'lab-icon',fill:'none',stroke:'currentColor','stroke-width':'1.75','stroke-linecap':'round','stroke-linejoin':'round'});
 svg('path',n,{d:glyphs[name]||glyphs.arrow});return n;
}
function routeLink(path,label,parent,{symbol,className}={}){
 const a=el('a',null,{href:'#'+path,...(className?{class:className}:{})},parent);
 if(symbol)icon(symbol,a);
 el('span',label,{},a);
 a.addEventListener('click',event=>{
  if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();go(path);
 });return a;
}
const navLinks=navTabs.map(([path,label,symbol])=>routeLink(path,label,ui.nav,{symbol,className:'app-nav-link'}));
function setTheme(){
 const toggle=$('lab-theme'), system=matchMedia('(prefers-color-scheme: dark)');let preference;
 try{preference=localStorage.getItem('cs-electro-appearance')}catch{}
 function theme(){
  const dark=preference==='dark'||(!preference&&system.matches);
  document.documentElement.dataset.appearance=dark?'dark':'light';toggle.replaceChildren();icon(dark?'sun':'moon',toggle);
  const label=dark?'Switch to light appearance':'Switch to dark appearance';
  toggle.setAttribute('aria-label',label);toggle.title=label;
 }
 toggle.addEventListener('click',()=>{preference=document.documentElement.dataset.appearance==='dark'?'light':'dark';try{localStorage.setItem('cs-electro-appearance',preference)}catch{}theme()});
 system.addEventListener('change',theme);theme();toggle.hidden=false;
}
function readView(){
 let [tab,cat,id]=location.hash.slice(1).split('/');
 if(!['home','search','tools','learn','saved','profile'].includes(tab))tab='home';
 const category=categories[tab]?.find(c=>c[0]===cat)||categories[tab]?.[0];
 if(!category)id=cat;
 const path=tab+(category?'/'+category[0]:'');
 return {tab,path,category,id:/^[a-z0-9_-]+$/i.test(id||'')?id:'',screen: !['home','profile'].includes(tab)};
}
function go(path){
 if(location.hash!=='#'+path)history.pushState(null,'','#'+path);
 render(true);
}
function goEntry(e){go(view.path+'/'+e.id)}
function entryPath(e){
 for(const [tab,options] of Object.entries(categories)){
  const category=options.find(c=>c[3](e));
  if(category)return tab+'/'+category[0]+'/'+e.id;
 }
 return 'search/'+e.id;
}
function toolDescription(e){
 return descriptions[e.id]||e.description||
 ({Learn:'Bilingual lesson with worked examples.',Pinouts:'Connector diagrams and orientation notes.',Components:'Identification, specifications, and testing notes.',Resources:'Quick engineering reference table.',Parts:'Searchable part and specification database.'})[e.group]||
 (e.type==='converter'?'Convert voltage, current, resistance, temperature, and more.':'Practical electronics calculation.');
}
function entryIcon(e){
 return e.type==='converter'?'arrows':e.type==='utility'?'bolt':({Learn:'book',Pinouts:'plug',Components:'chip',Resources:'library',Parts:'chip'})[e.group]||'calculator';
}
function displayList(){
 if(!view?.screen)return;
 const terms=normalization(ui.search.value).split(/\s+/u).filter(Boolean);
 const accepts=view.category?.[3]||(view.tab==='saved'?e=>state.saved[e.id]:()=>true);
 const matches=entries.filter(e=>accepts(e)&&terms.every(w=>normalization([e.title,e.keywords,toolDescription(e)].join(' ')).includes(w)));
 ui.list.replaceChildren();
 ui.status.textContent=!ready?'Loading the workbench…':loadFailed?'Could not load the workbench. Refresh to retry.':
 view.category?.[0]==='components'&&componentsFailed?'The component catalogue could not load. Refresh to retry.':`${matches.length} ${matches.length===1?'item':'items'}`;
 matches.forEach(e=>{
  const li=el('li',null,{},ui.list);
  const link=el('a',null,{href:'#'+view.path+'/'+e.id,class:'entry-link',...(e.id===view.id?{'aria-current':'page'}:{})},li);
  const tile=el('span',null,{class:'app-tile-icon'},link);icon(entryIcon(e),tile);
  const text=el('span',null,{class:'entry-text'},link);
  el('strong',e.title,{},text);el('small',toolDescription(e),{},text);icon('arrow',link);
  link.addEventListener('click',event=>{if(!event.button&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();goEntry(e)}});
 });
 if(ready&&!matches.length&&!loadFailed&&!(view.category?.[0]==='components'&&componentsFailed)){
  const message=terms.length?'No matches. Try a shorter search.':view.tab==='saved'?'Bookmark tools and lessons to find them here.':view.category?.[0]==='components'?'Loading the component catalogue…':'No entries in this section.';
  el('li',message,{class:'lab-empty'},ui.list);
 }
}
function addHomeSearch(parent){
 const form=el('form',null,{class:'home-search',role:'search'},parent);
 icon('search',form);const id='lab-global-search';el('label','Search all tools and lessons',{for:id,class:'sr-only'},form);
 const input=el('input',null,{id,type:'search',placeholder:'Find tools and lessons',autocomplete:'off'},form);
 el('button','Search',{type:'submit'},form);
 form.addEventListener('submit',event=>{event.preventDefault();queries.set('search',input.value);go('search');ui.search.focus()});
}
function renderHome(){
 const host=$('lab-launcher');host.replaceChildren();host.hidden=false;
 if(loadFailed){el('p','Could not load the workbench. Refresh to retry.',{role:'status'},host);return}
 addHomeSearch(host);
 const quick=el('section',null,{'aria-labelledby':'quick-title'},host);
 el('h2','Quick access',{id:'quick-title',class:'dashboard-heading'},quick);
 const grid=el('div',null,{class:'quick-grid'},quick);
 for(const [path,label,description,symbol] of launcher){
  const a=routeLink(path,label,grid,{className:'quick-tile'});const title=a.firstChild;a.removeChild(title);
  const tile=el('span',null,{class:'app-tile-icon'},a);icon(symbol,tile);
  const body=el('div',null,{},a);const strong=el('strong',null,{},body);strong.append(title);el('small',description,{},body);
  icon('arrow',a);
 }
 const recent=state.recent.map(id=>entries.find(e=>e.id===id)).filter(Boolean);
 if(recent.length)dashboardLinks(host,'Recently opened',recent.slice(0,4));
 dashboardLinks(host,'Popular tools',popularIds.map(id=>entries.find(e=>e.id===id)).filter(Boolean));
 const starter=el('section',null,{class:'starter-panel','aria-labelledby':'beginner-title'},host);
 el('h2','New to electronics?',{id:'beginner-title',class:'dashboard-heading'},starter);
 el('p','Start with Ohm’s law, then work up to a voltage divider or an LED circuit.',{},starter);
 const steps=el('ol',null,{class:'lab-step-list'},starter);
 beginnerIds.map(id=>entries.find(e=>e.id===id)).filter(Boolean).forEach((e,i)=>{
  const li=el('li',null,{},steps);el('span',String(i+1).padStart(2,'0'),{class:'step-number'},li);routeLink(entryPath(e),e.title,li);
 });
 practicePanel(starter);
}
function dashboardLinks(parent,title,items){
 const section=el('section',null,{},parent);el('h2',title,{class:'dashboard-heading'},section);
 const grid=el('div',null,{class:'dashboard-grid'},section);
 for(const e of items){
  const link=routeLink(entryPath(e),e.title,grid,{symbol:entryIcon(e),className:'dash-link'});
  icon('arrow',link);
 }
}
function placeholder(){
 ui.detail.replaceChildren();
 if(view.tab==='saved'){
  el('h2','Saved calculations',{id:'detail-title'},ui.detail);
  el('p','Results are stored in this browser only.',{},ui.detail);
  if(!state.snapshots.length)el('p','Open a calculator and choose Save result to keep a copy here.',{},ui.detail);
  state.snapshots.forEach((s,i)=>{
   const d=el('details',null,{},ui.detail);el('summary',s.title,{},d);el('pre',s.text,{class:'lab-output'},d);
   button('Remove saved result',d,()=>{state.snapshots.splice(i,1);persist();placeholder();ui.detail.querySelector('summary, h2')?.focus()});
  });
  return;
 }
 ui.detail.classList.add('empty-detail');
 icon(view.category?.[2]||'search',ui.detail);
 el('h2',view.id?'Entry not available':'Open an item',{id:'detail-title'},ui.detail);
 el('p',view.id?'Go back to the list to choose another entry.':'Choose from the list to open it here.',{},ui.detail);
 if(view.id)routeLink(view.path,'Back to list',ui.detail,{className:'detail-back'});
}
function render(focus=false){
 attempt++;view=readView();
 const pageTitle=view.category?.[1]||({saved:'Favorites',search:'Search'})[view.tab]||'Tools';
 ui.nav.hidden=false;navLinks.forEach((a,i)=>{
  const current=navTabs[i][0].split('/')[0]===view.tab;
  if(current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 $('lab-home').hidden=view.tab!=='home';$('lab-profile').hidden=view.tab!=='profile';$('lab-catalog').hidden=!view.screen;
 if(view.tab==='home'){
  if(ready)renderHome();
  if(focus){document.querySelector('#lab-home h1').setAttribute('tabindex','-1');document.querySelector('#lab-home h1').focus({preventScroll:true})}
 }else if(view.tab==='profile'){
  if(focus)$('profile-title').focus({preventScroll:true});
 }else{
  const categoryLinks=$('lab-categories');categoryLinks.replaceChildren();categoryLinks.hidden=!categories[view.tab];
  for(const [name,label] of categories[view.tab]||[]){
   const a=routeLink(view.tab+'/'+name,label,categoryLinks);
   if(name===view.category?.[0])a.setAttribute('aria-current','page');
  }
  $('lab-context').textContent=({tools:'WORKBENCH',learn:'LEARNING LIBRARY',saved:'ON THIS DEVICE',search:'ALL SECTIONS'})[view.tab];
  ui.listTitle.textContent=pageTitle;
  ui.search.placeholder=view.tab==='search'?'Search all tools and lessons':'Search '+pageTitle.toLowerCase();
  ui.search.value=queries.get(view.path)||'';
  const item=entries.find(e=>e.id===view.id);
  const allowed=item&&(!view.category||view.category[3](item));
  $('lab-board').classList.toggle('has-detail',!!allowed||!!view.id);
  ui.detail.classList.remove('empty-detail');ui.detail.replaceChildren();
  displayList();
  if(allowed)open(item,focus);
  else if(view.id&&!ready)el('h2','Opening entry…',{id:'detail-title'},ui.detail);
  else placeholder();
  if(!allowed&&focus)ui.listTitle.focus({preventScroll:true});
 }
 if(focus)scrollTo(0,0);
}
function practicePanel(root){
 const panel=el('section',null,{class:'lab-practice','aria-labelledby':'practice-title'},root);el('h3','Practice mode',{id:'practice-title'},panel);el('p','Try one short calculation, then check your answer. Use the hint when you get stuck.',{},panel);
 const question=el('p','',{class:'lab-practice-question','aria-live':'polite'},panel),answer=field('Your answer','',panel,{type:'number',max:32});answer.inputMode='decimal';
 const actionsRow=el('div',null,{class:'lab-actions'},panel),feedback=el('p','',{class:'lab-practice-feedback','aria-live':'polite'},panel);let current=null;
 const templates=[
  ()=>{const v=6,i=0.02;return {q:`A ${v} V supply drives ${i*1000} mA. What resistor is needed?`,a:v/i,h:'Use R = V ÷ I.',u:'Ω'}},
  ()=>{const vin=12,r1=10000,r2=10000;return {q:`A divider has ${vin} V in, R1 = ${r1/1000} kΩ and R2 = ${r2/1000} kΩ. What is Vout?`,a:vin*r2/(r1+r2),h:'Vout = Vin × R2 ÷ (R1 + R2).',u:'V'}},
  ()=>{const c=2000,i=100;return {q:`A ${c} mAh battery supplies ${i} mA continuously. Ideal runtime?`,a:c/i,h:'Hours = capacity ÷ current.',u:'hours'}},
  ()=>{const v=5,vf=2,i=.015;return {q:`For a ${v} V supply, ${vf} V LED and ${i*1000} mA target, find R.`,a:(v-vf)/i,h:'R = (Vs − Vf) ÷ If.',u:'Ω'}}
 ];
 function next(focus=true){current=templates[Math.floor(Math.random()*templates.length)]();question.textContent=current.q;answer.value='';feedback.textContent='';if(focus)answer.focus()}
 button('Check answer',actionsRow,()=>{if(!current||answer.value===''){feedback.textContent='Enter a number first.';return}const n=Number(answer.value),ok=Math.abs(n-current.a)<=Math.max(Math.abs(current.a)*.03,.05);feedback.textContent=ok?`Correct — about ${formatNumber(current.a)} ${current.u}.`:`Not quite. Try again or use the hint.`},{class:'run'});
 button('Hint',actionsRow,()=>{feedback.textContent=current?.h||''});button('New question',actionsRow,()=>next());next(false);
}
function actions(e){
 const row=el('div',null,{class:'lab-actions'},ui.detail);
 let b=button(state.saved[e.id]?'Bookmarked':'Bookmark',row,()=>{
  if(state.saved[e.id])delete state.saved[e.id];else state.saved[e.id]=true;
  const stored=persist();b.textContent=state.saved[e.id]?'Bookmarked':'Bookmark';b.setAttribute('aria-pressed',!!state.saved[e.id]);
  if(!stored)el('p','This browser did not save the bookmark.',{role:'status'},row);
  displayList();
 },{'aria-pressed':!!state.saved[e.id]});
}
async function open(e,focus=false){
 const ticket=++attempt;state.recent=[e.id,...state.recent.filter(x=>x!==e.id)].slice(0,8);persist();displayList();
 ui.detail.replaceChildren();
 routeLink(view.path,view.tab==='saved'?'Back to favorites':'Back to list',ui.detail,{className:'detail-back'});
 const h=el('h2',e.title,{id:'detail-title',tabindex:'-1'},ui.detail);if(focus)h.focus({preventScroll:true});
 actions(e);const target=el('div',null,{},ui.detail);const id=e.contentId;
 try{
  if(e.type==='calculator')calculator(e,target);
  else if(e.type==='utility')utility(e,target);
  else if(e.type==='converter')converter(e,target);
  else if(e.type==='lesson')lesson(e.data,target);
  else{
   const status=el('p','Loading reference…',{role:'status'},target);
   if(e.type==='reference'){
    const pages=await json(raw+'pages.json'); if(ticket!==attempt)return;status.remove();
    if(!pages[id])throw Error('Reference entry unavailable.');
    reference(pages[id],target);
   }else if(e.type==='module'){
    const modules=await json(raw+'modules.json');if(ticket!==attempt)return;status.remove();parts(modules[id]||[],target);
   }else{
    const guides=await json(raw+'component_guides.json');if(ticket!==attempt)return;status.remove();component(e.data,guides[e.data.family],target);
   }
  }
 }catch{if(ticket!==attempt)return;target.replaceChildren();el('p','This entry could not load. Check your connection and try again.',{role:'status'},target);button('Retry',target,()=>open(e))}
}
const select=(options,parent)=>{const n=el('select',null,{},parent);options.forEach(x=>el('option',x,{},n));return n};
function field(label,value,root,{type='text',max=180}={}){const l=el('label',label,{},root);const n=el('input',null,{type, value, maxlength:max,autocomplete:'off',spellcheck:'false'},l);return n}
function fieldSelect(label,choices,parent){return select(choices,el('label',label,{},parent))}
function svg(tag,parent,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent.append(n);return n}
function plot(points,root){if(points.length<2)return;const n=svg('svg',root,{class:'lab-plot',viewBox:'0 0 300 120',role:'img','aria-label':'Normalized response curve'});svg('path',n,{d:'M20 15v85h265',stroke:'currentColor',fill:'none',opacity:'.45'});svg('polyline',n,{points:points.map((p,i)=>(20+260*i/(points.length-1))+','+(100-80*p)).join(' '),fill:'none',stroke:'currentColor','stroke-width':2})}
 function formatNumber(n){return new Intl.NumberFormat('en-US',{maximumSignificantDigits:5}).format(n)}
 function parseEngineering(value){const m=String(value).trim().replace(/Ω/gu,'').match(/^([-+]?\d*\.?\d+)([kKmMuUnNpP]?)/);if(!m)return NaN;return Number(m[1])*({k:1e3,K:1e3,M:1e6,m:1e-3,u:1e-6,n:1e-9,p:1e-12}[m[2]]||1)}
 function nearestE24(value){const series=[10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];if(!(value>0))return null;let best=null;for(let decade=-1;decade<7;decade++)for(const base of series){const candidate=base*10**decade;if(candidate>=value&&(!best||candidate<best))best=candidate}return best}
 function ledRecommendation(e,values){if(e.id!=='c13')return null;const v=parseEngineering(values[0]),vf=parseEngineering(values[1]),i=parseEngineering(values[2]),n=parseEngineering(values[3]);if(![v,vf,i,n].every(Number.isFinite))return null;const required=(v-n*vf)/i;if(!(required>0))return null;const chosen=nearestE24(required);return chosen?`Choose at least ${formatNumber(chosen)} Ω (E24). The calculated minimum is ${formatNumber(required)} Ω; use one resistor per parallel string and verify LED current at Vf extremes.`:null}
 function resultForm(e,root,spec,run){const stored=state.inputs[e.id]||{};const form=el('form',null,{},root);
 const mode=spec.modes?.length>1?fieldSelect('Mode',spec.modes,form):null;if(mode&&Number.isInteger(stored.mode)&&stored.mode<spec.modes.length)mode.selectedIndex=stored.mode;
 const grid=el('div',null,{class:'lab-fields'},form);
 const children=spec.fields.map((f,i)=>field(f.label+(f.unit?' ('+f.unit+')':''),stored.values?.[i]??f.initial??'',grid,{max:256}));
 el('button','Calculate',{type:'submit',class:'run'},form);const liveIds=new Set(['c4','c7','c13','c17','c21']);if(liveIds.has(e.id))el('p','Live preview — results update as you edit.',{class:'lab-live-hint'},form);el('p',spec.formula,{class:'lab-notice'},root);if(spec.limitation)el('p',spec.limitation,{},root);
 const live=el('div',null,{role:'status'},root);const graph=el('div',null,{},root);const recommendation=el('div',null,{class:'lab-recommendation',hidden:true},root);let last=null;
 const save=button('Save result',root,()=>{if(!last)return;state.snapshots=[{title:e.title,text:last.text},...state.snapshots].slice(0,25);live.firstChild.textContent=last.text+(persist()?'\nSaved on this device.':'\nCould not save in this browser.');});save.hidden=true;
 const remember=()=>{state.inputs[e.id]={mode:mode?.selectedIndex||0,values:children.map(n=>n.value)};persist()};
 form.addEventListener('input',()=>{remember();if(liveIds.has(e.id))calculateNow()});form.addEventListener('change',()=>{remember();if(liveIds.has(e.id))calculateNow()});
 function calculateNow(){const values=children.map(n=>n.value),r=run(values,mode?.selectedIndex||0);last=r.ok?r:null;live.replaceChildren();graph.replaceChildren();recommendation.replaceChildren();recommendation.hidden=!r.ok;el('pre',r.text,{class:'lab-output','data-type':r.ok?'result':'error'},live);if(r.ok){plot(r.plot||[],graph);const note=ledRecommendation(e,values);if(note){el('strong','Parts recommendation',{},recommendation);el('p',note,{},recommendation)}}save.hidden=!r.ok}
 form.addEventListener('submit',ev=>{ev.preventDefault();remember();calculateNow()});
 if(liveIds.has(e.id))calculateNow();
 }
const bandColors=['Black','Brown','Red','Orange','Yellow','Green','Blue','Violet','Gray','White','Gold','Silver'];
function bandTool(e,root,inductor){
 const s=state.inputs[e.id]||{};
 const grid=el('div',null,{class:'lab-fields'},root);
 const mode=fieldSelect('Bands',['4 bands','5 bands'],grid);mode.selectedIndex=s.mode===1?1:0;
 const digits=[fieldSelect('First digit',bandColors.slice(1,10),grid),fieldSelect('Second digit',bandColors.slice(0,10),grid),fieldSelect('Third digit',bandColors.slice(0,10),grid)];
 const mult=fieldSelect('Multiplier',bandColors,grid);mult.selectedIndex=2;
 const tolerances=[[1,1],[2,2],[5,.5],[6,.25],[7,.1],[8,.05],[10,5],[11,10]];
 const tol=fieldSelect('Tolerance',tolerances.map(([c,v])=>bandColors[c]+' ±'+v+'%'),grid);tol.selectedIndex=6;
 for(const [i,n] of [...digits,mult,tol].entries())if(Number.isInteger(s.values?.[i])&&s.values[i]>=0&&s.values[i]<n.options.length)n.selectedIndex=s.values[i];
 const out=el('p','',{role:'status',class:'lab-output'},root);
 el('p','Colours follow the ELECTRO educational model. Confirm markings and units against the exact component datasheet.',{},root);
 function recalc(){
  const indices=digits.map(n=>n.selectedIndex),five=mode.selectedIndex===1;digits[2].parentNode.hidden=!five;
  const number=(indices[0]+1)*10+indices[1];const sig=five?number*10+indices[2]:number;
  const mul=mult.selectedIndex;const value=sig*10**(mul===10?-1:mul===11?-2:mul);
  out.textContent=new Intl.NumberFormat('en-US',{maximumSignificantDigits:8}).format(value)+(inductor?' µH':' Ω')+' ±'+tolerances[tol.selectedIndex][1]+'%';
  state.inputs[e.id]={mode:mode.selectedIndex,values:[...indices,mul,tol.selectedIndex]};persist();
 }
 grid.addEventListener('change',recalc);recalc();
}
function calculator(e,root){
 const id=Number(e.id.slice(1));const spec=engine.calculatorSpec(id);
 if(id===1||id===3){bandTool(e,root,id===3);return}
 if(id===24){
  const search=field('Find a formula','',root,{type:'search'}),panel=el('div',null,{},root);
  function show(){panel.replaceChildren();for(const item of entries.filter(x=>x.type==='calculator'&&x.id!=='c24')){
   const formula=engine.calculatorSpec(Number(item.id.slice(1))).formula;
   if(!normalization(item.title+' '+formula).includes(normalization(search.value)))continue;
   const d=el('details',null,{},panel);el('summary',item.title,{},d);el('p',formula,{},d);button('Open calculator',d,()=>open(item,true));
  }if(!panel.children.length)el('p','No formulas found.',{},panel)}
  search.addEventListener('input',show);show();return
 }
 resultForm(e,root,spec,(vs,mode)=>engine.calculate(id,spec.fields.map(f=>f.key),vs,mode))
}
function utility(e,root){const s=e.data;resultForm(e,root,{...s,fields:s.fields.map(label=>({label}))},vs=>engine.utility(s.id,vs))}
globalThis.electroRadix=(input,base)=>{let n=0n;for(const c of input.toLowerCase())n=n*BigInt(base)+BigInt(parseInt(c,base));return 'Binary: '+n.toString(2)+'\nDecimal: '+n+'\nHEX: '+n.toString(16).toUpperCase()+'\nASCII: '+(n>=32n&&n<=126n?String.fromCharCode(Number(n)):'not a printable single-byte character')};
function converter(e,root){const groups=engine.unitGroups(),form=el('form',null,{},root),grid=el('div',null,{class:'lab-fields'},form);
 const saved=state.inputs[e.id]||{};
 const val=field('Value',saved.value??'1',grid);const g=fieldSelect('Dimension',groups.map(x=>x.name),grid);
 const from=fieldSelect('From',[],grid), to=fieldSelect('To',[],grid);
 const set=()=>{const u=groups[g.selectedIndex].units;for(const target of [from,to]){target.replaceChildren();u.forEach(x=>el('option',x,{},target));}to.selectedIndex=1};
 if(groups.some(x=>x.name===saved.group))g.value=saved.group;set();
 if(Array.from(from.options).some(o=>o.value===saved.from))from.value=saved.from;if(Array.from(to.options).some(o=>o.value===saved.to))to.value=saved.to;
 const remember=()=>{state.inputs[e.id]={group:g.value,from:from.value,to:to.value,value:val.value};persist()};
 g.addEventListener('change',()=>{set();remember()});form.addEventListener('input',remember);form.addEventListener('change',remember);
 el('button','Convert',{type:'submit',class:'run'},form);const out=el('pre','',{role:'status',class:'lab-output'},root);out.hidden=true;
 form.addEventListener('submit',ev=>{ev.preventDefault();remember();out.textContent=engine.convert(g.value,from.value,to.value,val.value).text;out.hidden=false});
}
function reference(page,root){el('p','Check the connector variant, mating-face orientation and exact documentation before wiring.',{class:'lab-notice'},root);for(const s of page.sections){const panel=el('details',null,{},root);el('summary',s.title||'Reference table',{},panel);if(s.notes)el('p',s.notes,{},panel);if(s.headers.length)table(s.headers,s.rows,panel,s.title);s.diagrams.forEach(d=>pinDiagram(d,panel));}}
function table(headers,rows,root,title='Reference table'){const wrap=el('div',null,{class:'lab-table',role:'region','aria-label':title||'Reference table',tabindex:'0'},root);const t=el('table',null,{},wrap);const head=el('tr',null,{},el('thead',null,{},t));headers.forEach(h=>el('th',h,{scope:'col'},head));const body=el('tbody',null,{},t);for(const row of rows){const tr=el('tr',null,{},body);row.forEach(v=>el('td',v,{},tr));}}
function pinDiagram(d,root){const f=el('figure',null,{},root);el('figcaption',d.caption+' (schematic pin positions)',{},f);const g=svg('svg',f,{class:'lab-pinout',role:'img','aria-label':d.caption,viewBox:'0 0 400 190'});svg('rect',g,{x:35,y:24,width:330,height:140,rx:16,stroke:'currentColor',fill:'none',opacity:'.55'});for(const p of d.pins||[]){if(!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;const x=36+p.x*328,y=25+p.y*138;svg('circle',g,{cx:x,cy:y,r:4,fill:'currentColor'});svg('text',g,{x,y:y-7,'text-anchor':'middle',fill:'currentColor','font-size':10}).textContent=p.label}}
function parts(items,root){const q=field('Filter database by part or family','',root,{type:'search'}),detail=el('div',null,{},root);function refresh(){detail.replaceChildren();const list=items.filter(x=>normalization(x.name+' '+x.category).includes(normalization(q.value)));el('p',list.length+' of '+items.length+' records',{role:'status'},detail);list.forEach(x=>{const c=el('details',null,{},detail);el('summary',x.name+' · '+x.category,{},c);table(['Specification','Value'],Object.entries(x.specs||{}),c,x.name+' specifications');safeLink(x.source,'Manufacturer reference',c)})}q.addEventListener('input',refresh);refresh()}
function component(c,info,root){const image=String(c.image);if(/^components\/[a-zA-Z0-9_\-]+\.png$/.test(image))el('img',null,{src:raw+image,alt:'Illustrative rendering of '+c.name,loading:'lazy'},root);el('p','Illustrative artwork, not a verified product photograph or wiring diagram.',{class:'lab-notice'},root);if(!info)return;for(const [name,field] of [['Principle','principle'],['Identification','identification'],['Application','application'],['Specifications','specifications'],['Testing notes','testing']]){if(!info[field])continue;el('h3',name,{},root);if(Array.isArray(info[field])){const ul=el('ul',null,{},root);info[field].forEach(v=>el('li',v,{},ul))}else el('p',info[field],{},root)}safeLink(info.source,'Technical reference',root)}
const exercises=[
 ['DC voltage','V⎓','V/Ω','Across the source','+1.50 V','Isolated AA cell, red probe on +. The sign reverses if the probes are swapped.'],
 ['AC voltage','V~','V/Ω','Across the source','6.00 V RMS','This is a simulated isolated low-voltage source, not a wall outlet.'],
 ['Resistance','Ω','V/Ω','Across an isolated component','1.00 kΩ','Resistance measurements require an unpowered, isolated component.'],
 ['Continuity','Continuity','V/Ω','Across an isolated component','BEEP · closed path','A beep is not an earth or insulation certification.'],
 ['Diode test','Diode','V/Ω','Across an isolated component','0.65 V','Example ordinary silicon diode in the forward direction.'],
 ['DC current','A⎓','Fused mA','In series','3.00 mA','Do not bridge a supply in current mode. The example is a simulated current-limited circuit.'],
 ['Capacitance','Capacitance','V/Ω','Across an isolated component','100 µF','This model uses a discharged capacitor. The correct input depends on the real meter.']
];
function meter(root){el('p','Virtual multimeter · simulation only',{class:'lab-notice'},root);const grid=el('div',null,{class:'lab-fields'},root);
 const exercise=fieldSelect('Exercise',exercises.map(x=>x[0]),grid);const m=fieldSelect('Meter mode',['Choose…',...exercises.map(x=>x[1])],grid);const jack=fieldSelect('Red jack',['Choose…','V/Ω','Fused mA'],grid);const wiring=fieldSelect('Probe placement',['Choose…','Across the source','Across an isolated component','In series'],grid);
 el('p','Black lead: COM',{},root);
 const readout=el('p','—',{role:'status',class:'lab-meter'},root);const tip=el('p','',{},root);
 button('Take simulated reading',root,()=>{const x=exercises[exercise.selectedIndex];if(jack.value==='Fused mA'&&wiring.value==='Across the source'){readout.textContent='Stop: short-circuit risk';tip.textContent='Never place a current input across a voltage source.';return}const ok=[m.value,jack.value,wiring.value].every((v,i)=>v===x[i+1]);readout.textContent=ok?x[4]:'Check mode, jack and placement';tip.textContent=ok?x[5]:'Hint: '+x[1]+' · red '+x[2]+' · '+x[3].toLowerCase()+'.'},{class:'run'});
 exercise.addEventListener('change',()=>{m.selectedIndex=jack.selectedIndex=wiring.selectedIndex=0; readout.textContent='—';tip.textContent=''});
}
function lesson(l,root){if(l.id==='multimeter')meter(root);const row=el('div',null,{class:'lab-actions'},root);const e=button('English',row,()=>switchLang('en'));const t=button('தமிழ்',row,()=>switchLang('ta'),{lang:'ta'});const body=el('div',null,{},root);function switchLang(code){lang=code; e.setAttribute('aria-pressed',lang==='en');t.setAttribute('aria-pressed',lang==='ta');body.replaceChildren();l.sections.forEach(([title,en,ta])=>{el('h3',title,{},body);el('p',lang==='ta'?ta:en,{lang},body)})}switchLang(lang);if(l.sources.length){el('h3','Sources',{},root);for(const url of l.sources){const p=el('p',null,{},root);safeLink(url,url,p)}}}
async function init(){
 setTheme();
 ui.search.addEventListener('input',()=>{queries.set(view.path,ui.search.value);displayList()});
 document.querySelector('.skip').addEventListener('click',event=>{event.preventDefault();$('workspace').focus();$('workspace').scrollIntoView()});
 window.addEventListener('hashchange',()=>{
  if(location.hash!=='#workspace'&&location.hash!=='#lab-board'&&location.hash!=='#lab-nav')render(true);
 });
 render();
 try{
  const [reg,lessons]=await Promise.all([json('./registry.json'),json('./lessons.json')]);
  entries=reg.map(x=>({...x,type:x.screenType,group:{CALCULATORS:'Tools','PIN-OUTS':'Pinouts',RESOURCES:'Resources',PLUGINS:'Parts'}[x.tab]}));
  entries.push({id:'converter',title:'Unit converter',type:'converter',group:'Tools'},...engine.utilities().map(u=>({id:'util-'+u.id,title:u.title,type:'utility',group:'Tools',data:u})),...lessons.map(l=>({id:l.id,title:l.title,type:'lesson',group:'Learn',data:l,keywords:l.sections.map(x=>x.join(' ')).join(' ')})));
  ready=true;render();
 }catch{ready=true;loadFailed=true;render();return}
 try{
  const components=await json(raw+'components.json');
  entries.push(...components.map(c=>({id:'component-'+c.id,title:c.name,type:'component',group:'Components',data:c,keywords:c.category+' '+c.family})));
  if(view.category?.[0]==='components'&&view.id&&entries.some(e=>e.id===view.id&&e.type==='component'))render();
  else displayList();
 }catch{componentsFailed=true;displayList()}
}
init();
