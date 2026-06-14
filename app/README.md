# Evida Health — Customer App (PWA)

The customer-facing Evida Health app: a mobile-first **PWA** that helps people gain clarity
about dietary supplements — evidence first, no hype. This document records **how the app
works** and **why it was built this way** (the principles and decisions).

> For the **project overview** (this app + the admin console, the shared backend) see the
> root [`../README.md`](../README.md). The original frontend design rationale lives in
> [`../frontend-design/APP-DOKUMENTATION.md`](../frontend-design/APP-DOKUMENTATION.md).

### Document map

| Doc | Scope |
|---|---|
| **this file** | The customer app: principles, architecture, decisions, how it works |
| [`DATA-MODEL.md`](DATA-MODEL.md) | Database tables, columns, RLS, migrations |
| [`PLAN-ENGINE.md`](PLAN-ENGINE.md) | The dynamic plan rule engine in detail |
| [`../README.md`](../README.md) | Project overview — both apps + shared backend |
| [`../admin/README.md`](../admin/README.md) | The admin console (Kuratoren-Konsole) as built |
| [`../DEPLOY.md`](../DEPLOY.md) | Step-by-step Vercel deployment (app = Part A) |
| [`../PHASE-0-CHECKLIST.md`](../PHASE-0-CHECKLIST.md) | External service setup (Supabase, Google OAuth, OpenRouter, Vercel) |

---

## 1. Guiding principles

1. **Evidenz statt Versprechen, Orientierung statt Überforderung.** Every product and
   technical choice is measured against honest orientation over hype. The plan is
   **deterministic and explainable** — never a black box.
2. **Knowledge is public; only the personal layer needs an account.** Browsing the
   catalog and asking the assistant work without login. Favorites, the plan, and the
   profile require sign-in, requested *contextually* with a "why".
3. **Integrate, don't build.** A prototype should lean on managed services
   (Supabase, OpenRouter, Vercel) rather than custom infrastructure.
4. **Pragmatic over perfect.** It's a university prototype: choose the simplest design
   that is correct and demonstrable.
5. **Secrets stay server-side; data is protected by Row-Level Security.** The browser
   only ever holds the Supabase anon key (safe by design) and public config.
6. **Admin-editable where the domain changes.** Things curators will tune — the
   supplement catalog and the plan rules — live in the database as data, not in code,
   and are curated through the [admin console](../admin/README.md).

---

## 2. Architecture

![Evida Health architecture](../architecture.svg)

**Stack:** Vite + React 18 · `@supabase/supabase-js` · Supabase (Auth + Postgres) ·
OpenRouter (`google/gemma-4-31b-it:free`) behind a Vercel function · Vercel hosting.

Two independent server-side concerns: **Supabase** (identity + data) and the
**chat proxy** (a stateless LLM forwarder). They were deliberately decoupled so the
chat works regardless of auth/DB and the LLM provider is swappable via one env var.

The app reads only *verified / live* content from Supabase; the [admin
console](../admin/README.md) curates the catalog and plan rules behind a login, sharing the
**same** database. That boundary is enforced in the DB by Row-Level Security + an
`is_admin()` gate — see the [project overview](../README.md).

---

## 3. Key decisions (with rationale)

| # | Decision | Why |
|---|---|---|
| 1 | **Migrate the no-build prototype to Vite + React** | The original was Babel-compiled in the browser. Vite gives a real installable PWA, npm dependencies, env vars for keys, and a production build. The existing JSX kept its `window`-global wiring; each module just gained `import React`, so the migration was low-risk. |
| 2 | **Supabase for auth + persistence** | One managed service covers OIDC auth *and* Postgres, and its auth token drives Row-Level Security directly — secure storage with no glue code. |
| 3 | **Auth = Google OIDC + a private shared email/password** | Two ways in: Google for anyone, and one shared email/password account (created in Supabase) for testers without a Google account. The credentials are shared privately and **never bundled into the client** — there is no public auto-login button. (Anonymous sign-in was considered and dropped.) |
| 4 | **Cross-device persistence in Postgres** (not local/IndexedDB) | State must follow the user across devices and be stored in a secure backend; RLS makes it safe. |
| 5 | **Chat via OpenRouter (Google Gemma), behind an independent proxy** | OpenRouter gives model flexibility with one key; a free Google open-weight model fits. The key must stay server-side, so a small serverless function proxies it — kept separate from Supabase so chat is independent and the provider is a one-line swap. |
| 6 | **Host on Vercel** | Static frontend **and** the `/api/chat` function deploy together in one project. (GitHub Pages was evaluated but is static-only — it can't hold the chat key — so it would force a second deploy target.) |
| 7 | **Supplement catalog lives in the database, not in code** | Curators edit it via the admin console; the app loads it dynamically at startup. No hardcoded catalog. |
| 8 | **Plan generation is a dynamic, DB-driven rule engine** | Replaces hand-coded `if` rules. Structural invariants are tunable via `plan_config`; content rules are editable rows in `plan_rules` — admins change plan behaviour without a redeploy. See [`PLAN-ENGINE.md`](PLAN-ENGINE.md). |
| 9 | **Foreign keys from personal tables to the catalog** | `favorites`/`plan_checks` reference `supplements(id)` (ON DELETE CASCADE) for referential integrity. |
| 10 | **The static build uses a relative base path** | So the same `dist/` works at a domain root (Vercel) and under a subpath, and can be dropped onto a static host for a front-end-only demo. |

---

## 4. How the app works

### 4.1 Startup & catalog load
`main.jsx` shows a branded splash, then `await`s `loadCatalog()` ([evida-data.jsx](src/app/evida-data.jsx))
which fetches the **supplements catalog + `plan_config` + `plan_rules`** from Supabase
and publishes them to `window.SUPPS` / `PLAN_CONFIG` / `PLAN_RULES` **before first
render** — so every component reads the catalog synchronously, as in the original
prototype. On failure it shows a retry error screen. (The catalog and rules carry the
old `window`-global wiring; `src/lib/*` are real ES modules.)

### 4.2 Authentication
[`src/lib/auth.jsx`](src/lib/auth.jsx) provides an `AuthProvider` + `useAuth()`.
It hydrates the Supabase session, subscribes to `onAuthStateChange`, and exposes
`signInWithGoogle` (OIDC redirect), `signInWithEmail` (manual form), and `signOut`.
Public tabs (Start, Bibliothek, Assistent) work signed-out; gated tabs (Plan, Profil)
and saving show a **contextual login overlay** with the reason; after login the user
lands where they intended (a deferred-action effect avoids racing the session update).

### 4.3 Persistence
[`src/lib/db.js`](src/lib/db.js) reads/writes the personal layer with **optimistic
local updates**: on login `fetchUserData` hydrates favorites, notes, the plan, and
today's checks; mutations write through to Supabase (notes debounced). Writes are
`async`/awaited internally so the fire-and-forget calls actually dispatch (supabase-js
builders are lazy). RLS scopes every row to `auth.uid()`.

### 4.4 Catalog
The 20-supplement catalog is a public-read `supplements` table. Each row is
self-contained (evidence score/level, goals, the "Was es macht" text, cross-recos, and
the plan-engine attributes). Relative evidence tiers follow mainstream scientific
consensus; the exact numbers are illustrative seed data, curated via the admin console.

### 4.5 Plan engine
The personal plan is **derived deterministically** from the saved anamnesis answers by
a pipeline that filters eligibility (evidence / goal-relevance / diet / allergens /
pregnancy), ranks (score + rule boosts + multi-goal synergy), selects the top per goal,
dedups by category, computes weight/activity dosing, and attaches safety flags — all
parameterised by `plan_config` and `plan_rules` from the DB. Full detail and the admin
guide are in [`PLAN-ENGINE.md`](PLAN-ENGINE.md).

### 4.6 Chat assistant
The assistant is a real LLM, grounded in the catalog. The client posts the conversation
to [`/api/chat`](api/chat.js) (a Vercel serverless function); the function holds the
OpenRouter key server-side, fetches the catalog from Supabase (cached ~5 min), prepends
the evidence-first German system prompt + catalog context, and calls OpenRouter
(`OPENROUTER_MODEL`, default `google/gemma-4-31b-it:free`). It is **public but
protected**: CORS-locked to known origins, an in-memory per-IP rate limit (~15/min), and
input/token caps. The prompt enforces **scope** (only supplements/nutrition/the Evida
data — off-topic is politely refused) and **honesty** (no invented studies; says when
something isn't in the catalog). If the call fails, the client falls back to the scripted
catalog reply, so the demo never breaks. The catalog is small (20 items) so it fits in
the prompt; switch to a retrieval step only if it grows past ~100 items.

In local dev a small Vite middleware ([vite.config.js](vite.config.js)) serves the
same handler at `/api/chat`, so `npm run dev` runs the chat without `vercel dev`.

### 4.7 PWA (installable + offline)
`vite-plugin-pwa` generates a web manifest (`standalone`, theme `#0F3D37`, 192/512 +
maskable icons) and a Workbox service worker. The shell is **precached** (19 entries), so
repeat loads are instant and the app works offline; Google Fonts are cached `CacheFirst`
and the **public catalog** (`/rest/v1/supplements`) `StaleWhileRevalidate`, so browsing
works offline after the first visit. Auth, personal data, and chat stay network-only.
Icons are generated from the app-icon SVG by [`scripts/gen-icons.mjs`](scripts/gen-icons.mjs)
(`node scripts/gen-icons.mjs`, re-run only if the source icon changes). Removing the old
device-bezel wrapper means the app fills the screen — full-bleed on a phone, a centered
phone-width column on desktop.

---

## 5. Project layout (this app)

```
app/
├── README.md                  ← this file
├── PLAN-ENGINE.md             ← plan engine detail
├── DATA-MODEL.md              ← schema + RLS reference
├── .env.local                 ← Supabase/OpenRouter keys (gitignored)
├── api/chat.js                ← chat LLM proxy (Vercel function)
├── vite.config.js             ← Vite + React, PWA, dev /api/chat middleware
├── supabase/schema.sql        ← full DB setup + seed + demo state, one idempotent file
├── scripts/gen-icons.mjs      ← PWA icon generation from the source SVG
└── src/
    ├── main.jsx               ← entry: splash → loadCatalog → render
    ├── lib/                   ← supabase.js, auth.jsx, db.js
    ├── app/                   ← evida-kit/data/screens-main/plan/chat (UI + engine)
    └── ds/                    ← design-system CSS tokens
```

The sibling [`admin/`](../admin/) directory holds the admin console; the shared DB schema
lives here under [`supabase/`](supabase/). See the root [`../README.md`](../README.md) for the
full repo layout.

---

## 6. Build, run, deploy

- **Dev:** `cd app && npm install && npm run dev` → :5173 (needs `app/.env.local`).
- **Build:** `npm run build` → `app/dist/` (relative base; works at root or subpath).
- **Database:** run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL editor —
  a single idempotent file (schema + seed + demo state; no migration sequence). PostgREST caches schema — allow ~30s after DDL.
- **Deploy:** see [`../DEPLOY.md`](../DEPLOY.md) **Part A** — a Vercel project rooted at `app/`
  (`app.evida-health.de`); the `/api/chat` function ships in the same deploy. Set
  `VITE_SUPABASE_*`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `ALLOWED_ORIGINS`.

---

## 7. Status

**Done:** Vite migration · Supabase auth (Google + demo) · cross-device persistence
(RLS) · catalog in DB · dynamic plan rule engine · chat assistant (`/api/chat` →
OpenRouter/Gemma 4, grounded + on-topic) · PWA (installable, manifest + service worker,
offline app shell + catalog). All verified end-to-end against the live Supabase project.
The curation side (admin console) is documented in [`../admin/README.md`](../admin/README.md).

**Pending:** deploy to Vercel (Part A) — see [`../DEPLOY.md`](../DEPLOY.md).

*Stand: Juni 2026 — documents the work of this implementation session.*
