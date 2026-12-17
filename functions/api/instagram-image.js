const MEDIA_HOSTS = ['behold.pictures', 'cdninstagram.com', 'fbcdn.net'];
const IMAGE_TYPES = new Set(['image/avif', 'image/gif', 'image/jpeg', 'image/png', 'image/webp']);
const REDIRECTS = new Set([301, 302, 303, 307, 308]);
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

function trustedMediaURL(raw) {
  try {
    const url = new URL(raw);
    const hostAllowed = MEDIA_HOSTS.some(host => url.hostname === host || url.hostname.endsWith('.' + host));
    if (!hostAllowed || url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    return url;
  } catch {
    return null;
  }
}

function failure(status, message) {
  return new Response(message, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

async function readImageBody(response) {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const {value, done} = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_IMAGE_BYTES) {
        await reader.cancel().catch(() => {});
        return undefined;
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => {});
    return null;
  } finally {
    reader.releaseLock();
  }
  if (!total) return null;
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

export async function onRequest({request}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const response = failure(405, 'Method not allowed');
    response.headers.set('Allow', 'GET, HEAD');
    return response;
  }

  const raw = new URL(request.url).searchParams.get('url');
  if (!raw || raw.length > 4096) return failure(400, 'Invalid image URL');

  let source = trustedMediaURL(raw);
  if (!source) return failure(400, 'Image host not allowed');

  let upstream;
  for (let hop = 0; hop <= 4; hop++) {
    try {
      upstream = await fetch(source.href, {
        method: request.method,
        headers: {Accept: 'image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8'},
        redirect: 'manual',
        signal: request.signal,
      });
    } catch {
      return failure(502, 'Image source unavailable');
    }

    if (!REDIRECTS.has(upstream.status)) break;
    const location = upstream.headers.get('location');
    await upstream.body?.cancel().catch(() => {});
    if (!location || hop === 4) return failure(502, 'Image redirect unavailable');
    let next;
    try { next = trustedMediaURL(new URL(location, source).href); } catch { return failure(502, 'Image redirect unavailable'); }
    if (!next) return failure(502, 'Image redirect host not allowed');
    source = next;
  }

  if (!upstream?.ok) {
    await upstream?.body?.cancel().catch(() => {});
    return failure(502, 'Image source returned an error');
  }

  const finalURL = upstream.url ? trustedMediaURL(upstream.url) : source;
  if (!finalURL) {
    await upstream.body?.cancel().catch(() => {});
    return failure(502, 'Image source host not allowed');
  }

  const contentType = (upstream.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  if (!IMAGE_TYPES.has(contentType)) {
    await upstream.body?.cancel().catch(() => {});
    return failure(502, 'Image source returned an unsupported type');
  }

  const contentLength = upstream.headers.get('content-length');
  if (contentLength && (!/^\d+$/.test(contentLength) || Number(contentLength) > MAX_IMAGE_BYTES)) {
    await upstream.body?.cancel().catch(() => {});
    return failure(/^\d+$/.test(contentLength) ? 413 : 502,
      /^\d+$/.test(contentLength) ? 'Image is too large' : 'Image source returned invalid size');
  }

  const body = request.method === 'HEAD' ? null : await readImageBody(upstream);
  if (request.method !== 'HEAD' && body === undefined) return failure(413, 'Image is too large');
  if (request.method !== 'HEAD' && !body) return failure(502, 'Image source returned an empty or unreadable body');

  const headers = new Headers({
    'Cache-Control': 'public, max-age=900, s-maxage=86400, stale-while-revalidate=3600',
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
  });
  if (body) headers.set('Content-Length', String(body.byteLength));
  else if (contentLength) headers.set('Content-Length', contentLength);

  return new Response(body, {status: 200, headers});
}
