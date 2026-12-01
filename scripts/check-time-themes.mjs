import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const script = await readFile(new URL('../public/theme.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
const themes = [
  ['dawn','06:00','6 AM–10 AM'], ['daylight','10:00','10 AM–2 PM'],
  ['afternoon','14:00','2 PM–6 PM'], ['twilight','18:00','6 PM–10 PM'],
  ['night','22:00','10 PM–2 AM'], ['midnight','02:00','2 AM–6 AM'],
];
const root = {dataset:{}};
const clock = {};
const meta = {};
const events = {};
let delay, scheduled, now;
const document = {documentElement:root,querySelector:()=>meta,querySelectorAll:()=>[clock],
  addEventListener:(name,fn)=>{events[name]=fn;}};
const window = {addEventListener:(name,fn)=>{events[name]=fn;}};
const last = (dt) => Date.parse('2026-12-01T'+dt+':00+05:30');
now = last('01:59');
runInNewContext(script,{Date:class extends Date {constructor(){super(now);}}, Intl, document, window,
  clearTimeout:()=>{},setTimeout:(fn,ms)=>{scheduled=fn;delay=ms;return 1;}});
themes.forEach(([theme, time, label],i)=>{
  now=last(time)-1;events.focus();
  assert.equal(root.dataset.theme,themes[(i+5)%6][0]);
  assert(delay<=26);
  now=last(time);scheduled();
  assert.equal(root.dataset.theme,theme);
  assert(clock.textContent.endsWith(label+' IST'));
  assert(/^#[0-9a-f]{6}$/.test(meta.content));
});
now=last('23:59'); events.visibilitychange();assert.equal(root.dataset.theme,'night');
now=last('00:00'); events.pageshow();assert.equal(root.dataset.theme,'night');
const lum=hex=>{
  const rgb=hex.match(/[a-f\d]{2}/gi).map(s=>parseInt(s,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
};
const contrast=(a,b)=>{const [lo,hi]=[lum(a),lum(b)].sort((x,y)=>x-y);return (hi+.05)/(lo+.05);};
for (const [theme] of themes) {
 const decl = css.split('data-theme="'+theme+'"] {')[1].split('}')[0];
 const color=(key,fallback)=>decl.match(new RegExp('--'+key+':(#[0-9a-f]{6})'))?.[1]||fallback;
 for (const fg of ['ink','muted','accent']) for(const bg of ['paper','surface','wash'])
   assert(contrast(color(fg),color(bg))>=4.5,theme+' '+fg+'/'+bg);
 assert(contrast(color('button'),color('on-button','#ffffff'))>=4.5);
 assert(contrast(color('accent'),color('on-accent','#ffffff'))>=4.5);
}
console.log('Six IST boundaries, exact recheck, midnight rollover, tab return and palette contrast passed.');
