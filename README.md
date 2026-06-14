# Evida Health

**Evidenz statt Versprechen, Orientierung statt Überforderung.**

Evida Health helps people gain clarity about dietary supplements — evidence first, no hype.
This repository holds **two apps that share one database**: the customer-facing **PWA** and the
internal **Kuratoren-Konsole** (admin console) that curates the catalog and plan rules the app
reads. Built as a university prototype (*applied digital entrepreneurship*); German-language,
mobile-first.

---

## Two apps, one database

| App | Path | Domain | What it does |
|---|---|---|---|
| **Customer PWA** | [`app/`](app/) → [README](app/README.md) | `app.evida-health.de` | Browse the catalog, ask the assistant, get a personal evidence-based plan; installable PWA. |
| **Admin console** | [`admin/`](admin/) → [README](admin/README.md) | `admin.evida-health.de` | Curators edit the catalog + plan engine behind a login, with a draft→review→verified workflow. |

Both are separate Vite apps and separate Vercel projects that connect to the **same Supabase
project**. The split is intentional: the customer app reads only *verified / live* content, while
the admin curates everything behind a login.

```
                ┌─────────────────────┐         ┌─────────────────────┐
                │  Customer PWA (app/) │         │  Admin console       │
                │  app.evida-health.de │         │  admin.evida-health… │
                └──────────┬───────────┘         └──────────┬──────────┘
                           │ reads verified/live            │ curates (all stages)
                           ▼                                ▼
                ┌──────────────────────────────────────────────────────┐
                │  Supabase  ·  Postgres + RLS + is_admin() gate         │
                │  supplements · plan_rules · plan_config (draft/live)   │
                └──────────────────────────────────────────────────────┘
        /api/chat  ──► OpenRouter            /api/admin-chat ──► OpenRouter
        (app's LLM proxy)                    (admin's LLM proxy)
```

**Shared backend.** Identity + data are Supabase (Auth + Postgres). The security boundary
between the two apps is enforced **in the database**, not the UI: **Row-Level Security** limits
public reads to verified/live rows, and an **`is_admin()`** allowlist gate authorises curator
writes — so a compromised admin client still can't bypass the DB. Each app ships its **own**
stateless LLM proxy (a Vercel serverless function holding the OpenRouter key server-side), so
the assistant works independently of auth and the model is swappable via one env var.

---

## Documentation map

| Doc | Scope |
|---|---|
| **this file** | Project overview — both apps + the shared backend |
| [`app/README.md`](app/README.md) | The customer PWA, as built (principles, architecture, how it works) |
| [`admin/README.md`](admin/README.md) | The admin console (Kuratoren-Konsole), as built |
| [`app/DATA-MODEL.md`](app/DATA-MODEL.md) | Database tables, columns, RLS, migrations |
| [`app/PLAN-ENGINE.md`](app/PLAN-ENGINE.md) | The dynamic plan rule engine in detail |
| [`DEPLOY.md`](DEPLOY.md) | Vercel deployment — Part A (app) + Part B (admin) |
| [`PHASE-0-CHECKLIST.md`](PHASE-0-CHECKLIST.md) | External service setup (Supabase, Google OAuth, OpenRouter, Vercel) |
| [`frontend-design/APP-DOKUMENTATION.md`](frontend-design/APP-DOKUMENTATION.md) | Original app frontend/UX design decisions (German) |
| [`frontend-design/ADMIN-DOKUMENTATION.md`](frontend-design/ADMIN-DOKUMENTATION.md) | Original admin design draft (German) |

---

## Repository layout

```
evida-health/
├── README.md                  ← this file (project overview)
├── PHASE-0-CHECKLIST.md        ← external service setup
├── DEPLOY.md                   ← Vercel deploy: app (Part A) + admin (Part B)
├── architecture.svg            ← architecture diagram
├── frontend-design/            ← original prototypes + APP-/ADMIN-DOKUMENTATION.md (design rationale)
├── app/                        ← customer PWA (Vite + React) — see app/README.md
│   ├── api/chat.js             ← chat LLM proxy (Vercel function)
│   ├── supabase/schema.sql     ← full DB setup + seed + demo state, one idempotent file
│   └── src/                    ← main.jsx · lib/ · app/ (UI + plan engine) · ds/
└── admin/                      ← admin console (Vite) — see admin/README.md
    ├── api/admin-chat.js       ← curator assistant LLM proxy (Vercel function)
    └── src/                    ← main.jsx · lib/ (data + auth + is_admin gate) · admin/
```

---

## Build & run

Each app is independent — install and run from its own folder (each needs its own `.env.local`,
see [`PHASE-0-CHECKLIST.md`](PHASE-0-CHECKLIST.md)):

```bash
cd app   && npm install && npm run dev   # customer PWA  → http://localhost:5173
cd admin && npm install && npm run dev   # admin console → http://localhost:5174
```

**Database:** run [`app/supabase/schema.sql`](app/supabase/schema.sql) once in the Supabase SQL
editor — a single idempotent file (schema + seed + demo curation state; no migration sequence).
PostgREST caches schema; allow ~30s after DDL.

**Deploy:** [`DEPLOY.md`](DEPLOY.md) — **two** Vercel projects from this one repo: Part A rooted at
`app/`, Part B rooted at `admin/`. Each sets `VITE_SUPABASE_*`, `OPENROUTER_API_KEY`,
`OPENROUTER_MODEL` and its own `ALLOWED_ORIGINS`.

---

## Status

**Done:** customer PWA (Vite migration · Supabase auth · cross-device persistence via RLS ·
DB-driven catalog · dynamic plan rule engine · grounded chat assistant · installable PWA) and the
**admin console** (Supabase data layer · `is_admin()`-gated login · draft→review→verified workflow ·
draft/live config split · `/api/admin-chat` assistant). All verified end-to-end against the live
Supabase project.

**Pending:** deploy both Vercel projects per [`DEPLOY.md`](DEPLOY.md).

*Stand: Juni 2026 — documents the work of this implementation session.*
