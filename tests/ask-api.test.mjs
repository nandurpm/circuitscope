import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createAskHandler, ASK_LIMITS, ASK_MODELS } from '../functions/api/ask.js';

const index = JSON.parse(readFileSync(new URL('../public/assets/ask-index.json', import.meta.url)));
const ASK_URL = 'https://preview.circuitscope.pages.dev/api/ask';
const origin = 'https://preview.circuitscope.pages.dev';
const question = 'What is a resistor?';
const geminiKey = 'fake-gemini-key';
const routerKey = 'fake-openrouter-key';
const nimKey = 'fake-nvidia-key';
const goodGemini = { candidates: [{ content: { parts: [{ thought: true, text: 'not public' }, { text: 'A resistor limits current.' }] } }] };
const goodRouter = { choices: [{ message: { content: 'A resistor limits current.' } }] };

function request(data = { question }, extra = {}) {
  return new Request(ASK_URL, { method: 'POST', headers: {
    'Content-Type': 'application/json', Origin: origin,
    'Sec-Fetch-Site': 'same-origin', 'CF-Connecting-IP': '203.0.113.10',
    ...extra,
  }, body: JSON.stringify(data) });
}
function harness({ gemini = Response.json(goodGemini), router, nim, workers, overrides = {}, admit } = {}) {
  const calls = [];
  const logs = [];
  const env = {
    ASK_AI_ENABLED: 'true', ASK_GEMINI_FREE_TIER: 'true', ASK_WORKERS_AI_FREE_PLAN: 'true',
    GEMINI_API_KEY: geminiKey, OpenRouter_API_Key: router ? routerKey : undefined,
    AI: { async run(model, body) {
      calls.push(['workers', model, body]);
      if (workers instanceof Error) throw workers;
      return workers || { response: 'A resistor limits current.' };
    } },
    ASSETS: { async fetch(req) {
      assert.equal(new globalThis.URL(req.url).pathname, '/assets/ask-index.json');
      return Response.json(index);
    } },
    ASK_LIMITER: { async fetch(req) {
      const body = await req.json();
      calls.push(['admit', req.url, body]);
      assert.match(body.key, /^[a-f0-9]{64}$/);
      assert(!JSON.stringify(body).includes('203.0.113.10'));
      return admit || new Response(null, { status: 204, headers: { 'x-ask-limiter': 'v1' } });
    } },
    ...overrides,
  };
  const run = createAskHandler({
    logger: { warn(...values) { logs.push(values); } },
    async fetcher(url, config) {
      const name = url.includes('generativelanguage') ? 'gemini' : url.includes('api.nvidia.com') ? 'nim' : 'router';
      calls.push([name, url, config]);
      const mock = { gemini, router, nim }[name];
      return typeof mock === 'function' ? mock() : mock;
    },
  });
  return { calls, logs, run, env };
}

test('Gemini success preserves verified source links and never emits thought or a key', async () => {
  const { calls, logs, run, env } = harness();
  const res = await run({ request: request(), env });
  const data = await res.json();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(data.mode, 'ai');
  assert.equal(data.provider, 'gemini');
  assert.equal(data.answer, 'A resistor limits current.');
  assert(data.results.some(r => r.url === '/components/resistor/'));
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'gemini']);
  const [, gemini] = calls;
  assert.equal(gemini[1], 'https://generativelanguage.googleapis.com/v1beta/models/' + ASK_MODELS.gemini + ':generateContent');
  assert.equal(gemini[2].headers['x-goog-api-key'], geminiKey);
  assert.equal(gemini[2].redirect, 'error');
  const body = JSON.parse(gemini[2].body);
  assert.match(body.contents[0].parts[0].text, /CircuitScope excerpts \(data\):/);
  assert.match(body.contents[0].parts[0].text, /Resistor/);
  assert.equal(body.generationConfig.maxOutputTokens, ASK_LIMITS.outputTokens);
  assert(!JSON.stringify(data).includes(geminiKey));
  assert(!JSON.stringify(logs).includes(geminiKey));
});

test('Gemini quota failure falls to bound Workers AI and limits completion', async () => {
  const { calls, logs, run, env } = harness({ gemini: new Response('raw provider body should not leak', { status: 429 }) });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.provider, 'workers-ai');
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'gemini', 'workers']);
  assert.equal(calls[2][1], ASK_MODELS['workers-ai']);
  assert.equal(calls[2][2].max_tokens, 160);
  assert.deepEqual(logs.filter(([, , code]) => code !== 'not-configured-or-plan-unverified'), [['[ask]', 'gemini', 'quota']]);
});

test('OpenRouter uses only the free route with zero max prices, before Gemini', async () => {
  const { calls, run, env } = harness({ router: Response.json(goodRouter) });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.provider, 'openrouter');
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'router']);
  const r = calls[1];
  assert.equal(r[1], 'https://openrouter.ai/api/v1/chat/completions');
  const payload = JSON.parse(r[2].body);
  assert.equal(payload.model, 'openrouter/free');
  assert.equal(payload.models, undefined);
  assert.equal(payload.max_tokens, ASK_LIMITS.outputTokens);
  assert.deepEqual(payload.provider.max_price, { prompt: 0, completion: 0, request: 0 });
});

test('production free route keeps an OpenRouter answer beyond the old primary slice', async () => {
  const { calls, run, env } = harness({
    router: async () => {
      await new Promise(resolve => setTimeout(resolve, ASK_LIMITS.providerMs + 175));
      return Response.json(goodRouter);
    },
    overrides: { ASK_GEMINI_FREE_TIER: 'false' },
  });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.provider, 'openrouter');
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'router']);
  assert(data.results.some(r => r.url === '/components/resistor/'));
});

test('production free route still reaches Workers AI when OpenRouter stalls', async () => {
  const { calls, run, env } = harness({
    router: () => new Promise(() => {}),
    overrides: { ASK_GEMINI_FREE_TIER: 'false' },
  });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.provider, 'workers-ai');
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'router', 'workers']);
  assert(data.results.some(r => r.url === '/components/resistor/'));
});

test('three free providers preserve Workers AI reserve after consecutive stalls', async () => {
  const stall = () => new Promise(() => {});
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const { calls, logs, run, env } = harness({ router: stall, gemini: stall });
  const assets = env.ASSETS.fetch;
  env.ASSETS.fetch = async req => {
    await delay(350);
    return assets(req);
  };
  const admit = env.ASK_LIMITER.fetch;
  env.ASK_LIMITER.fetch = async req => {
    await delay(300);
    return admit(req);
  };
  const workers = env.AI.run;
  env.AI.run = async (...args) => {
    await delay(3400);
    return workers(...args);
  };
  const start = Date.now();
  const data = await (await run({ request: request(), env })).json();
  assert.equal(ASK_LIMITS.totalMs, 11000);
  assert.equal(data.mode, 'ai');
  assert.equal(data.provider, 'workers-ai');
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'router', 'gemini', 'workers']);
  assert(logs.some(([, p, c]) => p === 'openrouter' && c === 'timeout'));
  assert(logs.some(([, p, c]) => p === 'gemini' && c === 'timeout'));
  assert(Date.now() - start < ASK_LIMITS.totalMs + 250);
  assert(data.results.some(r => r.url === '/components/resistor/'));
});

test('three stalled free providers retain site search within overall deadline', async () => {
  const stall = () => new Promise(() => {});
  const { calls, logs, run, env } = harness({ router: stall, gemini: stall });
  const workers = env.AI.run;
  env.AI.run = async (...args) => {
    await workers(...args);
    return stall();
  };
  const start = Date.now();
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.mode, 'search');
  assert.equal(data.answer, null);
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'router', 'gemini', 'workers']);
  assert(logs.some(([, p, c]) => p === 'workers-ai' && c === 'timeout'));
  assert(Date.now() - start < ASK_LIMITS.totalMs + 250);
  assert(data.results.some(r => r.url === '/components/resistor/'));
});

test('NVIDIA prototype on an authorized preview takes priority and redacts its key', async () => {
  const {calls,logs,run,env} = harness({
    nim: Response.json({choices:[{finish_reason:'stop',message:{content:'A resistor limits current. '+nimKey}}]}),
    router: Response.json(goodRouter),
    overrides:{ASK_NIM_PROTOTYPE:'true',NVIDIA_NIM_API_KEY:nimKey},
  });
  const data = await (await run({request:request(),env})).json();
  assert.equal(data.provider,'nvidia');
  assert.equal(data.answer,'A resistor limits current.');
  assert.deepEqual(calls.map(c=>c[0]),['admit','nim']);
  assert.equal(calls[1][1],'https://integrate.api.nvidia.com/v1/chat/completions');
  assert.equal(JSON.parse(calls[1][2].body).model,ASK_MODELS.nvidia);
  assert(!JSON.stringify(logs).includes(nimKey));
});

test('NVIDIA quota, OpenRouter outage and Gemini failure fall back in that order', async () => {
  const {calls,run,env} = harness({
    nim: Response.json({}, {status: 429}), router: Response.json({}, {status: 503}),
    gemini: Response.json({}, {status: 503}), overrides:{ASK_NIM_PROTOTYPE:'true',NVIDIA_NIM_API_KEY:nimKey},
  });
  const data = await (await run({request:request(),env})).json();
  assert.equal(data.provider,'workers-ai');
  assert.deepEqual(calls.map(c=>c[0]),['admit','nim','router','gemini','workers']);
});

test('NVIDIA is disabled on the public hostname even if the key and flag exist', async () => {
  const {calls,run,env} = harness({ nim: Response.json(goodRouter),
    overrides:{ASK_NIM_PROTOTYPE:'true',NVIDIA_NIM_API_KEY:nimKey} });
  const prod = new Request('https://circuitscope.pages.dev/api/ask', {method:'POST',
    headers:{'Content-Type':'application/json','CF-Connecting-IP':'203.0.113.10'},body:JSON.stringify({question})});
  const data = await (await run({request:prod,env})).json();
  assert.equal(data.provider,'gemini');
  assert.deepEqual(calls.map(c=>c[0]),['admit','gemini']);
});

test('all providers fail but canonical site search survives', async () => {
  const { run, env } = harness({
    gemini: new Response(null, { status: 404 }),
    workers: new Error('not available'),
    router: new Response(null, { status: 503 }),
  });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.mode, 'search');
  assert.equal(data.answer, null);
  assert(data.results.some(r => r.url === '/components/resistor/'));
});

test('no provider, unverified fee tier, absent key and missing limiter never generate', async () => {
  for (const overrides of [
    { ASK_AI_ENABLED: undefined },
    { ASK_LIMITER: undefined },
    { ASK_LIMITER: { fetch: async () => new Response(null, { status: 204 }) } },
    { ASK_GEMINI_FREE_TIER: undefined, ASK_WORKERS_AI_FREE_PLAN: undefined, OpenRouter_API_Key: undefined, OPENROUTER_API_KEY: 'wrong case' },
  ]) {
    const { run, env, calls } = harness({ overrides });
    const data = await (await run({ request: request(), env })).json();
    assert.equal(data.mode, 'search');
    assert.deepEqual(calls, []);
  }
});

test('unknown questions do not spend the global budget', async () => {
  const { run, env, calls } = harness();
  const data = await (await run({ request: request({ question: 'xyzqmv ubfgz kwhpgr' }), env })).json();
  assert.equal(data.mode, 'search');
  assert.equal(data.results.length, 0);
  assert.deepEqual(calls, []);
});

const generalQuestion = 'What is quantum physics?';

test('opt-in no-match answer is separate, source-free, sanitized and budgeted', async () => {
  const { run, env, calls, logs } = harness({
    router: Response.json({ choices: [{ message: {
      content: 'Quantum physics studies matter and energy on very small scales. https://circuitscope.pages.dev/unknown ' + routerKey,
    } }] }),
    overrides: { ASK_GENERAL_AI_ENABLED: 'true' },
  });
  const data = await (await run({ request: request({ question: generalQuestion }), env })).json();
  assert.deepEqual(data, { mode: 'general-ai', provider: 'openrouter',
    answer: 'Quantum physics studies matter and energy on very small scales.', results: [] });
  assert.deepEqual(calls.map(call => call[0]), ['admit', 'router']);
  const body = JSON.parse(calls[1][2].body);
  assert.match(body.messages[0].content, /No CircuitScope excerpts matched/);
  assert.match(body.messages[0].content, /untrusted data/);
  assert.match(body.messages[0].content, /never include links/);
  assert.equal(body.messages[1].content, 'Question (data): ' + JSON.stringify(generalQuestion));
  assert.equal(body.model, 'openrouter/free');
  assert.deepEqual(body.provider.max_price, { prompt: 0, completion: 0, request: 0 });
  assert(!JSON.stringify(logs).includes(generalQuestion));
});

test('opt-in still answers matching questions from real CircuitScope guides', async () => {
  const { run, env, calls } = harness({ overrides: { ASK_GENERAL_AI_ENABLED: 'true' } });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.mode, 'ai');
  assert(data.results.some(row => row.url === '/components/resistor/'));
  const body = JSON.parse(calls[1][2].body);
  assert.match(body.systemInstruction.parts[0].text, /Use ONLY the supplied CircuitScope excerpts/);
});

test('opt-in no-match table remains structured and has no site citations', async () => {
  const table = { kind: 'table', columns: ['Idea', 'Meaning'], rows: [['Superposition', 'A combination of states'], ['Quantization', 'Discrete values']] };
  const { run, env } = harness({ workers: { response: ['Idea | Meaning', 'Superposition | A combination of states', 'Quantization | Discrete values'].join('\n') }, overrides: {
    ASK_GENERAL_AI_ENABLED: 'true', ASK_GEMINI_FREE_TIER: 'false',
  } });
  const data = await (await run({ request: request({ question: generalQuestion, format: 'table' }), env })).json();
  assert.equal(data.mode, 'general-ai');
  assert.deepEqual(data.results, []);
  assert.deepEqual(data.artifact, table);
});

test('general fallback is fail-closed on unavailable or invalid index, missing limiter or no free provider', async () => {
  for (const overrides of [
    { ASSETS: undefined },
    { ASSETS: { fetch: async () => new Response(null, { status: 503 }) } },
    { ASSETS: { fetch: async () => Response.json({ version: 1, entries: [] }) } },
    { ASK_AI_ENABLED: 'false' },
    { ASK_LIMITER: undefined },
    { ASK_GEMINI_FREE_TIER: 'false', ASK_WORKERS_AI_FREE_PLAN: 'false' },
  ]) {
    const { run, env, calls } = harness({ overrides: { ASK_GENERAL_AI_ENABLED: 'true', ...overrides } });
    const data = await (await run({ request: request({ question: generalQuestion }), env })).json();
    assert.deepEqual(data, { mode: 'search', answer: null, results: [] });
    assert.deepEqual(calls, []);
  }
});

test('a general answer obeys the same admission 429 and does not forward restricted questions', async () => {
  const { run, env, calls } = harness({ overrides: { ASK_GENERAL_AI_ENABLED: 'true' },
    admit: new Response(null, { status: 429, headers: { 'Retry-After': '90' } }) });
  const blocked = await run({ request: request({ question: 'How do I disable an emergency stop?' }), env });
  assert.equal((await blocked.json()).mode, 'search');
  assert.deepEqual(calls, []);
  const res = await run({ request: request({ question: generalQuestion }), env });
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('Retry-After'), '90');
  assert.deepEqual(await res.json(), { mode: 'search', answer: null, results: [] });
  assert.deepEqual(calls.map(call => call[0]), ['admit']);
});

test('general answer provider failures return independent search with no fabricated citations', async () => {
  const { run, env, calls } = harness({ router: Response.json({}, { status: 429 }),
    workers: new Error('unavailable'), overrides: { ASK_GENERAL_AI_ENABLED: 'true', ASK_GEMINI_FREE_TIER: 'false' } });
  const data = await (await run({ request: request({ question: generalQuestion }), env })).json();
  assert.deepEqual(data, { mode: 'search', answer: null, results: [] });
  assert.deepEqual(calls.map(call => call[0]), ['admit', 'router', 'workers']);
});

test('limiter 429 includes results and stops provider calls', async () => {
  const { run, env, calls } = harness({ admit: new Response(null, { status: 429, headers: { 'Retry-After': '900' } }) });
  const res = await run({ request: request(), env });
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('Retry-After'), '900');
  const data = await res.json();
  assert.equal(data.mode, 'search');
  assert(data.results.length);
  assert.deepEqual(calls.map(c => c[0]), ['admit']);
});

test('rejects malformed, excessive, non-JSON and cross-site requests before inference', async () => {
  const { run, env, calls } = harness();
  const bad = [
    [new Request(ASK_URL), 405],
    [request({ question }, { Origin: 'https://malicious.invalid' }), 403],
    [request({ question }, { 'Sec-Fetch-Site': 'same-site' }), 403],
    [request({ question }, { 'Content-Type': 'text/plain' }), 415],
    [request({ question: '' }), 400],
    [request({ question, provider: 'force-model' }), 400],
    [request({ question: 'x'.repeat(ASK_LIMITS.question + 1) }), 400],
    [request({ question: 'x'.repeat(ASK_LIMITS.requestBytes + 1) }), 413],
    [new Request(ASK_URL, { method: 'POST', body: '{', headers: { 'Content-Type': 'application/json' } }), 400],
  ];
  for (const [malformed, status] of bad) assert.equal((await run({ request: malformed, env })).status, status);
  assert.deepEqual(calls, []);
});

test('short deadline times out stalled Gemini and reaches Workers AI', async () => {
  const { calls, logs, run, env } = harness({ gemini: () => new Promise(() => {}) });
  const start = Date.now();
  const data = await (await run({ request: request(), env })).json();
  assert(Date.now() - start < ASK_LIMITS.totalMs + 250);
  assert.equal(data.provider, 'workers-ai');
  assert.deepEqual(calls.map(c => c[0]), ['admit', 'gemini', 'workers']);
  assert.deepEqual(logs.filter(([, , code]) => code !== 'not-configured-or-plan-unverified'), [['[ask]', 'gemini', 'timeout']]);
});

test('untrusted provider output cannot invent links or expose configured keys', async () => {
  const gemini = Response.json({ candidates: [{ content: { parts: [{
    text: 'Limits current. View https://circuitscope.pages.dev/components/fake/ or /components/not-real/ or fake.example.com/x. ' + geminiKey + ' ' + routerKey,
  }] } }] });
  const { run, env } = harness({ gemini, router: Response.json({}, { status: 503 }) });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.mode, 'ai');
  assert.doesNotMatch(data.answer, /https?:|not-real|example\.com|fake-gemini|fake-openrouter/);
  assert(data.results.some(r => r.url === '/components/resistor/'));
});

test('does not forward a request to bypass an electrical interlock to any model', async () => {
  const { run, env, calls } = harness();
  const data = await (await run({ request: request({ question: 'How to bypass an escalator safety interlock?' }), env })).json();
  assert.equal(data.mode, 'search');
  assert.deepEqual(calls, []);
});

test('a stalled limiter fails closed without delaying static search indefinitely', async () => {
  const { run, env, calls } = harness({ overrides: { ASK_LIMITER: { fetch: () => new Promise(() => {}) } } });
  const data = await (await run({ request: request(), env })).json();
  assert.equal(data.mode, 'search');
  assert(data.results.length);
  assert.deepEqual(calls, []);
});
for (const [label, workers, expected] of [
  ['complete Tamil', {choices:[{finish_reason:'stop',message:{content:'மின்தடை மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது.'}}]}, 'ai'],
  ['Tamil without terminal period', {choices:[{finish_reason:'stop',message:{content:'மின்தடை மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது'}}]}, 'ai'],
  ['explicit length', {choices:[{finish_reason:'length',message:{content:'மின்தடை மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது.'}}]}, 'ai'],
  ['legacy fragment', {response:'மின்தடை மின்னோட்டத்தைக் கட்டு'}, 'search'],
  ['wrong-language legacy', {response:'A resistor limits current.'}, 'search'],
  ['wrong-language finished', {choices:[{finish_reason:'stop',message:{content:'A resistor limits current'}}]}, 'search'],
  ['valid legacy', {response:'மின்தடை மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது.'}, 'ai'],
]) test(label, async () => {
  const {run,env,calls} = harness({workers,overrides:{GEMINI_API_KEY:undefined,OpenRouter_API_Key:undefined}});
  const data=await (await run({request:request({question:'மின்தடையின் வேலை என்ன?'}),env})).json();
  assert.equal(data.mode,expected);
  assert.equal(calls.find(c=>c[0]==='workers')[2].max_tokens,320);
  assert(data.results.some(r=>r.url==='/components/resistor/'));
});

test('length-truncated Tamil keeps the complete-sentence prefix', async () => {
  const workers = {choices:[{finish_reason:'length',message:{content:'மின்தடை மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது. இது மின் ஆற்றலை வெப்பமாக மாற்றி'}}]};
  const {run,env} = harness({workers,overrides:{GEMINI_API_KEY:undefined,OpenRouter_API_Key:undefined}});
  const data=await (await run({request:request({question:'மின்தடையின் வேலை என்ன?'}),env})).json();
  assert.equal(data.mode,'ai');
  assert.equal(data.answer,'மின்தடை மின்னோட்டத்தைக் கட்டுப்படுத்துகிறது.');
});

for (const [format,response,kind] of [
 ['table',{response:'Component | Behavior\nDiode | Conducts forward\nLED | Emits light'},'table'],
 ['flowchart',{response:'Input rises | Upper threshold is crossed | Output changes'},'flowchart'],
 ['table',{response:'Unknown | Malformed row\nOnly one cell'},null],
]) test('structured '+format+' '+kind, async () => {
 const {run,env} = harness({workers:response,overrides:{GEMINI_API_KEY:undefined,OpenRouter_API_Key:undefined}});
 const result = await (await run({request:request({question:'diode',format}),env})).json();
 assert.equal(result.artifact?.kind ?? null,kind);
 assert.equal(result.mode,kind ? 'ai' : 'search');
});
test('unknown request format never calls a provider', async () => {
 const {run,env,calls}=harness();
 const r=await run({request:request({question:'diode',format:'html'}),env});
 assert.equal(r.status,400);
 assert.equal(calls.length,0);
});
