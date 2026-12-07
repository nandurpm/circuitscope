# Optional private admission worker

This Worker is **not** needed for search. Its checked-in settings disable both
the public workers.dev route and Worker preview URLs. Only an authorized
Cloudflare Pages service binding named `ASK_LIMITER` should call it. Do not
enable AI without confirming the provider accounts and Cloudflare account are
on free plans and remain hard-capped. No provider secret belongs in this Worker.

The Worker routes to one SQLite Durable Object. Counter reads and increments
are atomic, with global quotas of 20 admissions per UTC day and six per minute,
plus three per minute for each day-scoped client address digest. Preview and
production should share the same object if both are enabled, so they cannot
multiply the allowance; set `ASK_AI_ENABLED` independently for each environment.
Denied requests do not alter counters. The server never logs or stores raw IP
addresses. A supplied digest is short-lived pseudonymous data, not anonymous
data. The digest rows are expired and cleaned on the next admitted request.

One admission permits the fixed provider chain at most once (one call to each
configured provider, no retry); 20 admissions therefore cap the chain at 20
calls per provider/day from this app. This cannot limit other clients' use of
the same provider account, or turn a billed plan into a free one. Cloudflare
Workers Free quota exhaustion returns an error; the Pages function fails
closed and the browser continues static search. The optional Worker is
available only after a separate authorized deployment. Nothing here
creates/deploys/binds a resource.

Provider-free invocations of the endpoint do not require this binding. Once
AI is authorized, configure `ASK_LIMITER` as a Pages service binding to this
Worker; a global budget is not approximated by an isolate-local counter.
