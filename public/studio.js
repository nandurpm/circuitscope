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

async function loadLatestReels() {
  const library = document.getElementById('explore');
  if (!library) return;

  try {
    const response = await fetch('https://feeds.behold.so/Ak3hnVrK1KrcMvPSf3tg', {
      credentials: 'omit'
    });
    if (!response.ok) return;

    const feed = await response.json();
    if (!Array.isArray(feed?.posts)) return;

    const section = document.createElement('section');
    section.className = 'library shell';
    section.setAttribute('aria-labelledby', 'latest-reels-title');

    const heading = document.createElement('h2');
    heading.id = 'latest-reels-title';
    heading.className = 'section-head';
    heading.textContent = 'Latest Instagram reels';

    const grid = document.createElement('div');
    grid.className = 'reels';
    const displayed = new Set();
    const posts = feed.posts.filter(post => post?.isReel === true)
      .sort((left, right) => (Date.parse(right.timestamp) || 0) - (Date.parse(left.timestamp) || 0));

    for (const post of posts) {
      const permalink = typeof post.permalink === 'string' &&
        post.permalink.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|p)\/([\w-]+)\/?(?:[?#].*)?$/i);
      if (!permalink || displayed.has(permalink[1])) continue;
      displayed.add(permalink[1]);

      const card = document.createElement('article');
      card.className = 'reel';

      const cover = post.sizes?.medium?.mediaUrl || post.thumbnailUrl;
      if (typeof cover === 'string' && /^https:\/\//i.test(cover)) {
        const poster = document.createElement('div');
        poster.className = 'poster';
        const image = document.createElement('img');
        image.src = cover;
        image.alt = '';
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        image.addEventListener('error', () => poster.remove(), {once: true});
        poster.append(image);
        card.append(poster);
      }

      const body = document.createElement('div');
      body.className = 'reel-body';
      const title = document.createElement('h3');
      const caption = typeof post.prunedCaption === 'string' ? post.prunedCaption : post.caption;
      const firstLine = typeof caption === 'string' ? caption.split(/\r?\n/).find(line => line.trim())?.trim() : '';
      const characters = Array.from(firstLine || '');
      title.textContent = characters.length > 100
        ? characters.slice(0, 100).join('').trimEnd() + '…'
        : firstLine || 'CircuitScope reel';

      const link = document.createElement('a');
      link.className = 'post-link';
      link.href = 'https://www.instagram.com/reel/' + permalink[1] + '/';
      link.textContent = 'Watch on Instagram';
      link.setAttribute('aria-label', 'Watch on Instagram: ' + title.textContent);
      body.append(title, link);
      card.append(body);
      grid.append(card);
    }

    if (displayed.size) {
      section.append(heading, grid);
      library.before(section);
    }
  } catch {
    // The existing reel library stays available if the external feed fails.
  }
}

loadLatestReels();
