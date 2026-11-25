const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('[data-category]')];
const results = document.querySelector('#results');
filters.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.filter;
  let visible = 0;
  for (const card of cards) {
    card.hidden = category !== 'all' && card.dataset.category !== category;
    if (!card.hidden) visible++;
  }
  for (const filter of filters) filter.setAttribute('aria-pressed', String(button === filter));
  results.textContent = visible + ' reels shown.';
}));
const player = document.querySelector('#player');
const embed = document.querySelector('#embed');
const title = document.querySelector('#player-title');
const original = document.querySelector('#original');
let trigger;
function platform(url) {
  const u = new URL(url);
  if (u.protocol !== 'https:') return;
  const host = u.hostname;
  let id;
  if (['www.youtube.com','youtube.com','youtu.be'].includes(host)) {
    id = host === 'youtu.be' ? u.pathname.split('/')[1] : u.searchParams.get('v') || u.pathname.match(/^\/shorts\/([^/]+)\/?$/)?.[1];
    if (/^[\w-]{11}$/.test(id || '')) return 'https://www.youtube-nocookie.com/embed/' + id;
  }
  if (['www.instagram.com','instagram.com'].includes(host)) {
    const match = u.pathname.match(/^\/(reel|p)\/([\w-]+)\/?$/);
    if (match) return 'https://www.instagram.com/' + match[1] + '/' + match[2] + '/embed/';
  }
}
for (const link of document.querySelectorAll('[data-reel-slot]')) {
  const key = link.dataset.reelSlot;
  const url = circuitScopeReels[key];
  if (!url) continue;
  try {
    if (!platform(url)) continue;
    link.href = url;
    link.dataset.platformPost = key;
    link.textContent = 'Watch this Reel';
    link.hidden = false;
  } catch {
    // A malformed catalog entry never replaces the working profile link.
  }
}
if (typeof player.showModal === 'function') {
  for (const link of document.querySelectorAll('a[data-platform-post]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const src = platform(link.href);
      if (!src) return;
      event.preventDefault();
      trigger = link;
      const label = document.getElementById('r-' + link.dataset.platformPost).textContent;
      title.textContent = label;
      original.href = link.href;
      const frame = document.createElement('iframe');
      frame.title = label;
      frame.allow = 'accelerometer; encrypted-media; picture-in-picture; web-share; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = src;
      embed.replaceChildren(frame);
      player.showModal();
    });
  }
  player.addEventListener('close', () => {
    embed.replaceChildren();
    trigger?.focus({preventScroll:true});
  });
}
