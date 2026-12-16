import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

class Element {
  children = [];
  dataset = {};
  attrs = {};
  listeners = {};
  get firstElementChild() { return this.children[0]; }
  setAttribute(key, value) { this.attrs[key] = value; }
  getAttribute(key) { return this.attrs[key]; }
  removeAttribute(key) { delete this.attrs[key]; }
  append(...elements) { this.children.push(...elements); }
  after(element) { this.inserted = element; }
  before(element) { this.previousSection = element; }
  addEventListener(key, handler) { this.listeners[key] = handler; }
  replaceChildren(...elements) { this.children = elements; }
  showModal() { this.open = true; }
  focus() { this.focused = true; }
}

const source = await readFile(new URL('../public/studio.js', import.meta.url), 'utf8');
const cover = 'https://cdn.behold.pictures/image.webp';
const second = 'https://scontent.cdninstagram.com/2.webp';
const video = 'https://video.fbcdn.net/clip.mp4';
const image = (url, altText) => ({mediaType:'IMAGE', mediaUrl:url, altText});
const post = (id, day, mediaType, extra = {}) => ({
  permalink: 'https://www.instagram.com/' + (extra.isReel ? 'reel/' : 'p/') + id + '/?test=1',
  timestamp: '2026-11-' + day + 'T12:00:00Z', mediaType, ...extra
});
const caption = 'Three slides\n\nAll the text, including <script> and #CircuitScope.';
const posts = [
  post('R1', 27, 'VIDEO', {isReel:true, thumbnailUrl:cover, mediaUrl:video, caption:'Original Reel'}),
  post('C1', 30, 'CAROUSEL_ALBUM', {sizes:{small:{mediaUrl:cover,width:320,height:400}}, children:[image(cover,'Diagram'), {mediaType:'VIDEO',mediaUrl:video}, image(second)], caption, prunedCaption:'Three slides'}),
  post('P1', 29, 'IMAGE', {mediaUrl:cover, sizes:{small:{mediaUrl:cover,width:320,height:400}}, caption:'Photo'}),
  post('P1', 28, 'IMAGE', {caption:'Duplicate'}),
  post('V1', 25, 'VIDEO', {isReel:false, caption:'Regular video'}),
  post('R2', 24, 'VIDEO', {isReel:true, mediaUrl:null, caption:'Embed-only Reel'}),
  post('C2', 23, 'CAROUSEL_ALBUM', {children:[image(cover), image('https://cdninstagram.com.example.org/bad')], caption:'Incomplete carousel'}),
  post('BAD',30,'IMAGE',{permalink:'https://example.org/p/nope/'}),
  post('YT',30,'IMAGE',{permalink:'https://www.youtube.com/watch?v=abcdefghijk'}),
  post('OTHER',30,'STORY'), null
];
async function render(feed) {
  const ids = ['explore','feed-status','player','embed','player-title','original','player-caption',
    'caption-title','official-embed','slide-controls','slide-prev','slide-next','slide-count'];
  const els = Object.fromEntries(ids.map(id => [id, new Element()]));
  const document = new Element();
  els['feed-status'].textContent = 'Each note includes a diagram, a Tamil explanation, and a quick check.';
  document.querySelectorAll = () => [];
  document.querySelector = selector => els[selector.slice(1)] ?? null;
  document.getElementById = id => els[id] ?? null;
  document.createElement = tag => Object.assign(new Element(), {tag});
  await runInNewContext(source.replace('\nloadLatestInstagramPosts();','') + '\nloadLatestInstagramPosts()', {
    document, URL, console:{warn(){}}, AbortController, setTimeout, clearTimeout,
    fetch:async () => ({ok:true,json:async () => feed})
  });
  return {els, document};
}
const {els, document} = await render({username:'circuitscope.tech', posts});
assert.equal(els.explore.inserted, undefined);
const section = els.explore.previousSection;
assert.equal(section.id, 'latest-instagram');
assert.equal(section.children[0].textContent, 'Latest on Instagram');
const cards = section.children[1].children;
const bodies = cards.map(card => card.children.at(-1));
assert.equal(cards[0].children[0].children[0].loading, 'eager');
assert.equal(cards[1].children[0].children[0].loading, 'eager');
assert.equal(cards[2].children[0].children[0].loading, 'lazy');
assert.equal(cards[0].children[0].children[0].width, 320);
assert.equal(cards[0].children[0].children[0].height, 400);
assert.equal(cards[1].children[0].children[0].width, 320);
assert.equal(cards[1].children[0].children[0].height, 400);
assert.equal(cards[0].children[0].children[0].fetchPriority, 'high');
assert.equal(cards[2].children[0].children[0].fetchPriority, 'auto');
assert.deepEqual(bodies.map(body => body.children[1].textContent), [
  'Three slides','Photo','Original Reel','Regular video','Embed-only Reel','Incomplete carousel'
]);
assert.match(bodies[0].children[2].textContent, /#CircuitScope/);
assert.equal(cards[0].children[0].children[0].alt, 'Diagram');
function open(i) {
  const link = bodies[i].children.at(-1);
  let prevented = false;
  document.listeners.click({target:{closest:() => link},preventDefault:() => { prevented = true; }});
  assert(prevented && els.player.open);
  return link;
}
const current = () => els.embed.firstElementChild;
const link = open(0);
assert.equal(els['player-caption'].textContent, caption);
assert.equal(current().src, cover);
assert.equal(els['slide-count'].textContent,'1 / 3');
els['slide-next'].listeners.click();
assert.equal(current().src,video);
assert(current().controls && current().playsInline);
els['slide-controls'].listeners.keydown({key:'ArrowRight',preventDefault(){}});
assert.equal(current().src,second);
els['slide-next'].listeners.click();
assert.equal(els['slide-count'].textContent,'3 / 3');
els['slide-prev'].listeners.click();
assert.equal(els['slide-count'].textContent,'2 / 3');
current().listeners.error();
assert.equal(current().src,'https://www.instagram.com/p/C1/embed/');
assert.equal(els.original.href,'https://www.instagram.com/p/C1/');
els.player.listeners.close();
assert(link.focused && !current() && els['player-caption'].hidden);
open(1); assert.equal(current().src,cover); assert(els['slide-controls'].hidden);
open(2); assert.equal(current().src,video); assert.equal(current().tag,'video');
els['official-embed'].listeners.click();
assert.equal(current().src,'https://www.instagram.com/reel/R1/embed/');
open(3); assert.equal(current().src,'https://www.instagram.com/p/V1/embed/');
open(4); assert.equal(current().src,'https://www.instagram.com/reel/R2/embed/');
open(5); assert.equal(current().src,'https://www.instagram.com/p/C2/embed/');
for (const feed of [{username:'circuitscope.tech',posts:[]},{username:'other',posts}]) {
  const {els} = await render(feed);
  assert.equal(els.explore.inserted,undefined);
  assert.equal(els.explore.previousSection,undefined);
  assert.match(els['feed-status'].textContent,/Each note includes/);
}
console.log('Eager initial covers, lazy later covers, full caption, photo, mixed carousel, video, Reel, controls, sorting, media validation, embed fallback and focus passed.');
