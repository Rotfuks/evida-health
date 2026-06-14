# Evida Health — Documentation

Evida Health is a mobile-first **PWA** that helps people gain clarity about dietary
supplements — evidence first, no hype. This document records **how the app works**
and **why it was built this way** (the principles and decisions). It focuses on the
backend / full-app work done in this session; the original frontend design rationale
lives in [`frontend-design/DOKUMENTATION.md`](frontend-design/DOKUMENTATION.md).

### Document map

| Doc | Scope |
|---|---|
| **this file** | Principles, architecture, decisions, how the app works (overview) |
| [`app/DATA-MODEL.md`](app/DATA-MODEL.md) | Database tables, columns, RLS, migrations |
| [`app/PLAN-ENGINE.md`](app/PLAN-ENGINE.md) | The dynamic plan rule engine in detail |
| [`PHASE-0-CHECKLIST.md`](PHASE-0-CHECKLIST.md) | External service setup (Supabase, Google OAuth, OpenRouter, Vercel) |
| [`DEPLOY.md`](DEPLOY.md) | Step-by-step Vercel deployment checklist |
| [`frontend-design/DOKUMENTATION.md`](frontend-design/DOKUMENTATION.md) | Original frontend/UX design decisions (German) |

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
   supplement catalog and the plan rules — live in the database as data, not in code.

---

## 2. Architecture

![Evida Health architecture](architecture.svg)

**Stack:** Vite + React 18 · `@supabase/supabase-js` · Supabase (Auth + Postgres) ·
OpenRouter (`google/gemma-4-31b-it:free`) behind a Vercel function · Vercel hosting.

Two independent server-side concerns: **Supabase** (identity + data) and the
**chat proxy** (a stateless LLM forwarder). They were deliberately decoupled so the
chat works regardless of auth/DB and the LLM provider is swappable via one env var.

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
| 7 | **Supplement catalog lives in the database, not in code** | Curators will edit it later; the app loads it dynamically at startup. No hardcoded catalog. |
| 8 | **Plan generation is a dynamic, DB-driven rule engine** | Replaces hand-coded `if` rules. Structural invariants are tunable via `plan_config`; content rules are editable rows in `plan_rules` — admins change plan behaviour without a redeploy. See [`PLAN-ENGINE.md`](app/PLAN-ENGINE.md). |
| 9 | **Foreign keys from personal tables to the catalog** | `favorites`/`plan_checks` reference `supplements(id)` (ON DELETE CASCADE) for referential integrity. |
| 10 | **The static build uses a relative base path** | So the same `dist/` works at a domain root (Vercel) and under a subpath, and can be dropped onto a static host for a front-end-only demo. |

---

## 4. How the app works

### 4.1 Startup & catalog load
`main.jsx` shows a branded splash, then `await`s `loadCatalog()` ([evida-data.jsx](app/src/app/evida-data.jsx))
which fetches the **supplements catalog + `plan_config` + `plan_rules`** from Supabase
and publishes them to `window.SUPPS` / `PLAN_CONFIG` / `PLAN_RULES` **before first
render** — so every component reads the catalog synchronously, as in the original
prototype. On failure it shows a retry error screen. (The catalog and rules carry the
old `window`-global wiring; `src/lib/*` are real ES modules.)

### 4.2 Authentication
[`src/lib/auth.jsx`](app/src/lib/auth.jsx) provides an `AuthProvider` + `useAuth()`.
It hydrates the Supabase session, subscribes to `onAuthStateChange`, and exposes
`signInWithGoogle` (OIDC redirect), `signInWithEmail` (manual form), and `signOut`.
Public tabs (Start, Bibliothek, Assistent) work signed-out; gated tabs (Plan, Profil)
and saving show a **contextual login overlay** with the reason; after login the user
lands where they intended (a deferred-action effect avoids racing the session update).

### 4.3 Persistence
[`src/lib/db.js`](app/src/lib/db.js) reads/writes the personal layer with **optimistic
local updates**: on login `fetchUserData` hydrates favorites, notes, the plan, and
today's checks; mutations write through to Supabase (notes debounced). Writes are
`async`/awaited internally so the fire-and-forget calls actually dispatch (supabase-js
builders are lazy). RLS scopes every row to `auth.uid()`.

### 4.4 Catalog
The 20-supplement catalog is a public-read `supplements` table. Each row is
self-contained (evidence score/level, goals, the "Was es macht" text, cross-recos, and
the plan-engine attributes). Relative evidence tiers follow mainstream scientific
consensus; the exact numbers are illustrative seed data, to be curated.

### 4.5 Plan engine
The personal plan is **derived deterministically** from the saved anamnesis answers by
a pipeline that filters eligibility (evidence / goal-relevance / diet / allergens /
pregnancy), ranks (score + rule boosts + multi-goal synergy), selects the top per goal,
dedups by category, computes weight/activity dosing, and attaches safety flags — all
parameterised by `plan_config` and `plan_rules` from the DB. Full detail and the admin
guide are in [`app/PLAN-ENGINE.md`](app/PLAN-ENGINE.md).

### 4.6 Chat assistant
The assistant is a real LLM, grounded in the catalog. The client posts the conversation
to [`/api/chat`](app/api/chat.js) (a Vercel serverless function); the function holds the
OpenRouter key server-side, fetches the catalog from Supabase (cached ~5 min), prepends
the evidence-first German system prompt + catalog context, and calls OpenRouter
(`OPENROUTER_MODEL`, default `google/gemma-4-31b-it:free`). It is **public but
protected**: CORS-locked to known origins, an in-memory per-IP rate limit (~15/min), and
input/token caps. The prompt enforces **scope** (only supplements/nutrition/the Evida
data — off-topic is politely refused) and **honesty** (no invented studies; says when
something isn't in the catalog). If the call fails, the client falls back to the scripted
catalog reply, so the demo never breaks. The catalog is small (20 items) so it fits in
the prompt; switch to a retrieval step only if it grows past ~100 items.

In local dev a small Vite middleware ([vite.config.js](app/vite.config.js)) serves the
same handler at `/api/chat`, so `npm run dev` runs the chat without `vercel dev`.

### 4.7 PWA (installable + offline)
`vite-plugin-pwa` generates a web manifest (`standalone`, theme `#0F3D37`, 192/512 +
maskable icons) and a Workbox service worker. The shell is **precached** (19 entries), so
repeat loads are instant and the app works offline; Google Fonts are cached `CacheFirst`
and the **public catalog** (`/rest/v1/supplements`) `StaleWhileRevalidate`, so browsing
works offline after the first visit. Auth, personal data, and chat stay network-only.
Icons are generated from the app-icon SVG by [`scripts/gen-icons.mjs`](app/scripts/gen-icons.mjs)
(`node scripts/gen-icons.mjs`, re-run only if the source icon changes). Removing the old
device-bezel wrapper means the app fills the screen — full-bleed on a phone, a centered
phone-width column on desktop.

---

## 5. Project layout

```
evida-health/
├── README.md                  ← this file
├── PHASE-0-CHECKLIST.md        ← external service setup
├── frontend-design/            ← original prototype + DOKUMENTATION.md (design rationale)
└── app/                        ← the Vite + React PWA
    ├── PLAN-ENGINE.md          ← plan engine detail
    ├── DATA-MODEL.md           ← schema + RLS reference
    ├── .env.local              ← Supabase/OpenRouter keys (gitignored)
    ├── supabase/schema.sql     ← full DB setup, one idempotent file
    └── src/
        ├── main.jsx            ← entry: splash → loadCatalog → render
        ├── lib/                ← supabase.js, auth.jsx, db.js
        ├── app/                ← evida-kit/data/screens-main/plan/chat (UI + engine)
        └── ds/                 ← design-system CSS tokens
```

---

## 6. Build, run, deploy

- **Dev:** `cd app && npm install && npm run dev` (needs `app/.env.local` — see the checklist).
- **Build:** `npm run build` → `app/dist/` (relative base; works at root or subpath).
- **Database:** run [`app/supabase/schema.sql`](app/supabase/schema.sql) once in the Supabase SQL editor (idempotent — full setup in one file). PostgREST caches schema — allow ~30s after DDL.
- **Deploy (Phase 6):** see the step-by-step [`DEPLOY.md`](DEPLOY.md) — Vercel project rooted at `app/`, env vars set there; the `/api/chat` function ships in the same deploy.

---

## 7. Status

**Done:** Vite migration · Supabase auth (Google + demo) · cross-device persistence
(RLS) · catalog in DB · dynamic plan rule engine · chat assistant (`/api/chat` →
OpenRouter/Gemma 4, grounded + on-topic) · PWA (installable, manifest + service worker,
offline app shell + catalog). All verified end-to-end against the live Supabase project.

**Pending:** Phase 6 — deploy to Vercel (project rooted at `app/`; set `OPENROUTER_API_KEY`,
`OPENROUTER_MODEL`, `VITE_SUPABASE_*`; add the deployed domain to `ALLOWED_ORIGINS`).

*Stand: Juni 2026 — documents the work of this implementation session.*
