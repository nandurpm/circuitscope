import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const read = path => readFile(new URL('../public/' + path, import.meta.url), 'utf8');
const catalog = runInNewContext(await read('reels.js') + '\ncircuitScopeReels');
const markup = await read('index.html');
const slots = new Set(Array.from(markup.matchAll(/data-reel-slot="([^"]+)"/g), match => match[1]));
const script = await read('studio.js');
const validate = runInNewContext(script.slice(script.indexOf('function platform('), script.indexOf('for (const link of document.querySelectorAll')) + '\nplatform', {URL});
for (const [key, url] of Object.entries(catalog)) {
  assert(slots.has(key), 'Unknown catalog key: ' + key);
  assert(validate(url), 'Invalid reel URL for ' + key);
}
console.log(Object.keys(catalog).length + ' configured catalog links for ' + slots.size + ' topics');
// Reuse the pure gallery selector from the classic browser script without a DOM.
const gateStart = script.indexOf('function instagramGalleryEntries(');
const gateEnd = script.indexOf('async function loadLatestInstagramPosts(');
assert(gateStart >= 0 && gateEnd > gateStart, 'Gallery selector unavailable');
const galleryEntries = runInNewContext(script.slice(gateStart, gateEnd) + '\ninstagramGalleryEntries');
const ig = (id, mediaType, additional = {}) => ({
  mediaType, permalink:'https://www.instagram.com/p/' + id + '/', ...additional
});
const fixtures = [
  ig('desc', 'IMAGE', {timestamp:'2026-11-01T12:00:00Z'}),
  ig('carousel', 'CAROUSEL_ALBUM'), ig('video', 'VIDEO'),
  ig('reel', 'OTHER', {isReel:true, permalink:'https://www.instagram.com/reel/reel/'}),
  ig('desc', 'IMAGE', {timestamp:'2026-11-02T12:00:00Z', caption:'Newest'}),
  ig('foreign', 'IMAGE', {permalink:'https://www.youtube.com/watch?v=abcdefghijk'}),
  ig('unsupported', 'OTHER'), null
];
const selected = Array.from(galleryEntries(fixtures), ({post, shortcode}) => [shortcode,post.caption]);
assert.deepEqual(selected, [['desc','Newest'],['carousel',undefined],['video',undefined],['reel',undefined]]);
assert(validate('https://www.youtube.com/watch?v=abcdefghijk'), 'Curated YouTube links must remain supported');
if (!process.argv.includes('--offline')) {
  const feedUrl = script.match(/fetch\('(https:\/\/feeds\.behold\.so\/[^']+)'/)[1];
  const response = await fetch(feedUrl, {signal: AbortSignal.timeout(15000)});
  assert(response.ok, 'Feed HTTP ' + response.status);
  const feed = await response.json();
  assert.equal(feed.username, 'circuitscope.tech');
  assert(Array.isArray(feed.posts), 'Missing posts array');
  const visible = galleryEntries(feed.posts);
  console.log(visible.length + ' unique Instagram posts eligible for the homepage gallery');
}
