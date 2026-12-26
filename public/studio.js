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
const feedMedia = new WeakMap();
const captionPanel = document.querySelector('#player-caption');
const captionTitle = document.querySelector('#caption-title');
const official = document.querySelector('#official-embed');
const controls = document.querySelector('#slide-controls');
const previous = document.querySelector('#slide-prev');
const next = document.querySelector('#slide-next');
const counter = document.querySelector('#slide-count');
let active;

function mediaURL(value) {
  if (typeof value !== 'string') return;
  try {
    const u = new URL(value);
    const host = u.hostname;
    const allowed = ['behold.pictures', 'cdninstagram.com', 'fbcdn.net'].some(
      domain => host === domain || host.endsWith('.' + domain));
    if (allowed && u.protocol === 'https:' && !u.username && !u.password && !u.port) return u.href;
  } catch { /* Invalid media URL: use the official embed instead. */ }
}
function proxiedImageURL(value) {
  const source = mediaURL(value);
  if (!source) return undefined;
  // Behold's picture CDN is built for embedding and serves the image
  // directly; routing it through our proxy added a slow extra hop that
  // left covers and the viewer blank in the app's WebView on slow
  // connections. Only Instagram/Facebook CDN URLs (which block hotlink
  // referrers) still go through the first-party proxy.
  const host = new URL(source).hostname;
  if (host === 'behold.pictures' || host.endsWith('.behold.pictures')) return source;
  return '/api/instagram-image?url=' + encodeURIComponent(source);
}
function mediaItem(item) {
  if (!item) return;
  if (item.mediaType === 'VIDEO' || item.isReel === true) {
    const src = mediaURL(item.mediaUrl);
    if (src) return {kind:'video', src, poster:mediaURL(item.sizes?.large?.mediaUrl) || mediaURL(item.thumbnailUrl)};
  } else if (item.mediaType === 'IMAGE') {
    const src = [item.sizes?.large?.mediaUrl, item.sizes?.full?.mediaUrl,
      item.sizes?.medium?.mediaUrl, item.mediaUrl].map(mediaURL).find(Boolean);
    if (src) return {kind:'image', src, alt:typeof item.altText === 'string' ? item.altText : ''};
  }
}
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
function showSlide() {
  if (!active) return;
  const {slides, index} = active;
  const slide = slides[index];
  if (!slide) { showFrame(); return; }
  const item = document.createElement(slide.kind === 'video' ? 'video' : 'img');
  item.className = 'viewer-content';
  if (slide.kind === 'video') {
    item.controls = true;
    item.playsInline = true;
    item.preload = 'metadata';
    if (slide.poster) item.poster = proxiedImageURL(slide.poster) || slide.poster;
    item.setAttribute('aria-label', title.textContent);
  } else {
    item.alt = slide.alt || (slides.length > 1 ? 'Slide ' + (index + 1) + ': ' : '') + title.textContent;
  }
  item.referrerPolicy = 'no-referrer';
  const current = active;
  let triedDirectImage = false;
  item.addEventListener('error', () => {
    if (active !== current || embed.firstElementChild !== item) return;
    // A proxied photo can fail while the original CDN copy still works.
    if (slide.kind === 'image' && !triedDirectImage && item.src !== slide.src) {
      triedDirectImage = true;
      item.src = slide.src;
      return;
    }
    // Behold's signed media URLs expire (the current reel's direct video URL
    // returns 403), while the official Instagram embed resolves fresh media,
    // so fall back to the embed instead of leaving a dead error message.
    if (current.src) { showFrame(); return; }
    const message = document.createElement('p');
    message.className = 'instagram-media-error';
    message.textContent = 'This media could not be loaded. Use “Open original” to view the Instagram post.';
    controls.hidden = true;
    official.hidden = true;
    embed.replaceChildren(message);
  });
  item.src = slide.kind === 'image' ? proxiedImageURL(slide.src) || slide.src : slide.src;
  embed.replaceChildren(item);
  if (slide.kind === 'image') {
    // A stalled image load (slow connection in the app WebView) must not
    // leave a blank viewer: if nothing has rendered shortly, fall back
    // to the official Instagram embed, which resolves fresh media.
    const loadTimer = setTimeout(() => {
      if (active !== current || embed.firstElementChild !== item) return;
      if (!item.complete || !item.naturalWidth) {
        if (current.src) showFrame();
      }
    }, 10000);
    item.addEventListener('load', () => clearTimeout(loadTimer), {once:true});
  }
  if (slide.kind === 'video' && typeof item.play === 'function') {
    // Opening the viewer was the user's play intent; browsers that still
    // block audible autoplay simply leave the video paused with controls.
    item.play()?.catch?.(() => {});
  }
  controls.hidden = slides.length < 2;
  official.hidden = false;
  counter.textContent = (index + 1) + ' / ' + slides.length;
  previous.setAttribute('aria-disabled', String(index === 0));
  next.setAttribute('aria-disabled', String(index === slides.length - 1));
}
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
    const post = feedMedia.get(link);
    title.textContent = post?.label || link.getAttribute('aria-label') ||
      document.getElementById('r-' + link.dataset.platformPost)?.textContent || 'Post viewer';
    original.href = link.href;
    original.hidden = false;
    if (captionPanel && captionTitle) {
      captionPanel.textContent = post?.caption || '';
      captionTitle.hidden = captionPanel.hidden = !captionPanel.textContent;
    }
    active = {src, slides:post?.slides || [], index:0};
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

function instagramGalleryEntries(feedPosts) {
  const entries = [];
  const displayed = new Set();
  const posts = feedPosts.filter(post => post?.isReel === true || ['IMAGE', 'CAROUSEL_ALBUM', 'VIDEO'].includes(post?.mediaType))
    .sort((left, right) => (Date.parse(right.timestamp) || 0) - (Date.parse(left.timestamp) || 0));

  for (const post of posts) {
    const permalink = typeof post.permalink === 'string' &&
      post.permalink.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:reel|p)\/([\w-]+)\/?(?:[?#].*)?$/i);
    if (!permalink || displayed.has(permalink[1])) continue;
    displayed.add(permalink[1]);
    entries.push({post, shortcode:permalink[1]});
  }
  return entries;
}

// Photos need a readable rendition in the feed itself, not just in the full viewer.
function instagramCoverCandidates(post, firstImage, isPhoto) {
  const thumb = post.thumbnailUrl ? {mediaUrl:post.thumbnailUrl} : null;
  const originalPhoto = isPhoto ? {mediaUrl:post.mediaUrl} : null;
  const childOriginal = firstImage?.mediaUrl ? {mediaUrl:firstImage.mediaUrl} : null;
  const sources = isPhoto
    ? [post.sizes?.medium, post.sizes?.small, post.sizes?.large, originalPhoto, post.sizes?.full, thumb]
    : [post.sizes?.small, thumb, post.sizes?.medium,
      firstImage?.sizes?.small, firstImage?.sizes?.medium, childOriginal];
  const seen = new Set();
  return sources.flatMap(source => {
    const src = mediaURL(source?.mediaUrl);
    if (!src || seen.has(src)) return [];
    seen.add(src);
    return [{src, width:Number(source.width), height:Number(source.height)}];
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
    section.id = 'latest-instagram';
    section.className = 'library shell';
    section.setAttribute('aria-labelledby', 'latest-instagram-title');

    const heading = document.createElement('h2');
    heading.id = 'latest-instagram-title';
    heading.className = 'section-head';
    heading.textContent = 'Latest on Instagram';

    const grid = document.createElement('div');
    grid.className = 'instagram-grid';
    const entries = instagramGalleryEntries(feed.posts);
    for (const [index, {post, shortcode}] of entries.entries()) {
      const reel = post.isReel === true;
      const album = !reel && post.mediaType === 'CAROUSEL_ALBUM';
      const type = reel ? 'Reel' : album ? 'Carousel' : post.mediaType === 'VIDEO' ? 'Video' : 'Photo';
      const card = document.createElement('article');
      card.className = type === 'Photo' ? 'reel instagram-card instagram-card--photo' : 'reel instagram-card';

      const firstImage = Array.isArray(post.children)
        ? post.children.find(child => child?.mediaType === 'IMAGE') : undefined;
      const isPhoto = type === 'Photo' && post.mediaType === 'IMAGE';
      const covers = instagramCoverCandidates(post, firstImage, isPhoto);
      const caption = [post.caption, post.prunedCaption].find(value => typeof value === 'string' && value.trim())?.trim() || '';
      const slides = album && Array.isArray(post.children) ? post.children.map(mediaItem) : [mediaItem(post)];
      const fullSlides = slides.length && slides.every(Boolean) ? slides : [];
      let poster;
      if (covers.length) {
        poster = document.createElement('div');
        poster.className = isPhoto ? 'instagram-cover instagram-cover--photo' : 'instagram-cover';
        const image = document.createElement('img');
        const alt = post.altText || firstImage?.altText;
        image.alt = typeof alt === 'string' ? alt : '';
        // The auto-fetched feed is small, and lazy covers below the fold do
        // not reliably trigger inside the Android app's embedded WebView
        // (only the first few photos appeared there), so load covers eagerly
        // and only defer a much longer feed beyond the first dozen cards.
        image.loading = index < 12 ? 'eager' : 'lazy';
        image.fetchPriority = index < 2 ? 'high' : 'auto';
        image.decoding = 'async';
        image.referrerPolicy = 'no-referrer';
        let candidate = 0;
        function loadCover() {
          const rendition = covers[candidate++];
          if (!rendition) {
            const message = document.createElement('span');
            message.textContent = isPhoto ? 'Photo preview unavailable' : 'Media preview unavailable';
            message.setAttribute('role', 'status');
            poster.className += ' instagram-cover-error';
            poster.replaceChildren(message);
            return;
          }
          const {src, width, height} = rendition;
          if (Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0) {
            image.width = width;
            image.height = height;
          } else {
            image.removeAttribute('width');
            image.removeAttribute('height');
          }
          image.src = proxiedImageURL(src) || src;
        }
        image.addEventListener('error', loadCover);
        // Reserve the cover's space up front so the card never collapses
        // to an empty strip while the image is still loading.
        const first = covers[0];
        if (first && first.width > 0 && first.height > 0) {
          poster.style.aspectRatio = first.width + ' / ' + first.height;
        }
        poster.append(image);
        card.append(poster);
        loadCover();
      }

      const body = document.createElement('div');
      body.className = 'reel-body';
      const title = document.createElement('h3');
      const firstLine = typeof caption === 'string' ? caption.split(/\r?\n/).find(line => line.trim())?.trim() : '';
      const characters = Array.from(firstLine || '');
      title.textContent = characters.length > 100
        ? characters.slice(0, 100).join('').trimEnd() + '…'
        : firstLine || 'CircuitScope ' + type.toLowerCase();

      const link = document.createElement('a');
      link.className = 'channel-button instagram-action';
      link.href = post.permalink.split(/[?#]/)[0];
      link.dataset.platformPost = shortcode;
      link.textContent = reel ? 'Watch Reel' : album ? 'View full carousel' : type === 'Video' ? 'Play video' : 'View full photo';
      link.setAttribute('aria-label', link.textContent + ': ' + title.textContent);
      const label = document.createElement('p');
      label.className = 'eyebrow instagram-kind';
      label.textContent = type;
      body.append(label, title);
      if (caption && caption !== title.textContent) {
        const preview = document.createElement('p');
        const rest = caption.startsWith(firstLine || '') ? caption.slice(firstLine?.length || 0).trim() : caption;
        const previewChars = Array.from(rest);
        preview.className = 'instagram-preview';
        preview.textContent = previewChars.length > 180 ? previewChars.slice(0, 180).join('').trimEnd() + '…' : rest;
        if (rest) body.append(preview);
      }
      feedMedia.set(link, {label:title.textContent, caption, slides:fullSlides});
      // Tapping the cover itself opens the viewer too, not just the button.
      if (poster) {
        poster.style.cursor = 'pointer';
        poster.addEventListener('click', () => link.click());
      }
      body.append(link);
      card.append(body);
      grid.append(card);
    }

    if (entries.length) {
      section.append(heading, grid);
      library.before(section);
    }
  } catch (error) {
    console.warn('CircuitScope Instagram feed unavailable', error);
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
