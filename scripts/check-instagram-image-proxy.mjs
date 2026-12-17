import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const source = await readFile(new URL('../functions/api/instagram-image.js', import.meta.url), 'utf8');
const sourceForTest = source.replace(/^export async function onRequest/m, 'async function onRequest');
const routes = JSON.parse(await readFile(new URL('../public/_routes.json', import.meta.url), 'utf8'));
assert(routes.include.includes('/api/instagram-image'), 'Pages must route image requests to the Function');
const imageURL = 'https://behold.pictures/example.jpg?class=small';
const requestFor = (url = imageURL, method = 'GET') =>
  new Request('https://circuitscope.pages.dev/api/instagram-image?url=' + encodeURIComponent(url), {method});
function handler(fetcher) {
  return runInNewContext(sourceForTest + '\nonRequest', {URL, Response, Headers, fetch:fetcher});
}

let fetchCalls = [];
const okHandler = handler(async (url, options) => {
  fetchCalls.push({url, options});
  return new Response(new Uint8Array([1, 2, 3]), {
    status:200,
    headers:{'content-type':'image/jpeg', 'content-length':'3'},
  });
});
const success = await okHandler({request:requestFor()});
assert.equal(success.status, 200);
assert.equal(success.headers.get('content-type'), 'image/jpeg');
assert.match(success.headers.get('cache-control'), /s-maxage=86400/);
assert.deepEqual([...new Uint8Array(await success.arrayBuffer())], [1, 2, 3]);
assert.equal(fetchCalls[0].url, imageURL);
assert.equal(fetchCalls[0].options.redirect, 'manual');

let called = false;
const rejectHandler = handler(async () => { called = true; throw new Error('must not fetch'); });
for (const bad of [
  'http://behold.pictures/example.jpg',
  'https://evil.example/example.jpg',
  'https://behold.pictures.evil.example/example.jpg',
  'https://user:pass@behold.pictures/example.jpg',
  'https://behold.pictures:8443/example.jpg',
]) {
  const response = await rejectHandler({request:requestFor(bad)});
  assert.equal(response.status, 400, bad);
}
assert.equal(called, false);

const redirectHandler = handler(async () => Response.redirect('https://evil.example/image.jpg', 302));
assert.equal((await redirectHandler({request:requestFor()})).status, 502);
const malformedRedirectHandler = handler(async () => new Response(null, {
  status:302, headers:{location:'http://['},
}));
assert.equal((await malformedRedirectHandler({request:requestFor()})).status, 502);

let redirectCalls = 0;
const permittedRedirectHandler = handler(async (url, options) => {
  redirectCalls++;
  if (redirectCalls === 1) return Response.redirect('https://cdninstagram.com/image.jpg', 302);
  return new Response(new Uint8Array([4]), {status:200,headers:{'content-type':'image/webp'}});
});
assert.equal((await permittedRedirectHandler({request:requestFor()})).status, 200);
assert.equal(redirectCalls, 2);

const oversizedHandler = handler(async () => new Response(new ReadableStream({
  start(controller) {
    controller.enqueue(new Uint8Array(12 * 1024 * 1024));
    controller.enqueue(new Uint8Array(1));
    controller.close();
  },
}), {headers:{'content-type':'image/jpeg'}}));
assert.equal((await oversizedHandler({request:requestFor()})).status, 413);

let headMethod;
const headHandler = handler(async (url, options) => {
  headMethod = options.method;
  return new Response(null, {headers:{'content-type':'image/jpeg','content-length':'12'}});
});
const headResponse = await headHandler({request:requestFor(imageURL, 'HEAD')});
assert.equal(headResponse.status, 200);
assert.equal(headMethod, 'HEAD');
assert.equal(headResponse.body, null);

const wrongTypeHandler = handler(async () => new Response('<html>no image</html>', {
  status:200, headers:{'content-type':'text/html'},
}));
assert.equal((await wrongTypeHandler({request:requestFor()})).status, 502);

const methodHandler = handler(async () => { throw new Error('must not fetch'); });
const methodResponse = await methodHandler({request:requestFor(imageURL, 'POST')});
assert.equal(methodResponse.status, 405);
assert.equal(methodResponse.headers.get('allow'), 'GET, HEAD');

console.log('Instagram image proxy routing, allowlist, redirect validation, streamed byte limit, raster MIME filtering, cache response and methods passed.');
