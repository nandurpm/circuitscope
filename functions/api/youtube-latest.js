// Latest CircuitScope YouTube uploads, fetched automatically.
//
// Resolves the channel handle to its channel ID, then reads the channel's
// public uploads RSS feed (no API key). New videos and Shorts therefore
// appear on the site with no code change. Responses are edge-cached.

const CHANNEL_HANDLE = '@circuitscope.tech.1';
const MAX_VIDEOS = 12;

function jsonResponse(body, status = 200, cache = 'public, max-age=900, s-maxage=3600') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Cache-Control': cache,
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function decodeEntities(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&')
    .trim();
}

export function parseUploadsFeed(xml) {
  const videos = [];
  for (const entry of xml.split('<entry>').slice(1)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    if (!id) continue;
    const title = decodeEntities(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '');
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1] || '';
    videos.push({id, title, published});
    if (videos.length >= MAX_VIDEOS) break;
  }
  return videos;
}

export function extractChannelId(html) {
  return html.match(/"channelId":"(UC[\w-]{22})"/)?.[1]
    || html.match(/channel\/(UC[\w-]{22})/)?.[1]
    || null;
}

async function fetchText(url, signal) {
  const response = await fetch(url, {
    headers: {'Accept-Language': 'en', 'User-Agent': 'CircuitScope site (circuitscope.pages.dev)'},
    signal,
  });
  if (!response.ok) throw new Error('Upstream HTTP ' + response.status);
  return response.text();
}

export async function onRequest({request}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const response = jsonResponse({error: 'Method not allowed'}, 405, 'no-store');
    response.headers.set('Allow', 'GET, HEAD');
    return response;
  }
  try {
    const channelPage = await fetchText(
      'https://www.youtube.com/' + CHANNEL_HANDLE, request.signal);
    const channelId = extractChannelId(channelPage);
    if (!channelId) throw new Error('Channel ID not found');
    const feed = await fetchText(
      'https://www.youtube.com/feeds/videos.xml?channel_id=' + channelId, request.signal);
    const videos = parseUploadsFeed(feed);
    if (!videos.length) throw new Error('Uploads feed empty');
    return jsonResponse({channel: CHANNEL_HANDLE, videos});
  } catch {
    return jsonResponse({error: 'Latest videos unavailable'}, 502, 'no-store');
  }
}
