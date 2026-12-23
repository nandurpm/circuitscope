# Ask CircuitScope preview and rollout

Ask CircuitScope lives at `/ask/`; the optional AI endpoint is `POST /api/ask`. The browser searches only the checked-in site index and shows results independently of the API, including when the API returns 429 or is offline. **Search only** sends nothing to the API or to providers. Ask is for general engineering education, not installation or live-equipment instructions.

## Preview

Leave the existing Cloudflare Pages Git configuration unchanged: framework None, no build command, output directory `public`. The Pages Function lives under repository-root `functions/`; `public/_routes.json` routes `/api/ask` and `/api/instagram-image` through Functions, keeping static/navigation assets independent. The second endpoint proxies allowlisted Instagram media for image display. A non-production branch receives the normal Pages preview. Do not set production bindings or publish from this branch.

The checked-in index is rebuilt from published CircuitScope source material, not an external API:

```sh
node scripts/build-ask-index.mjs
node scripts/build-ask-index.mjs --check
node --test tests/ask-*.test.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

At `http://127.0.0.1:8000/ask/`, the static server deliberately provides no AI endpoint; enter “Schmitt trigger simulation,” “RCCB,” or “மின்தடை,” and follow the related links. The Node tests use synthetic credentials and fake provider responses. No test requires billing or a live AI call.

## Binding requirements (per environment)

| Name | Meaning |
| --- | --- |
| `ASK_AI_ENABLED` | Leave unset unless the selected environment has a verified budget limiter and configured free plans. Unset or false keeps all provider calls disabled. |
| `ASK_GENERAL_AI_ENABLED` | Optional environment switch. Set `true` only for a verified preview, then separately approved Production. Uses the same provider restrictions and budget when the trusted index loaded but has no matching results. Unset or false keeps AI answers tied to CircuitScope guides. |
| `ASK_LIMITER` | Private service binding to the optional companion in `workers/ask-limiter/`. An absent, unavailable, or invalid binding fails closed; client search remains available. |
| `NVIDIA_NIM_API_KEY` | NVIDIA Developer Program key, preview only. Also needs `ASK_NIM_PROTOTYPE=true` after confirming the free prototype entitlement. The hosted developer endpoint is not enabled for the public site. Enable it only in an access-restricted preview used for development and testing. |
| `GEMINI_API_KEY` | Existing encrypted Gemini Developer API secret. This environment also needs `ASK_GEMINI_FREE_TIER=true` only after the project is independently confirmed on the Free tier. |
| `AI` | Workers AI binding added under Pages Settings → Bindings → Workers AI in the **Preview** environment for testing. Allow calls via `ASK_WORKERS_AI_FREE_PLAN=true` only after confirming the account’s Workers Free plan and hard daily cap. |
| `OpenRouter_API_Key` | Optional encrypted secret, exact case. Uses the free-only router with a zero-price provider constraint. Skip when absent. |

Do not copy production keys into code, local environment files, PRs, or chat. If a preview credential is needed, the owner adds it directly as **Secret** in Cloudflare's **Preview** environment. Keep `ASK_AI_ENABLED` unset during setup. The existing project remains search-only until the private limiter, actual project/account plans, and environment settings are verified. For production, review separately before enabling anything. No billing or paid fallback is necessary for search.

## Provider settings

1. [NVIDIA NIM API catalog prototype](https://docs.api.nvidia.com/nim/docs/product): `nvidia/nemotron-3-nano-30b-a3b`. Free developer prototyping only; skip outside the approved preview.
2. [OpenRouter Free Models Router](https://openrouter.ai/openrouter/free): `openrouter/free`, no paid fallback.
3. [Gemini Developer API pricing](https://ai.google.dev/gemini-api/docs/pricing): `gemini-3.5-flash-lite`, only after verifying the selected project is Free.
4. [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/): `@cf/ibm-granite/granite-4.0-h-micro` via the bound Workers Free preview.
5. Local site search with verified CircuitScope routes.

The endpoint limits body size, question length, retrieved context, output tokens, output length, and wall time. The optional limiter atomically admits 20 AI requests per UTC day, 6 per UTC minute globally, and 3 per UTC minute per client digest, shared across locations. It does not make a paid provider free: keep the per-provider account checks above. Logs use fixed failure labels and do not include questions, IDs, keys, or provider response bodies. Answers are plain text, and all clickable result links come from the checked-in index rather than provider output.

### Free-only public rollout

After preview verification and explicit production approval, bind the private limiter as `ASK_LIMITER` and set `ASK_AI_ENABLED=true` for Production. Start with the existing OpenRouter key and `openrouter/free`; leave both Gemini and Workers AI opt-in flags unset until each free plan is verified. Do not enable NVIDIA developer endpoints for public traffic. Publish a new deployment after changing bindings; if provider admission or inference fails, related guides remain available.

### General answers without a matching guide

With both AI flags enabled, a valid request with no matching trusted index rows can receive a labeled **General AI answer**. It is not sourced to CircuitScope and has no AI-generated links or citations. It uses the same request admission, provider order, zero-price restrictions and deadline. Missing/invalid indexes or limiter failures still fail closed, and Search only is unchanged. Test a grounded question (e.g. “What is a resistor?”), a no-match question (e.g. “What is quantum physics?”), and Search only in a preview before considering production. The API returns `mode: "general-ai"` with `results: []` for a general answer; grounded answers remain `mode: "ai"`.
