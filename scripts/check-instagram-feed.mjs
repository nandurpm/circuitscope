import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

class Element {
  children = [];
  dataset = {};
  attrs = {};
  listeners = {};
  style = {};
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
const fullPhoto = 'https://cdninstagram.com/full-image.webp';
const video = 'https://video.fbcdn.net/clip.mp4';
const proxy = url => '/api/instagram-image?url=' + encodeURIComponent(url);
const image = (url, altText) => ({mediaType:'IMAGE', mediaUrl:url, altText});
const post = (id, day, mediaType, extra = {}) => ({
  permalink: 'https://www.instagram.com/' + (extra.isReel ? 'reel/' : 'p/') + id + '/?test=1',
  timestamp: '2026-11-' + day + 'T12:00:00Z', mediaType, ...extra
});
const caption = 'Three slides\n\nAll the text, including <script> and #CircuitScope.';
const posts = [
  post('R1', 27, 'VIDEO', {isReel:true, thumbnailUrl:cover, mediaUrl:video, caption:'Original Reel'}),
  post('C1', 30, 'CAROUSEL_ALBUM', {sizes:{small:{mediaUrl:cover,width:320,height:400}}, children:[image(cover,'Diagram'), {mediaType:'VIDEO',mediaUrl:video}, image(second)], caption, prunedCaption:'Three slides'}),
  post('P1', 29, 'IMAGE', {mediaUrl:fullPhoto, sizes:{small:{mediaUrl:cover,width:320,height:400}}, caption:'Photo'}),
  post('P1', 28, 'IMAGE', {caption:'Duplicate'}),
  post('V1', 25, 'VIDEO', {isReel:false, caption:'Regular video'}),
  post('R2', 24, 'VIDEO', {isReel:true, mediaUrl:null, caption:'Embed-only Reel'}),
  post('C2', 23, 'CAROUSEL_ALBUM', {children:[image(cover), image('https://cdninstagram.com.example.org/bad')], caption:'Incomplete carousel'}),
  post('BAD',30,'IMAGE',{permalink:'https://example.org/p/nope/'}),
  post('YT',30,'IMAGE',{permalink:'https://www.youtube.com/watch?v=abcdefghijk'}),
  post('OTHER',30,'STORY'), null
];
async function render(feed, supportsModal = true) {
  const ids = ['explore','feed-status','player','embed','player-title','original','player-caption',
    'caption-title','official-embed','slide-controls','slide-prev','slide-next','slide-count'];
  const els = Object.fromEntries(ids.map(id => [id, new Element()]));
  const document = new Element();
  document.body = {style:{}};
  els['feed-status'].textContent = 'Each note includes a diagram, a Tamil explanation, and a quick check.';
  document.querySelectorAll = () => [];
  document.querySelector = selector => els[selector.slice(1)] ?? null;
  document.getElementById = id => els[id] ?? null;
  document.createElement = tag => Object.assign(new Element(), {tag});
  if (!supportsModal) els.player.showModal = undefined;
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
// The narrow-screen CSS must target single photos, not carousels or videos.
for (const [i, card] of cards.entries()) {
  assert.equal(card.className.includes('instagram-card--photo'), i === 1);
  if (card.children[0].className) {
    assert.equal(card.children[0].className.includes('instagram-cover--photo'), i === 1);
  }
}
const css = await readFile(new URL('../public/style.css', import.meta.url), 'utf8');
assert.match(css, /@media\s*\(max-width:\s*650px\)\s*\{\s*\.home \.instagram-card--photo \.instagram-cover--photo img\s*\{\s*width:\s*100%;\s*height:\s*auto;\s*max-height:\s*none;\s*\}\s*\}/);

assert.equal(cards[0].children[0].children[0].loading, 'eager');
assert.equal(cards[1].children[0].children[0].loading, 'eager');
// All covers of the small auto-fetched feed load eagerly: lazy below-fold
// covers do not reliably trigger in the Android app's embedded WebView.
assert.equal(cards[2].children[0].children[0].loading, 'eager');
assert.equal(cards[0].children[0].children[0].width, 320);
assert.equal(cards[0].children[0].children[0].height, 400);
const firstCoverImage = cards[0].children[0].children[0];
const photoCoverImage = cards[1].children[0].children[0];
assert.equal(firstCoverImage.src, cover); // Behold CDN images load directly, not via the proxy
assert.equal(firstCoverImage.alt, 'Diagram');
assert.equal(photoCoverImage.src, cover); // smaller rendition first for slow WebViews
assert.equal(photoCoverImage.width, 320);
assert.equal(firstCoverImage.fetchPriority, 'high');
assert.equal(cards[2].children[0].children[0].fetchPriority, 'auto');
firstCoverImage.listeners.error();
assert.match(cards[0].children[0].className, /instagram-cover-error/);
assert.equal(cards[0].children[0].children[0].textContent, 'Media preview unavailable');
assert.equal(cards[0].children[0].children[0].attrs.role, 'status');
photoCoverImage.listeners.error();
assert.equal(photoCoverImage.src, proxy(fullPhoto));
photoCoverImage.listeners.error();
assert.match(cards[1].children[0].className, /instagram-cover-error/);
assert.deepEqual(bodies.map(body => body.children[1].textContent), [
  'Three slides','Photo','Original Reel','Regular video','Embed-only Reel','Incomplete carousel'
]);
assert.match(bodies[0].children[2].textContent, /#CircuitScope/);
function open(i) {
  const link = bodies[i].children.at(-1);
  let prevented = false;
  document.listeners.click({target:{closest:() => link},preventDefault:() => { prevented = true; }});
  assert(prevented && els.player.open);
  return link;
}
const current = () => els.embed.firstElementChild;
let coverClicks = 0;
bodies[0].children.at(-1).click = () => { coverClicks++; };
cards[0].children[0].listeners.click();
assert.equal(coverClicks, 1);
const link = open(0);
assert.equal(els['player-caption'].textContent, caption);
assert.equal(current().src, cover);
assert.equal(els['slide-count'].textContent,'1 / 3');
els['slide-next'].listeners.click();
assert.equal(current().src,video);
assert(current().controls && current().playsInline);
els['slide-controls'].listeners.keydown({key:'ArrowRight',preventDefault(){}});
assert.equal(current().src,proxy(second));
els['slide-next'].listeners.click();
assert.equal(els['slide-count'].textContent,'3 / 3');
els['slide-prev'].listeners.click();
assert.equal(els['slide-count'].textContent,'2 / 3');
current().listeners.error();
// An expired signed media URL falls back to the official Instagram embed.
assert.equal(current().tag,'iframe');
assert.equal(current().src,'https://www.instagram.com/p/C1/embed/');
assert(els['official-embed'].hidden);
assert(els['slide-controls'].hidden);
assert.equal(els.original.href,'https://www.instagram.com/p/C1/');
els.player.listeners.close();
assert(link.focused && !current() && els['player-caption'].hidden);
open(1); assert.equal(current().src,proxy(fullPhoto)); assert(els['slide-controls'].hidden);
current().listeners.error();
assert.equal(current().src,fullPhoto);
current().listeners.error();
assert.equal(current().tag,'iframe');
assert.equal(current().src,'https://www.instagram.com/p/P1/embed/');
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
const fallback = await render({username:'circuitscope.tech',posts}, false);
const fallbackLink = fallback.els.explore.previousSection.children[1].children[0].children.at(-1).children.at(-1);
let fallbackPrevented = false;
fallback.document.listeners.click({target:{closest:() => fallbackLink},preventDefault:() => { fallbackPrevented = true; }});
assert(fallbackPrevented);
assert.equal(fallback.els.player.attrs.open, '');
assert.equal(fallback.els.player.attrs['data-fallback-open'], '');
assert.equal(fallback.document.body.style.overflow, 'hidden');
assert.equal(fallback.els.embed.firstElementChild.src, cover);
fallback.els.player.listeners.click({target:{closest:selector => selector === '#player form[method="dialog"] button' ? {} : null},preventDefault(){}});
assert.equal(fallback.els.player.attrs.open, undefined);
assert.equal(fallback.document.body.style.overflow, '');
console.log('Eager feed covers, tappable covers, first-party image URLs, direct-image and official-embed fallbacks, full caption, photo, mixed carousel, video, Reel, controls, sorting, validation and no-modal WebView fallback passed.');
