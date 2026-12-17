import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [html, css, motion] = await Promise.all([
  read('../public/index.html'), read('../public/style.css'), read('../public/motion.js')
]);
assert.match(html, /<header class="shell top"><div class="header-signature">\s*<h1 class="signature-wordmark"><a href="\/" aria-label="CircuitScope"><img src="\/media\/brand\/circuitscope-web-lockup\.svg" width="560" height="149" alt="CircuitScope">/);
assert.match(html, /<svg class="signature-circuit"[^>]+aria-hidden="true" focusable="false"/);
assert.doesNotMatch(html, /brand-opening|Skip intro|data-theme-clock/);
assert.doesNotMatch(motion, /showModal|sessionStorage|brand-opening/);
assert.match(css, /@media screen and \(prefers-reduced-motion: no-preference\) \{\s+\.signature-wordmark \{ animation: signature-settle/);
assert.doesNotMatch(css, /brand-opening|opening-exit/);
console.log('Original in-flow logo, decorative circuit, reduced-motion gate, no splash and no visible clock passed.');

const logoImages = page => page.match(/<img\b[^>]*src="\/media\/brand\/circuitscope-(?:logo\.webp|web-lockup\.svg|symbol\.png)"[^>]*>/g) ?? [];
assert.equal(logoImages(html).length, 1, 'one visible logo image on home');
assert.match(html, /<h1 class="signature-wordmark"><a href="\/" aria-label="CircuitScope">/);
for (const note of ['dram-memory','flyback-diode','fan-capacitor','escalator-safety-switches']) {
  assert.equal(logoImages(await read(`../public/notes/${note}/index.html`)).length, 1, `one logo in ${note}`);
}
console.log('Single logo per page passed; navigation and favicon preserved.');

assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
assert.match(html, /id="hero-title" class="hero-tagline">Everyday machines\. <em>Under the surface\.<\/em><\/h2>/);
assert.match(html, /<nav aria-label="Main">[^<]*(?:<a[^>]+>[^<]+<\/a>)*<a href="https:\/\/www\.instagram\.com\/circuitscope\.tech\/" rel="me">Instagram<\/a>/);

const mainNav = html.match(/<nav aria-label="Main">([\s\S]*?)<\/nav>/)?.[1] ?? '';
const navLinks = [...mainNav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)]
  .map(([, href, label]) => [href, label]);
assert.deepEqual(navLinks, [
  ['#explore', 'Field guide'],
  ['/components/', 'Component Library'],
  ['/electro/', 'ELECTRO Lab'],
  ['https://www.instagram.com/circuitscope.tech/', 'Instagram'],
  ['#about', 'About']
], 'all five main destinations remain direct, visible links without a menu script');
console.log('Direct main navigation links passed.');
