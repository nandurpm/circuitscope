import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

class Element {
  children = [];
  dataset = {};
  attrs = {};
  listeners = {};
  setAttribute(key, value) { this.attrs[key] = value; }
  getAttribute(key) { return this.attrs[key]; }
  removeAttribute(key) { delete this.attrs[key]; }
  append(...elements) { this.children.push(...elements); }
  after(element) { this.inserted = element; }
  addEventListener(key, handler) { this.listeners[key] = handler; }
  replaceChildren(...elements) { this.children = elements; }
  showModal() { this.open = true; }
  focus() { this.focused = true; }
}

const source = await readFile(new URL('../public/studio.js', import.meta.url), 'utf8');
const cover = 'https://cdn.behold.pictures/fixture.webp';
const post = (id, day, mediaType, extra = {}) => ({
  permalink: 'https://www.instagram.com/' + (extra.isReel ? 'reel/' : 'p/') + id + '/?test=1',
  timestamp: '2026-11-' + day + 'T12:00:00Z',
  mediaType, ...extra
});
const posts = [
  post('R1', 27, 'VIDEO', {isReel: true, thumbnailUrl: cover, caption: 'Original Reel'}),
  post('C1', 30, 'CAROUSEL_ALBUM', {children: [{mediaType: 'IMAGE', mediaUrl: cover, altText: 'Diagram'}], caption: 'Three slides'}),
  post('P1', 29, 'IMAGE', {mediaUrl: cover, caption: 'Photo'}),
  post('P1', 28, 'IMAGE', {caption: 'Duplicate'}),
  post('V1', 30, 'VIDEO', {isReel: false}),
  post('BAD', 30, 'IMAGE', {permalink: 'https://example.org/p/nope/'})
];
async function render(feed) {
  const els = Object.fromEntries(['explore','feed-status','player','embed','player-title','original'].map(id => [id, new Element()]));
  const document = new Element();
  document.querySelectorAll = () => [];
  document.querySelector = selector => els[selector.slice(1)] ?? null;
  document.getElementById = id => els[id] ?? null;
  document.createElement = () => new Element();
  const pending = runInNewContext(source.replace('\nloadLatestInstagramPosts();','') + '\nloadLatestInstagramPosts()', {
    document, URL, console: {warn() {}}, AbortController, setTimeout, clearTimeout,
    fetch: async () => ({ok: true, json: async () => feed})
  });
  await pending;
  return {els, document};
}
const {els, document} = await render({username:'circuitscope.tech', posts});
const section = els.explore.inserted;
assert.equal(section.children[0].textContent, 'Latest on Instagram');
const cards = section.children[1].children;
assert.deepEqual(cards.map(card => card.children.at(-1).children[1].textContent), ['Three slides','Photo','Original Reel']);
assert.equal(cards[0].children[0].children[0].alt, 'Diagram');
assert.equal(cards[1].children[0].children[0].src, cover);
assert.equal(cards[2].children[0].className, 'poster');
for (const [i, path] of ['p/C1','p/P1','reel/R1'].entries()) {
  const link = cards[i].children.at(-1).children[2];
  let prevented = false;
  document.listeners.click({target: {closest: () => link}, preventDefault: () => { prevented = true; }});
  assert(prevented && els.player.open);
  assert.equal(els.embed.children[0].src, 'https://www.instagram.com/' + path + '/embed/');
  assert.equal(els.original.href, 'https://www.instagram.com/' + path + '/');
  els.player.listeners.close();
  assert.equal(els.embed.children.length, 0);
  assert(link.focused);
}
for (const feed of [{username:'circuitscope.tech', posts:[]}, {username:'other', posts}]) {
  const {els} = await render(feed);
  assert.equal(els.explore.inserted, undefined);
  assert.match(els['feed-status'].textContent, /For more/);
}
console.log('Photo, carousel, Reel, sorting, duplicate and invalid links, embed targets, and fallback passed.');
