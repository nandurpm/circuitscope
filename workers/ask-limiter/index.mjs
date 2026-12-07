import { DurableObject } from 'cloudflare:workers';
import { initBudget, reserve } from './budget.mjs';

function status(code, headers = {}) {
  return new Response(null, {
    status: code,
    headers: { 'X-Ask-Limiter': 'v1', 'Cache-Control': 'no-store', ...headers },
  });
}

export class AskCircuitScopeBudget extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    initBudget(ctx.storage.sql);
  }

  async fetch(request) {
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/admit') return status(405);
    // Only a day-scoped hash from the private Pages binding; never store a raw IP.
    const ct = request.headers.get('content-type');
    if (ct !== 'application/json') return status(415);
    const reader = request.body?.getReader();
    if (!reader) return status(400);
    let content = '';
    let size = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 120) {
          void reader.cancel().catch(() => {});
          return status(413);
        }
        content += new TextDecoder().decode(value);
      }
    } catch {
      return status(400);
    } finally {
      reader.releaseLock();
    }
    let key;
    try {
      const data = JSON.parse(content);
      if (Object.keys(data).length !== 1 || !/^[a-f0-9]{64}$/.test(data.key) || typeof data.key !== 'string') return status(400);
      key = data.key;
    } catch {
      return status(400);
    }
    const sql = this.ctx.storage.sql;
    // No await between counter reads and writes; the single object covers all PoPs.
    const admitted = this.ctx.storage.transactionSync(() => reserve(sql, key, Date.now()));
    return admitted.allowed ? status(204) : status(429, { 'Retry-After': String(admitted.retryAfter) });
  }
}

export default {
  fetch(request, env) {
    return env.BUDGET.getByName('ask-circuitscope-global-v1').fetch(request);
  },
};
