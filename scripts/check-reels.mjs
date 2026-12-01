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
if (!process.argv.includes('--offline')) {
  const feedUrl = script.match(/fetch\('(https:\/\/feeds\.behold\.so\/[^']+)'/)[1];
  const response = await fetch(feedUrl, {signal: AbortSignal.timeout(15000)});
  assert(response.ok, 'Feed HTTP ' + response.status);
  const feed = await response.json();
  assert.equal(feed.username, 'circuitscope.tech');
  assert(Array.isArray(feed.posts), 'Missing posts array');
  const visible = feed.posts.filter(post => post?.isReel === true || ['IMAGE', 'CAROUSEL_ALBUM'].includes(post?.mediaType));
  for (const post of visible) assert(validate(post.permalink), 'Invalid feed permalink');
  console.log(visible.length + ' supported Instagram posts in the current feed');
}
