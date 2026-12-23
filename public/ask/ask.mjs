import { searchCircuitScope, isCircuitScopeUrl, SEARCH_INDEX_PATH } from '/assets/ask-search.mjs';
import { answerFormat, checkArtifact } from '/assets/ask-format.mjs';

const MAX_QUESTION = 400;
const MAX_RESULTS = 6;
const INDEX_TIMEOUT_MS = 3000;
const ANSWER_TIMEOUT_MS = 13000;
const form = document.querySelector('#ask-form');
const questionField = document.querySelector('#ask-question');
const examples = document.querySelector('#ask-examples');
const output = document.querySelector('#ask-output');
const answerStatus = document.querySelector('#ask-answer-status');
const answerText = document.querySelector('#ask-answer');
const artifactHost = document.querySelector('#ask-artifact');
const formatField = document.querySelector('#ask-format');
const answerMode = document.querySelector('#ask-mode');
const resultStatus = document.querySelector('#ask-results-status');
const resultsList = document.querySelector('#ask-results');
let indexPromise;
let requestNumber = 0;
let currentController;

function fetchIndex() {
  if (!indexPromise) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), INDEX_TIMEOUT_MS);
    indexPromise = fetch(SEARCH_INDEX_PATH, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Index unavailable');
        return response.json();
      })
      .catch(error => {
        indexPromise = undefined; // a network failure must not permanently disable search
        throw error;
      })
      .finally(() => clearTimeout(timer));
  }
  return indexPromise;
}

async function fetchAnswer(question, format, controller) {
  const timeout = setTimeout(() => controller.abort(), ANSWER_TIMEOUT_MS);
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      mode: 'same-origin',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ question, format }),
      signal: controller.signal,
    });
    if (response.status === 429) {
      const header = response.headers.get('Retry-After')?.trim() ?? '';
      // The Pages endpoint returns whole seconds. Ignore missing/implausible headers.
      const seconds = /^\d{1,5}$/u.test(header) ? Number(header) : 0;
      return { mode: 'rate-limit', retryAt: seconds > 0 && seconds <= 86400 ? Date.now() + seconds * 1000 : null };
    }
    if (!response.ok) return { mode: 'unavailable' };
    return await response.json();
  } catch {
    return { mode: 'unavailable' };
  } finally {
    clearTimeout(timeout);
  }
}

function setAnswerMode(label, message) {
  answerMode.textContent = label;
  answerMode.hidden = !label;
  answerStatus.textContent = message;
}

function renderLinks(rows) {
  const cards = [];
  const urls = new Set();
  for (const row of rows) {
    const { url, title, excerpt, label } = row ?? {};
    if (typeof url !== 'string' || !isCircuitScopeUrl(url) || urls.has(url) ||
        typeof title !== 'string' || !title.trim()) continue;
    const card = document.createElement('li');
    const category = document.createElement('p');
    category.className = 'label';
    category.textContent = typeof label === 'string' ? label : 'CircuitScope guide';
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    // Only local index rows create links. Never interpret AI output as markup or a URL.
    link.setAttribute('href', url);
    link.setAttribute('dir', 'auto');
    link.textContent = title;
    heading.append(link);
    card.append(category, heading);
    if (typeof excerpt === 'string' && excerpt.trim()) {
      const snippet = document.createElement('p');
      snippet.className = 'ask-excerpt';
      snippet.setAttribute('dir', 'auto');
      snippet.textContent = excerpt;
      card.append(snippet);
    }
    cards.push(card);
    urls.add(url);
    if (cards.length === MAX_RESULTS) break;
  }
  resultsList.replaceChildren(...cards);
  return urls;
}

async function runLocalSearch(number, question) {
  try {
    const index = await fetchIndex();
    const lang = /[\u0B80-\u0BFF]/u.test(question) ? 'ta' : 'en';
    const rows = searchCircuitScope(index, question, { limit: MAX_RESULTS, lang });
    if (number !== requestNumber) return { urls: new Set(), rows: [], searchLoaded: false };
    const urls = renderLinks(rows);
    resultStatus.textContent = urls.size
      ? `${urls.size} matching CircuitScope ${urls.size === 1 ? 'page' : 'pages'}.`
      : 'No matching pages. Try a part name, acronym, or shorter question.';
    return { urls, rows, searchLoaded: true };
  } catch {
    if (number === requestNumber) resultStatus.textContent = 'Site search couldn’t load. Try again or browse the guides below.';
    return { urls: new Set(), rows: [], searchLoaded: false };
  }
}

function revealAnswer(text, number) {
  const words = text.match(/\S+\s*/gu) || [text];
  answerText.hidden = false;
  if (words.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    answerText.textContent = text;
    return;
  }
  const start = performance.now();
  const duration = Math.min(600, words.length * 23);
  answerText.setAttribute('aria-hidden', 'true');
  function tick(now) {
    if (number !== requestNumber) return;
    const end = Math.min(words.length, 1 + Math.floor((now - start) * words.length / duration));
    answerText.textContent = words.slice(0, end).join('');
    if (end < words.length) requestAnimationFrame(tick);
    else answerText.removeAttribute('aria-hidden');
  }
  requestAnimationFrame(tick);
}

function renderArtifact(artifact) {
  const make = (tag, value) => {
    const el = document.createElement(tag);
    if (typeof value === 'string') el.textContent = value;
    el.dir = 'auto';
    return el;
  };
  if (artifact.kind === 'table') {
    const table = make('table');
    table.append(make('caption', artifact.caption || 'Comparison table'));
    const header = make('tr');
    for (const label of artifact.columns) {
      const col = make('th', label);
      col.scope = 'col';
      header.append(col);
    }
    const thead = make('thead');
    thead.append(header);
    table.append(thead);
    const body = make('tbody');
    for (const values of artifact.rows) {
      const row = make('tr');
      for (const value of values) row.append(make('td', value));
      body.append(row);
    }
    table.append(body);
    artifactHost.append(table);
    artifactHost.tabIndex = 0;
    artifactHost.setAttribute('aria-label', 'Scrollable table');
    artifactHost.setAttribute('role', 'region');
  } else {
    const list = make('ol');
    list.className = 'ask-flow';
    list.setAttribute('aria-label', 'Flowchart steps');
    for (const step of artifact.steps) list.append(make('li', step));
    artifactHost.append(list);
  }
  artifactHost.hidden = false;
}

function showSearchTable(rows) {
  if (!rows.length) return;
  renderArtifact({ kind: 'table', caption: 'From the site index (not AI)', columns: ['CircuitScope page', 'Published excerpt'],
    rows: rows.slice(0, 3).map(row => [row.title, row.excerpt || row.label || 'Open the related guide.']) });
}

function showPublishedExcerpt(rows, urls, question) {
  const withExcerpt = rows.filter(item => urls.has(item.url) && typeof item.excerpt === 'string' && item.excerpt.trim());
  const key = text => text.normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim();
  const exactTopic = key(question).replace(/^(?:what (?:is|are) |define )(?:a[n]? |the )?/u, '').replace(/[?.!]+$/u, '').trim();
  const row = withExcerpt.find(item => key(item.title) === exactTopic) ?? withExcerpt[0];
  if (!row) return;
  const label = document.createElement('p');
  label.className = 'label';
  label.textContent = 'Published CircuitScope excerpt (not AI)';
  const excerpt = document.createElement('p');
  excerpt.className = 'ask-answer-text';
  excerpt.dir = 'auto';
  excerpt.textContent = row.excerpt;
  const link = document.createElement('a');
  link.href = row.url;
  link.dir = 'auto';
  link.textContent = row.title;
  artifactHost.append(label, excerpt, link);
  artifactHost.hidden = false;
}

function fallbackMessage(response, format, searchLoaded, hasResults) {
  if (response?.mode === 'rate-limit') {
    const retry = response.retryAt && response.retryAt > Date.now() ? new Intl.DateTimeFormat(undefined, {
      month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short',
    }).format(response.retryAt) : null;
    return 'The AI request limit has been reached. ' +
      (retry ? 'Try AI again after ' + retry + '. ' : 'Try AI again later. ') + 'Site search is still available.';
  }
  if (response?.mode === 'unavailable') {
    return 'Couldn’t reach the AI service. Site search runs separately.';
  }
  if (searchLoaded && !hasResults) {
    return 'No CircuitScope sources matched. A general AI answer is unavailable right now.';
  }
  return format === 'flowchart'
    ? 'An AI flowchart is unavailable right now. Try again later or open a related guide.'
    : 'An AI answer is unavailable right now. Try again later or open a related guide.';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const question = questionField.value.trim();
  if (!question || question.length > MAX_QUESTION) {
    questionField.setCustomValidity('Enter a question of up to 400 characters.');
    questionField.reportValidity();
    return;
  }
  const searchOnly = event.submitter?.value === 'search';
  const number = ++requestNumber;
  const format = answerFormat(question, formatField.value);
  currentController?.abort();
  currentController = new AbortController();
  output.hidden = false;
  answerText.hidden = true;
  answerText.textContent = '';
  answerText.removeAttribute('aria-hidden');
  artifactHost.hidden = true;
  artifactHost.replaceChildren();
  artifactHost.removeAttribute('tabindex');
  artifactHost.removeAttribute('aria-label');
  artifactHost.removeAttribute('role');
  resultsList.replaceChildren();
  resultStatus.textContent = 'Searching published CircuitScope pages…';
  setAnswerMode(
    searchOnly ? 'Search only' : '',
    searchOnly ? 'Site search selected. No AI request was sent.' : 'Looking for an AI answer. Site search runs separately.',
  );

  const localRun = runLocalSearch(number, question);
  if (searchOnly) {
    const { rows } = await localRun;
    if (number === requestNumber && format === 'table') showSearchTable(rows);
    return;
  }
  const answerRun = fetchAnswer(question, format, currentController);
  const [{ urls: knownUrls, rows, searchLoaded }, response] = await Promise.all([localRun, answerRun]);
  if (number !== requestNumber) return;
  const citedUrls = Array.isArray(response?.results)
    ? response.results.filter(row => knownUrls.has(row?.url))
    : [];
  const general = response?.mode === 'general-ai' && Array.isArray(response.results) && response.results.length === 0;
  const grounded = response?.mode === 'ai' && citedUrls.length > 0;
  if ((general || grounded) && typeof response.answer === 'string' && response.answer.trim()) {
    if (general) {
      setAnswerMode('General AI answer', 'Not based on CircuitScope guides. AI can make mistakes; verify important details independently.');
    } else {
      setAnswerMode('AI answer', 'AI-assisted summary of the related CircuitScope sources. Verify important details against the guides.');
    }
    const artifact = checkArtifact(response.artifact);
    if (artifact) renderArtifact(artifact);
    else revealAnswer(response.answer.trim().slice(0, 900), number);
  } else {
    setAnswerMode('Search only', fallbackMessage(response, format, searchLoaded, knownUrls.size > 0));
    if (format === 'table') showSearchTable(rows);
    else showPublishedExcerpt(rows, knownUrls, question);
  }
});

questionField.addEventListener('input', () => questionField.setCustomValidity(''));
examples.addEventListener('click', event => {
  const button = event.target.closest('button[data-question]');
  if (!button) return;
  questionField.value = button.dataset.question;
  questionField.setCustomValidity('');
  questionField.focus();
});
examples.hidden = false;
for (const button of form.querySelectorAll('button[type="submit"]')) button.disabled = false;
fetchIndex().catch(() => {}); // preload without involving the AI API
