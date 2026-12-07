import { searchCircuitScope, isCircuitScopeUrl, SEARCH_INDEX_PATH } from '/assets/ask-search.mjs';

const MAX_QUESTION = 400;
const MAX_RESULTS = 6;
const INDEX_TIMEOUT_MS = 3000;
const ANSWER_TIMEOUT_MS = 4500;
const form = document.querySelector('#ask-form');
const questionField = document.querySelector('#ask-question');
const examples = document.querySelector('#ask-examples');
const output = document.querySelector('#ask-output');
const answerStatus = document.querySelector('#ask-answer-status');
const answerText = document.querySelector('#ask-answer');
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

async function fetchAnswer(question, controller) {
  const timeout = setTimeout(() => controller.abort(), ANSWER_TIMEOUT_MS);
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      mode: 'same-origin',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ question }),
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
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
    if (number !== requestNumber) return new Set();
    const urls = renderLinks(rows);
    resultStatus.textContent = urls.size
      ? `${urls.size} matching CircuitScope ${urls.size === 1 ? 'page' : 'pages'}.`
      : 'No matching pages. Try a part name, acronym, or shorter question.';
    return urls;
  } catch {
    if (number === requestNumber) resultStatus.textContent = 'Site search couldn’t load. Try again or browse the guides below.';
    return new Set();
  }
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
  currentController?.abort();
  currentController = new AbortController();
  output.hidden = false;
  answerText.hidden = true;
  answerText.textContent = '';
  resultsList.replaceChildren();
  resultStatus.textContent = 'Searching published CircuitScope pages…';
  setAnswerMode(
    searchOnly ? 'Search only' : '',
    searchOnly ? 'Site search selected. No AI request was sent.' : 'Looking for an AI answer. Site search runs separately.',
  );

  const localRun = runLocalSearch(number, question);
  if (searchOnly) return;
  const answerRun = fetchAnswer(question, currentController);
  const [knownUrls, response] = await Promise.all([localRun, answerRun]);
  if (number !== requestNumber) return;
  const citedUrls = Array.isArray(response?.results)
    ? response.results.filter(row => knownUrls.has(row?.url))
    : [];
  if (response?.mode === 'ai' && typeof response.answer === 'string' &&
      response.answer.trim() && citedUrls.length > 0) {
    setAnswerMode('AI answer', 'AI-assisted summary of the related CircuitScope sources. Verify important details against the guides.');
    answerText.textContent = response.answer.trim().slice(0, 3000);
    answerText.hidden = false;
  } else {
    setAnswerMode('Search only', 'No AI answer is available for this question.');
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
