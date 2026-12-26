const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('#topic-grid [data-category]')];
const results = document.querySelector('#results');
const input = document.querySelector('#topic-query');
const reset = document.querySelector('#topic-reset');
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
  results.textContent = visible + ' of ' + cards.length + ' field notes shown';
}
if (input) {
  function selectCategory(value) {
    category = value;
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === value));
    }
    updateTopics();
  }
  filters.forEach(button => button.addEventListener('click', () => selectCategory(button.dataset.filter)));
  input.addEventListener('input', updateTopics);
  reset.addEventListener('click', () => {
    input.value = '';
    selectCategory('all');
    input.focus();
  });
  document.querySelector('#topic-filters').hidden = false;
  document.querySelector('#topic-search').hidden = false;
  updateTopics();
  document.querySelector('#guide-search-status').hidden = false;
}
const dialogTemplate = document.querySelector('#reel-dialog-template');
if (dialogTemplate && Array.from(document.querySelectorAll('[data-reel-slot]')).some(link =>
    typeof circuitScopeReels !== 'undefined' && platform(circuitScopeReels[link.dataset.reelSlot]))) {
  dialogTemplate.after(dialogTemplate.content.cloneNode(true));
}
const player = document.querySelector('#player');
const embed = document.querySelector('#embed');
const title = document.querySelector('#player-title');
const original = document.querySelector('#original');
let trigger;
const captionPanel = document.querySelector('#player-caption');
const captionTitle = document.querySelector('#caption-title');
const official = document.querySelector('#official-embed');
const controls = document.querySelector('#slide-controls');
const previous = document.querySelector('#slide-prev');
const next = document.querySelector('#slide-next');
const counter = document.querySelector('#slide-count');
let active;

function showFrame() {
  if (!active) return;
  if (controls) controls.hidden = true;
  if (official) official.hidden = true;
  const frame = document.createElement('iframe');
  frame.className = active.src.includes('youtube-nocookie.com') ? 'video-embed' : 'instagram-embed';
  frame.title = title.textContent;
  frame.allow = 'encrypted-media; picture-in-picture; web-share; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = active.src;
  embed.replaceChildren(frame);
}
function showSlide() { showFrame(); }
function moveSlide(delta) {
  if (!active || controls.hidden) return;
  const index = active.index + delta;
  if (index < 0 || index >= active.slides.length) return;
  active.index = index;
  showSlide();
}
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
if (player) {
  previous?.addEventListener('click', () => moveSlide(-1));
  next?.addEventListener('click', () => moveSlide(1));
  official?.addEventListener('click', () => { showFrame(); original.focus(); });
  controls?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveSlide(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-platform-post]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const src = platform(link.href);
    if (!src) return;
    event.preventDefault();
    trigger = link;
    title.textContent = link.getAttribute('aria-label') ||
      document.getElementById('r-' + link.dataset.platformPost)?.textContent || 'Post viewer';
    original.href = link.href;
    original.hidden = false;
    if (captionPanel && captionTitle) {
      captionPanel.textContent = '';
      captionTitle.hidden = captionPanel.hidden = true;
    }
    active = {src, slides:[], index:0};
    showSlide();
    if (typeof player.showModal === 'function') player.showModal();
    else {
      player.setAttribute('open', '');
      player.setAttribute('data-fallback-open', '');
      document.body.style.overflow = 'hidden';
    }
  });
  function resetViewer() {
    active = undefined;
    embed.replaceChildren();
    for (const element of [controls, official, original, captionPanel, captionTitle]) if (element) element.hidden = true;
    if (captionPanel) captionPanel.textContent = '';
    original.removeAttribute('href');
    title.textContent = 'Post viewer';
    trigger?.focus({preventScroll:true});
  }
  player.addEventListener('close', resetViewer);
  player.addEventListener('click', event => {
    if (typeof player.showModal === 'function' || !event.target.closest?.('#player form[method="dialog"] button')) return;
    event.preventDefault();
    player.removeAttribute('open');
    player.removeAttribute('data-fallback-open');
    document.body.style.overflow = '';
    resetViewer();
  });
}



// Latest YouTube uploads, fetched automatically via /api/youtube-latest
// (the channel's public uploads feed). New videos and Shorts appear here
// with no code change. Click-to-play facade: nothing from YouTube loads
// until the visitor taps play, which also keeps the app WebView light.
async function loadLatestYouTubeVideos() {
  const grid = document.getElementById('youtube-grid');
  const status = document.getElementById('youtube-status');
  if (!grid || !status) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch('/api/youtube-latest', {credentials:'omit', signal:controller.signal});
    if (!response.ok) throw new Error('YouTube feed HTTP ' + response.status);
    const data = await response.json();
    const videos = Array.isArray(data?.videos) ? data.videos.filter(v => /^[\w-]{11}$/.test(v?.id || '')) : [];
    if (!videos.length) throw new Error('No videos in feed');
    for (const [index, video] of videos.slice(0, 9).entries()) {
      const card = document.createElement('article');
      card.className = 'youtube-card';
      const facade = document.createElement('button');
      facade.type = 'button';
      facade.className = 'youtube-facade';
      facade.setAttribute('aria-label', 'Play video: ' + (video.title || 'CircuitScope video'));
      const thumb = document.createElement('img');
      thumb.src = 'https://i.ytimg.com/vi/' + video.id + '/hqdefault.jpg';
      thumb.alt = '';
      thumb.width = 480; thumb.height = 360;
      // Eager thumbnails: lazy images below the fold do not reliably
      // trigger inside the Android app's embedded WebView.
      thumb.loading = index < 6 ? 'eager' : 'lazy';
      thumb.decoding = 'async';
      thumb.referrerPolicy = 'no-referrer';
      const play = document.createElement('span');
      play.className = 'youtube-play';
      play.setAttribute('aria-hidden', 'true');
      play.textContent = '▶';
      facade.append(thumb, play);
      facade.addEventListener('click', () => {
        const frame = document.createElement('iframe');
        frame.className = 'youtube-frame';
        frame.title = video.title || 'CircuitScope video';
        frame.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; web-share; fullscreen';
        frame.allowFullscreen = true;
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.src = 'https://www.youtube-nocookie.com/embed/' + video.id + '?autoplay=1&rel=0';
        facade.replaceWith(frame);
      }, {once:true});
      const body = document.createElement('div');
      body.className = 'youtube-card-body';
      const heading = document.createElement('h3');
      heading.textContent = video.title || 'CircuitScope video';
      body.append(heading);
      if (video.published) {
        const date = document.createElement('p');
        date.className = 'youtube-date';
        const parsed = new Date(video.published);
        date.textContent = Number.isNaN(parsed.getTime()) ? '' :
          parsed.toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'});
        if (date.textContent) body.append(date);
      }
      const watch = document.createElement('a');
      watch.className = 'channel-button youtube-watch';
      watch.href = 'https://www.youtube.com/watch?v=' + video.id;
      watch.target = '_blank';
      watch.rel = 'noopener noreferrer';
      watch.textContent = 'Watch on YouTube ↗';
      body.append(watch);
      card.append(facade, body);
      grid.append(card);
    }
    status.textContent = 'New uploads and Shorts appear here automatically. Tap a thumbnail to play it on this page.';
  } catch (error) {
    console.warn('CircuitScope YouTube feed unavailable', error);
    status.textContent = 'Latest videos could not be loaded here right now — use “Open YouTube channel” above to watch them on YouTube.';
  } finally {
    clearTimeout(timer);
  }
}
loadLatestYouTubeVideos();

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
