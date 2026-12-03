import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {posix} from 'node:path';

const origin = 'https://circuitscope.pages.dev';
const publicDir = new URL('../public/', import.meta.url);
const read = name => readFileSync(new URL(name, publicDir), 'utf8');
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, value]) => value);
assert.ok(sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
assert.equal(new Set(locs).size, locs.length, 'Duplicate sitemap URLs');
assert.ok(read('robots.txt').split(/\r?\n/).includes('Sitemap: ' + origin + '/sitemap.xml'));

function publicPages(prefix = '') {
  return readdirSync(new URL(prefix, publicDir), {withFileTypes:true}).flatMap(entry => {
    const name = posix.join(prefix, entry.name);
    return entry.isDirectory() ? publicPages(name + '/') : entry.name.endsWith('.html') ? [name] : [];
  });
}
const canonical = new Set();
for (const file of publicPages()) {
  const html = read(file);
  const href = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  const publicPath = file.endsWith('index.html')?file.slice(0,-'index.html'.length):file;
  assert.equal(href, origin + '/' + publicPath, 'Invalid or missing canonical for ' + file);
  canonical.add(href);
}
assert.deepEqual([...locs].sort(), [...canonical].sort(), 'Sitemap does not match public canonical pages');
console.log('Sitemap: verified all ' + locs.length + ' public page canonicals, with no omissions or duplicates.');
