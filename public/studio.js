const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('#topic-grid [data-category]')];
const results = document.querySelector('#results');
const input = document.querySelector('#topic-query');
let category = 'all';
const normalize = text => text.normalize('NFC').trim().toLowerCase();
const searchable = new Map(cards.map(card => [card, normalize(card.textContent)]));
function updateTopics() {
  const words = normalize(input.value).split(/\s+/u).filter(Boolean);
  let visible = 0;
  for (const card of cards) {
    const matchesCategory = category === 'all' || card.dataset.category === category;
    card.hidden = !matchesCategory || !words.every(word => searchable.get(card).includes(word));
    if (!card.hidden) visible++;
  }
  document.querySelector('#no-topics').hidden = visible > 0;
  results.textContent = visible === 1 ? '1 topic shown.' : visible + ' topics shown.';
}
if (input) {
  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    for (const filter of filters) filter.setAttribute('aria-pressed', String(button === filter));
    updateTopics();
  }));
  input.addEventListener('input', updateTopics);
  document.querySelector('#topic-filters').hidden = false;
  document.querySelector('#topic-search').hidden = false;
}
const player = document.querySelector('#player');
const embed = document.querySelector('#embed');
const title = document.querySelector('#player-title');
const original = document.querySelector('#original');
let trigger;
function platform(url) {
  let u;
  try { u = new URL(url); } catch { return; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return;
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
  const url = typeof circuitScopeReels === 'undefined' ? null : circuitScopeReels[key];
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
  document.addEventListener('click', event => {
      const link = event.target.closest?.('a[data-platform-post]');
      if (!link) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const src = platform(link.href);
      if (!src) return;
      event.preventDefault();
      trigger = link;
      const label = link.getAttribute('aria-label') || document.getElementById('r-' + link.dataset.platformPost)?.textContent || 'Reel player';
      title.textContent = label;
      original.href = link.href;
      original.hidden = false;
      const frame = document.createElement('iframe');
      frame.title = label;
      frame.allow = 'accelerometer; encrypted-media; picture-in-picture; web-share; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = src;
      embed.replaceChildren(frame);
      player.showModal();
  });
  player.addEventListener('close', () => {
    embed.replaceChildren();
    original.hidden = true;
    original.removeAttribute('href');
    title.textContent = 'Reel player';
    trigger?.focus({preventScroll:true});
  });
}

async function loadLatestInstagramPosts() {
  const library = document.getElementById('explore');
  if (!library) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://feeds.behold.so/Ak3hnVrK1KrcMvPSf3tg', {
      credentials: 'omit',
      signal: controller.signal
    });
    if (!response.ok) throw new Error('Feed HTTP ' + response.status);

    const feed = await response.json();
    if (feed?.username !== 'circuitscope.tech' || !Array.isArray(feed.posts)) throw new Error('Invalid feed format');

    const section = document.createElement('section');
    section.className = 'library shell';
    section.setAttribute('aria-labelledby', 'latest-instagram-title');

    const heading = document.createElement('h2');
    heading.id = 'latest-instagram-title';
    heading.className = 'section-head';
    heading.textContent = 'Latest on Instagram';

    const grid = document.createElement('div');
    grid.className = 'reels';
    const displayed = new Set();
    const posts = feed.posts.filter(post => post?.isReel === true || ['IMAGE', 'CAROUSEL_ALBUM'].includes(post?.mediaType))
      .sort((left, right) => (Date.parse(right.timestamp) || 0) - (Date.parse(left.timestamp) || 0));

    for (const post of posts) {
      const permalink = typeof post.permalink === 'string' &&
        post.permalink.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|p)\/([\w-]+)\/?(?:[?#].*)?$/i);
      if (!permalink || displayed.has(permalink[1])) continue;
      displayed.add(permalink[1]);

      const reel = post.isReel === true;
      const album = !reel && post.mediaType === 'CAROUSEL_ALBUM';
      const type = reel ? 'Reel' : album ? 'Carousel' : 'Photo';
      const card = document.createElement('article');
      card.className = 'reel';

      const firstImage = Array.isArray(post.children)
        ? post.children.find(child => child?.mediaType === 'IMAGE') : undefined;
      const covers = [post.sizes?.medium?.mediaUrl, post.thumbnailUrl,
        !reel && post.mediaType === 'IMAGE' && post.mediaUrl,
        firstImage?.sizes?.medium?.mediaUrl, firstImage?.mediaUrl];
      const cover = covers.find(value => {
        if (typeof value !== 'string') return false;
        try {
          const url = new URL(value);
          return url.protocol === 'https:' && !url.username && !url.password && !url.port;
        } catch { return false; }
      });
      if (cover) {
        const poster = document.createElement('div');
        poster.className = reel ? 'poster' : 'poster instagram-photo';
        const image = document.createElement('img');
        image.src = cover;
        const alt = post.altText || firstImage?.altText;
        image.alt = typeof alt === 'string' ? alt : '';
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
        : firstLine || 'CircuitScope ' + type.toLowerCase();

      const link = document.createElement('a');
      link.className = 'post-link';
      link.href = post.permalink.split(/[?#]/)[0];
      link.dataset.platformPost = permalink[1];
      link.textContent = reel ? 'Watch Reel' : album ? 'View carousel' : 'View photo';
      link.setAttribute('aria-label', link.textContent + ': ' + title.textContent);
      const label = document.createElement('p');
      label.className = 'eyebrow instagram-kind';
      label.textContent = type;
      body.append(label, title, link);
      card.append(body);
      grid.append(card);
    }

    if (displayed.size) {
      section.append(heading, grid);
      library.after(section);
      document.querySelector('#feed-status').textContent = 'Browse the field notes below and find the latest Instagram posts further down, or visit';
    } else {
      document.querySelector('#feed-status').textContent = 'Read the field notes below. For more, visit';
    }
  } catch (error) {
    console.warn('CircuitScope Instagram feed unavailable', error);
    document.querySelector('#feed-status').textContent = 'Read the field notes below. For more, visit';
  } finally {
    clearTimeout(timer);
  }
}

loadLatestInstagramPosts();

const copyButton = document.getElementById('share-note');
if (copyButton) {
  const copyFallback = document.getElementById('copy-fallback');
  const copyURL = document.getElementById('copy-url');
  const copyStatus = document.getElementById('copy-status');
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyURL.value);
      copyFallback.hidden = true;
      copyStatus.textContent = 'Link copied.';
    } catch {
      copyFallback.hidden = false;
      copyURL.focus();
      copyURL.select();
      copyStatus.textContent = 'Select and copy this link to share the field note.';
    }
  });
}
