import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import {extractChannelId, parseUploadsFeed} from '../functions/api/youtube-latest.js';

test('extracts the channel ID from a channel page', () => {
  assert.equal(
    extractChannelId('{"channelId":"UCabcdefghijklmnopqrstuv"}'),
    'UCabcdefghijklmnopqrstuv');
  assert.equal(extractChannelId('<link href="https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv">'),
    'UCabcdefghijklmnopqrstuv');
  assert.equal(extractChannelId('no id here'), null);
});

test('parses uploads feed entries in order', () => {
  const xml = `<feed>
    <entry><yt:videoId>abcdefghijk</yt:videoId><title>Relay &amp; diode</title>
      <published>2026-12-31T10:30:00+00:00</published></entry>
    <entry><yt:videoId>lmnopqrstuv</yt:videoId><title><![CDATA[Short: fan]]></title>
      <published>2026-12-30T10:30:00+00:00</published></entry>
    <entry><title>broken</title></entry>
  </feed>`;
  assert.deepEqual(parseUploadsFeed(xml), [
    {id: 'abcdefghijk', title: 'Relay & diode', published: '2026-12-31T10:30:00+00:00'},
    {id: 'lmnopqrstuv', title: 'Short: fan', published: '2026-12-30T10:30:00+00:00'},
  ]);
});

test('homepage auto-fetches YouTube and no longer uses the Behold feed', async () => {
  const [index, studio, routes] = await Promise.all([
    readFile(new URL('../public/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/studio.js', import.meta.url), 'utf8'),
    readFile(new URL('../public/_routes.json', import.meta.url), 'utf8'),
  ]);
  assert.match(index, /id="latest-videos"/);
  assert.match(studio, /\/api\/youtube-latest/);
  assert.match(studio, /youtube-nocookie\.com\/embed\//);
  assert.doesNotMatch(studio, /behold/i);
  assert.doesNotMatch(studio, /instagram-image/);
  assert.match(routes, /\/api\/youtube-latest/);
  assert.doesNotMatch(routes, /instagram-image/);
});
