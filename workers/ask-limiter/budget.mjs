// Executed only inside one SQLite-backed Durable Object's synchronous transaction.
// Limit ASK admission, not independent traffic that other apps send to providers.
export const DAY_MS = 86_400_000;
export const MINUTE_MS = 60_000;
export const GLOBAL_PER_DAY = 20;
export const GLOBAL_PER_MINUTE = 6;
export const CLIENT_PER_MINUTE = 3;

export function initBudget(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS buckets (k TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL)');
}

export function reserve(sql, key, now) {
  const day = Math.floor(now / DAY_MS);
  const minute = Math.floor(now / MINUTE_MS);
  const rules = [
    [`day:${day}`, (day + 1) * DAY_MS, GLOBAL_PER_DAY],
    [`minute:${minute}`, (minute + 1) * MINUTE_MS, GLOBAL_PER_MINUTE],
    [`client:${minute}:${key}`, (minute + 1) * MINUTE_MS, CLIENT_PER_MINUTE],
  ];
  const exceeded = rules.find(([k, , cap]) => (sql.exec('SELECT n FROM buckets WHERE k = ?', k).toArray()[0]?.n || 0) >= cap);
  if (exceeded) return { allowed: false, retryAfter: Math.max(1, Math.ceil((exceeded[1] - now) / 1000)) };

  // At most the current day's admitted requests contribute active client rows.
  // Cleanup happens only on admission, so a request flood can't amplify writes.
  sql.exec('DELETE FROM buckets WHERE expires <= ?', now);
  for (const [k, expires] of rules) {
    sql.exec('INSERT INTO buckets (k,n,expires) VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n = n + 1', k, expires);
  }
  return { allowed: true };
}
