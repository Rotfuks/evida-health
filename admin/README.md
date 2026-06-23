# Evida Admin — Kuratoren-Konsole (built app)

The **Kuratoren-Konsole** is the internal control plane for Evida Health. Fachkurator:innen
use it to curate the **supplement catalog** and the **plan engine** (global config + rules)
that the customer PWA reads. This document records **how the built admin app works** and
**why** — i.e. the implementation, not the design mockup.

> The original **design rationale** (visual language, IA, screen-by-screen intent, responsive
> behaviour) lives in [`../frontend-design/ADMIN-DOKUMENTATION.md`](../frontend-design/ADMIN-DOKUMENTATION.md).
> This file is its as-built counterpart, exactly as [`../README.md`](../README.md) is to
> [`../frontend-design/APP-DOKUMENTATION.md`](../frontend-design/APP-DOKUMENTATION.md).

---

## 1. What it is

A separate Vite app under `admin/` that operates on the **same Supabase project** as the
customer app — same `supplements`, `plan_rules`, `plan_config` tables. It is **not** a PWA: a
classic desktop-first web app that is also fully responsive on mobile. Everything is behind a
login; there is no self-registration.

It enforces a **4-Augen-Prinzip**: every change moves through the lifecycle
**Entwurf → In Prüfung → Verifiziert**, and only *verified* content reaches the customer app
(Row-Level Security shows the public only what is verified/live). Verification records *who*
and *when* (`verified_by` / `verified_at`).

---

## 2. Architecture & the dual-React decision

**Stack:** Vite (bundling, env, dev API) · **global** React 18 / ReactDOM (classic `<script>` in
`index.html`) · the Evida design-system component bundle (`window.EvidaDesignSystem_cdfd86`) ·
`@supabase/supabase-js` · OpenRouter + Open Prometheus (evidence) behind `/api/admin-chat` · Vercel hosting.

The customer app bundles React via `@vitejs/plugin-react`. The admin app deliberately does
**not**: the design-system component bundle expects a **single global `React`**, and bundling a
second copy would create a dual-React runtime (hook/identity errors). So:

- React, ReactDOM and the DS bundle are loaded as **classic global scripts** in
  [`index.html`](index.html), before the module entry.
- Vite uses `esbuild: { jsx: "transform" }` ([vite.config.js](vite.config.js)) so JSX compiles to
  `React.createElement` against the **global** `React` — the admin modules never `import React`.
- The ported prototype keeps its `window`-global wiring: each module does
  `Object.assign(window, { … })` and reads siblings as globals. [`src/main.jsx`](src/main.jsx)
  imports the modules **in dependency order** so each global exists before the next module/render.
- Only `src/lib/*` (Supabase client + data/auth layer) are real ES modules; they attach
  `window.adminDb` / `window.adminAuth` before the global-style admin modules run.

> Migration note: under ES modules each file is its own scope, so a component defined in one
> module is **not** visible in another unless exported to `window`. Shared primitives (e.g.
> `RowBtn`) are added to a module's `Object.assign(window, …)` and destructured via
> `const { … } = window;` where used.

---

## 3. Auth & the admin gate

[`src/lib/db.js`](src/lib/db.js) (exposed as `window.adminAuth`) handles auth — **email/password
only, no Google OIDC** (the admin doesn't need it).

- `signIn(email, password)` → `supabase.auth.signInWithPassword`, then **`checkAdmin()`**.
- `checkAdmin()` calls the Postgres RPC **`is_admin()`** (a `SECURITY DEFINER` function that
  matches the signed-in JWT email against the `admins` allowlist table). A valid login that is
  **not** an admin is immediately signed out with "Kein Zugriff …".
- `restore()` rehydrates the session on load and re-checks admin; it uses `getUser()` to read
  fresh `user_metadata` so the **display name** is current.
- `userFrom()` derives the curator's name from `display_name → full_name → name → email-local-part`
  — this name is what the verification workflow records as `verified_by`.

Writes are ultimately protected **server-side by RLS**, not just the UI gate: public reads are
limited to verified/live rows; only allowlisted admins may read drafts and write.

---

## 4. Data layer

[`src/lib/db.js`](src/lib/db.js) (`window.adminDb`) maps between the prototype's record shape
(camelCase, e.g. `verifiedBy`/`updatedAt`) and the DB columns, and does the CRUD:

- `loadAll()` — fetches **all** supplements (admins see every stage), all rules, and the
  **draft** `plan_config` row.
- `saveSupp` / `removeSupp` / `saveRule` / `removeRule` — upsert/delete on the live tables.
  `status` is derived from the evidence `level` (`verdictFromLevel`), so the displayed verdict
  always matches the score.
- `saveConfig` — the admin edits the **`variant='draft'`** config row; when the stage becomes
  `verified`, the draft is **promoted to the `variant='live'`** row that the customer app reads.

This draft/live split for config (decided in the planning phase) is the mechanism by which
"verifying" a config change publishes it, while leaving the live config untouched until then.

---

## 5. Save & publish workflow (status model)

```
   Entwurf  ──►  In Prüfung  ──(Verifizieren & veröffentlichen, 4-Augen)──►  Verifiziert ──► live in der App
   (draft)       (review)                                                    (verified)
```

- **Entwurf / draft** — private, not in the review queue, never visible to customers.
- **In Prüfung / review** — submitted, waits in the dashboard's Prüf-Warteschlange.
- **Verifiziert / verified** — checked & live; `verified_by` + `verified_at` are recorded.
- **Rules can only be `active` when `verified`** — a DB CHECK (`active=false or stage='verified'`)
  enforces this server-side; the editor's Aktiv switch is locked until verification.

---

## 6. Curator assistant (`/api/admin-chat`) — LLM **+ Open Prometheus evidence**

Both editors share the **Evida-Assistent** ([src/admin/chat.jsx](src/admin/chat.jsx)). It answers a
curator's questions, **grounds those answers in cited medical evidence**, and can suggest field
values the curator applies with one click ("Übernehmen"). It is a **hybrid**: the OpenRouter LLM
remains the responder (conversation + form suggestions), while the **Open Prometheus MCP** server
supplies the cited evidence the LLM reasons over.

### 6.1 End-to-end flow

```
 curator question
        │  POST /api/admin-chat  { messages, query, domain }
        ▼
 ┌─────────────────────────  api/admin-chat.js (Vercel function)  ─────────────────────────┐
 │ 1. CORS lock + per-IP rate limit + input caps                                            │
 │ 2. relevance gate: is this a biomedical question worth grounding?                         │
 │       └─ no  → status = skipped (no grounding, go to step 5)                              │
 │ 3. Open Prometheus MCP  (tools/call search_medical_evidence)                              │
 │       └─ relevance check on the synthesis → retry once if off-topic                       │
 │       └─ status: ok | no_match | error                                                   │
 │ 4. build grounding system-message                                                         │
 │       ok       → inject synthesis + sources, instruct "cite [n]"                          │
 │       no_match → instruct "say no evidence found, no [n]"                                 │
 │       error    → instruct "service unavailable, no [n]"                                   │
 │ 5. OpenRouter chat/completions  →  strict JSON {reply, suggestions}                       │
 └──────────────────────────────────────────────────────────────────────────────────────────┘
        │  200 { text, sources, evidence }
        ▼
 client renders reply + (only the cited) sources + suggestions, or an evidence/error banner
```

### 6.2 Client → proxy contract

The client ([src/admin/chat.jsx](src/admin/chat.jsx)) builds a German, evidence-first preamble that
embeds the **form's field schema** and **current values**, plus a strict output contract, and POSTs:

```jsonc
POST /api/admin-chat
{
  "messages": [ {role, content}, … ],   // preamble + last turns (capped server-side)
  "query":    "Studienlage zu Koffein", // the latest curator question (drives evidence search)
  "domain":   "supplement" | "rule"     // which editor → specialty + gate behaviour
}
```

The LLM is required to answer **only** with `{"reply":"…","suggestions":[{field,label,value}]}`
(no prose, no markdown fences) — the client's `parseResponse()` tolerantly extracts that JSON.

### 6.3 Open Prometheus MCP integration

[`api/admin-chat.js`](api/admin-chat.js) speaks the **Model Context Protocol** directly over HTTP —
it is **stateless** (no `initialize`/session handshake needed), one JSON-RPC `tools/call` per lookup:

```jsonc
POST https://mcp.openprometheus.com/            // OPENPROMETHEUS_URL
Authorization: Bearer <OPENPROMETHEUS_API_KEY>
Accept: application/json, text/event-stream
{ "jsonrpc":"2.0", "id":1, "method":"tools/call",
  "params": { "name":"search_medical_evidence",
              "arguments": { "query":"…", "specialty":"…", "language":"de", "max_results":4 } } }
```

- **`specialty`** is derived from the editor: `supplement → "nutrition and dietetics"`,
  `rule → "internal medicine"` (`specialtyFor`).
- The server may reply as plain JSON **or** an SSE stream; `parseRpc()` handles both (it reads the
  last `data:` line for SSE).
- The result is one markdown text block in `result.content[0].text`. `parseEvidence()` splits it
  into the **synthesis** (everything before the `___CITATIONS_START___` marker) and a **structured
  source list** parsed from the trailing `**Sources (N articles):**` section into
  `{ n, ref, doi }` entries (DOI extracted when present; PMID-only entries keep `doi: null`).

### 6.4 The relevance gate (`wantsEvidence`)

Evidence lookups cost ~18 s, so they only run when worthwhile:

- **supplement** domain → always (it's biomedical by nature);
- **rule** domain → only when the question matches clinical keywords (vitamin, dosis, evidenz,
  wirkung, …) — pure plan-engine questions ("Was bewirkt ein boost?") skip the call and answer in ~1–3 s;
- very short inputs (< 6 chars) are skipped.

### 6.5 Reliable retrieval — detect-and-retry

Open Prometheus occasionally returns an **off-topic "recent articles" fallback** when its retrieval
step transiently fails (e.g. a caffeine question came back with prostate-cancer / migraine papers).
The proxy defends against this:

- **`relevanceOk(query, synthesis)`** extracts the question's *salient terms* (words ≥ 5 chars, minus
  a German stop-word list, longest 3) and checks they actually appear in the German synthesis.
- **`gatherEvidence()`** calls the MCP, runs the relevance check, and **retries once** (`OP_MAX_ATTEMPTS = 2`)
  if the result is off-topic or the call throws. Because the failures are transient, a retry resolves
  the large majority.

### 6.6 Evidence status model

`gatherEvidence()` returns one of four states, surfaced to the client as `evidence`:

| `evidence` | Meaning | Grounding given to the LLM | Sources returned |
|---|---|---|---|
| `ok` | Relevant synthesis found | synthesis + sources, *"cite relevant claims with [n]"* | yes |
| `no_match` | Off-topic even after retry | *"no matching sources — say so plainly, no [n], label general knowledge as unverified"* | none |
| `error` | MCP call failed (network/quota) | *"evidence service unavailable — say so plainly, no [n]"* | none |
| `skipped` | Gate decided no evidence needed | (none) | none |

This is the **honesty guarantee**: a failed lookup is never silently dressed up as evidence — the
model is told to admit it, and no sources are shown.

### 6.7 Rendering (citations, banner, suggestions)

- On `ok`, the client shows a **Quellen · Open Prometheus** list, filtered to **only the sources the
  reply actually cites** `[n]` (so a partially-used result never lists papers the answer didn't rely on).
  Each entry shows the reference and a `doi.org/…` link when available.
- On `no_match` / `error`, the client shows **no sources** and a muted warning banner
  ("⚠ Open Prometheus lieferte keine passende Evidenz / war nicht erreichbar — Antwort ohne belegte
  Quellen, bitte eigenständig prüfen").
- `suggestions` render as **Übernehmen** chips that write the value into the form (unchanged by the
  Open Prometheus work).

### 6.8 Errors — no fake replies (internal-tool behaviour)

This is an **internal employee tool**, so on a *proxy* failure (non-200 from `/api/admin-chat`, or a
network error) it does **not** fabricate a scripted answer. It renders an **error card** with the
**HTTP status and backend detail** (`errorFromResponse()` maps 400/403/429/500/502 to clear German
labels and surfaces `{error, detail}`), so a curator can tell a rate-limit from a missing key from an
upstream outage. The free OpenRouter model is frequently rate-limited (HTTP 429) — that's exactly the
kind of failure now shown honestly rather than hidden (use a paid model, see §9 / [DEPLOY.md](../DEPLOY.md)).

> **Two distinct failure layers, by design:** an *evidence* failure (`no_match`/`error`) still yields a
> normal, honest answer with a banner; a *proxy/LLM* failure yields the error card. They are not the same.

### 6.9 Security & limits

Both API keys (`OPENROUTER_API_KEY`, `OPENPROMETHEUS_API_KEY`) stay **server-side** — never shipped to
the browser. The function is **public but protected**: CORS-locked to known origins (incl. `*.vercel.app`),
an in-memory per-IP rate limit (20/min), and message/length caps. `export const config = { maxDuration: 60 }`
guards the worst case (~36 s evidence retries + LLM) — comfortably under Vercel's 300 s default.

### 6.10 Local dev

A Vite middleware ([vite.config.js](vite.config.js)) runs the **same** `api/admin-chat.js` handler at
`/api/admin-chat`, so `npm run dev` works without `vercel dev` — identical to the customer app's `/api/chat`.
Env vars (incl. non-`VITE_` server keys) are loaded from `admin/.env.local`.

---

## 7. Database setup

The admin's entire DB surface is part of the single
[`../app/supabase/schema.sql`](../app/supabase/schema.sql) — there is **no migration sequence**.
The relevant sections:

| Section | What it sets up |
|---|---|
| **8 — admin workflow** | `stage` + `updated_by`/`verified_by`/`verified_at` on supplements & rules; rules `active` guard; `plan_config` **live/draft** split; the `admins` table + `is_admin()`; RLS (public reads verified/live, admins read all + write); seeds the `admins` allowlist with a **placeholder** email (set your real curator at deploy time — see [DEPLOY.md](../DEPLOY.md) Part B). |
| **9 — demo curation state** | A varied provenance trail on verified rows (deterministic curator names + dates); one supplement (`berberin`) + one rule (`age_60`) in **review**; one **draft** supplement (`vitc`) + draft rule (`smoker_vitc`) — so all three stages (draft → review → verified) are represented. |

Run `schema.sql` once in the Supabase SQL editor (idempotent). PostgREST caches schema — allow ~30s after DDL.

---

## 8. Project layout

```
admin/
├── README.md                 ← this file
├── index.html                ← classic scripts: React + ReactDOM + DS bundle, then the module entry
├── vite.config.js            ← base "./", classic JSX transform, dev /api/admin-chat middleware
├── .env.local                ← VITE_SUPABASE_*, OPENROUTER_*, OPENPROMETHEUS_* (gitignored)
├── api/
│   └── admin-chat.js         ← curator assistant: Open Prometheus evidence grounding → OpenRouter
├── public/
│   └── _ds_bundle.js         ← copied design-system component bundle
└── src/
    ├── main.jsx              ← imports lib + modules in order, renders <AdminRoot/>
    ├── lib/
    │   ├── supabase.js       ← Supabase client (window.adminSupabase)
    │   └── db.js             ← data layer + auth + is_admin gate (window.adminDb / adminAuth)
    └── admin/                ← lib, tweaks-panel, auth, chat, dashboard, supplements, plan, shell
```

---

## 9. Build, run, deploy

- **Dev:** `cd admin && npm install && npm run dev` → http://localhost:5174 (needs `admin/.env.local`).
- **Build:** `npm run build` → `admin/dist/` (relative base).
- **Deploy:** a **second** Vercel project rooted at `admin/`, domain `admin.evida-health.de` —
  see Part B of [`../DEPLOY.md`](../DEPLOY.md). The curator account must exist in Supabase **and**
  in the `admins` table.

---

## 10. Deliberate limits

- Auth is email/password only (by design — no Google OIDC for the admin).
- The assistant's LLM suggestions are best-effort orientation; curators verify every value.
- On a proxy/LLM failure the assistant shows an **honest error** (status + detail), not a faked reply
  (§6.8). A rate-limited free OpenRouter model therefore surfaces as a 429 error — use a paid model.
- **Open Prometheus reliability is external:** we detect off-topic results and retry once (§6.5), but if
  their retrieval keeps failing, the assistant correctly reports `no_match`/`error` rather than inventing
  evidence. That honest "no sources" outcome is the intended behaviour, not a bug in the integration.
- The chat rate limit is in-memory per function instance (best-effort, fine for a demo).

*Stand: Juni 2026 — documents the as-built admin console of this implementation session.*
