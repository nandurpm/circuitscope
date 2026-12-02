import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read = file => readFileSync(new URL('../public/' + file, import.meta.url), 'utf8');
const html = read('index.html');
const script = read('studio.js');
const make = (props = {}) => ({ ...props, events: {}, attrs: {},
  addEventListener(name, fn) { this.events[name] = fn; },
  setAttribute(name, value) { this.attrs[name] = value; },
  focus() { this.focused = true; },
});
const items = [...html.matchAll(/<article class="field-card" data-category="([^"]+)">([\s\S]*?)<\/article>/gu)]
  .map(([, category, contents]) => make({ dataset: { category }, textContent: contents.replace(/<[^>]*>/gu, '') }));
const filters = ['all','electronics','machines'].map(filter => make({ dataset: { filter } }));
const elements = Object.fromEntries(['results','topic-query','topic-reset','no-topics','topic-filters','topic-search','guide-search-status'].map(id => ['#' + id, make({ hidden: true, value: '' })]));
const document = { querySelector: key => elements[key], querySelectorAll: sel => sel === '[data-filter]' ? filters : items };
vm.runInNewContext(script.slice(0,script.indexOf('const dialogTemplate')), { document });
const input = elements['#topic-query'];
const expected = num => assert.equal(elements['#results'].textContent, num + ' of 4 field notes shown');
assert.equal(elements['#guide-search-status'].hidden,false);
assert.match(html, /id="results" role="status"/u);
assert.match(html, /Explore field notes/u);
assert.match(script, /hero\.after\(section\)|insertBefore\(section,\s*library\)|library\.before\(section\)|\.before\(section\)/u);
expected(4);
filters[2].events.click(); expected(2);
input.value = 'மின்விசிறி'; input.events.input(); expected(1);
input.value = 'no-match-123'; input.events.input(); expected(0);
assert.equal(elements['#no-topics'].hidden,false);
elements['#topic-reset'].events.click(); expected(4);
assert.equal(input.value,'');
assert.equal(input.focused,true);
assert.equal(filters[0].attrs['aria-pressed'],'true');
assert.equal(filters[2].attrs['aria-pressed'],'false');
assert.equal(elements['#no-topics'].hidden,true);
console.log('Live result count, category, Tamil query, empty state, reset and focus passed.');
