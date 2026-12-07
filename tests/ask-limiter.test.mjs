import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { initBudget, reserve, DAY_MS, MINUTE_MS } from '../workers/ask-limiter/budget.mjs';

function sqlFixture() {
  const db = new DatabaseSync(':memory:');
  const sql = { exec(statement, ...params) {
    const prepared = db.prepare(statement);
    return statement.startsWith('SELECT') ? { toArray: () => prepared.all(...params) } : prepared.run(...params);
  } };
  initBudget(sql);
  return sql;
}

test('global, minute and client quotas expire on fixed UTC periods', () => {
  const sql = sqlFixture();
  const now = 80 * DAY_MS + 100;
  for (let n = 0; n < 3; n++) assert(reserve(sql, 'A', now).allowed);
  assert.deepEqual(reserve(sql, 'A', now), { allowed: false, retryAfter: 60 });
  for (let n = 0; n < 3; n++) assert(reserve(sql, String(n), now).allowed);
  assert.deepEqual(reserve(sql, 'never-admitted', now), { allowed: false, retryAfter: 60 });
  assert(reserve(sql, 'A', now + MINUTE_MS).allowed);
  for (let n = 0; n < 13; n++) assert(reserve(sql, 'A', now + (n + 2) * MINUTE_MS).allowed);
  assert(!reserve(sql, 'next', now + 30 * MINUTE_MS).allowed);
  assert(reserve(sql, 'next', now + DAY_MS).allowed);
  assert.equal(sql.exec('SELECT COUNT(*) as n FROM buckets').toArray()[0].n, 3);
});

test('denied requests do not persist client digests or multiply writes', () => {
  const sql = sqlFixture();
  const now = 234 * DAY_MS + 500;
  for (let n = 0; n < 6; n++) assert(reserve(sql, String(n), now).allowed);
  const before = sql.exec('SELECT COUNT(*) as n FROM buckets').toArray()[0].n;
  for (let n = 0; n < 100; n++) assert(!reserve(sql, 'denied-' + n, now).allowed);
  assert.equal(sql.exec('SELECT COUNT(*) as n FROM buckets').toArray()[0].n, before);
});
