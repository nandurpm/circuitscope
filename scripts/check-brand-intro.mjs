import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const js = await readFile(new URL('../public/motion.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
assert.match(html, /<dialog\s+class="brand-opening"[^>]+aria-labelledby="brand-opening-title">/);
assert.match(html, /<form method="dialog"><button[^>]+autofocus>Skip intro<\/button>/);
assert.doesNotMatch(html, /data-theme-clock/);

function run({stored = false, reduce = false, hash = '', type = 'navigate', storageFails = false, visibility = 'visible'} = {}) {
  const listeners = new Map();
  const media = {
    matches: reduce,
    addEventListener(name, callback) { listeners.set('media:' + name, callback); },
    removeEventListener(name) { listeners.delete('media:' + name); }
  };
  const opening = {
    open: false,
    showModal() { this.open = true; },
    close() { this.open = false; listeners.get('close')?.(); },
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name) { listeners.delete(name); }
  };
  let fallback;
  const window = {
    location: {hash},
    performance: {getEntriesByType: () => [{type}]},
    matchMedia: () => media,
    sessionStorage: {
      getItem() { if (storageFails) throw new Error('storage denied'); return stored ? 'seen' : null; },
      setItem() { stored = true; }
    },
    setTimeout(fn, ms) { assert.equal(ms, 2700); fallback = fn; return 1; },
    clearTimeout() { fallback = undefined; }
  };
  const document = {visibilityState:visibility, querySelector: () => ({}), getElementById: () => opening};
  runInNewContext(js, {window, document});
  return {opening, event:(name, detail) => listeners.get(name)?.(detail), timeout:() => fallback?.(), seen:() => stored};
}

const visit = run();
assert.equal(visit.opening.open, true);
assert.equal(visit.seen(), true);
visit.event('animationend', {target:{},animationName:'opening-exit'});
assert.equal(visit.opening.open, true);
visit.event('animationend', {target:visit.opening,animationName:'opening-exit'});
assert.equal(visit.opening.open, false);
for (const config of [{stored:true},{reduce:true},{hash:'#explore'},{type:'back_forward'},{storageFails:true},{visibility:'hidden'}]) {
  assert.equal(run(config).opening.open, false, JSON.stringify(config));
}
const timer = run();
timer.timeout();
assert.equal(timer.opening.open, false);
const preference = run();
preference.event('media:change', {matches:true});
assert.equal(preference.opening.open, false);
console.log('Brand opening, timeout fallback, repeat/navigation/reduced-motion guards, early Skip control and hidden footer clock passed.');
