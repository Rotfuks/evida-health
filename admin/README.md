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
`@supabase/supabase-js` · OpenRouter behind `/api/admin-chat` · Vercel hosting.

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

## 6. Assistant (`/api/admin-chat`)

Both editors share the **Evida-Assistent** ([src/admin/chat.jsx](src/admin/chat.jsx)), which helps
the curator fill the form and can suggest field values applied with one click ("Übernehmen").

- The client builds a German, evidence-first preamble that includes the **form's field schema**
  and the **current values**, plus a strict JSON output contract
  (`{"reply":…,"suggestions":[{field,label,value}]}`), and POSTs the conversation to
  **`/api/admin-chat`**.
- [`api/admin-chat.js`](api/admin-chat.js) is a thin **OpenRouter proxy**: the key stays
  server-side; it is **public but protected** — CORS-locked to known origins (incl. `*.vercel.app`),
  an in-memory per-IP rate limit, and input caps. It forwards the messages and returns the raw text.
- The client parses that text and renders the reply + suggestion chips; on **any** failure
  (network, CORS, or upstream rate-limit) it falls back to a **scripted reply**, so the demo never
  breaks. *(The free model is frequently rate-limited upstream — add OpenRouter credits or switch
  models for a reliable live demo.)*
- In local dev a Vite middleware ([vite.config.js](vite.config.js)) serves the same handler at
  `/api/admin-chat`, so `npm run dev` works without `vercel dev` — identical to the app's `/api/chat`.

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
├── .env.local                ← VITE_SUPABASE_*, OPENROUTER_* (gitignored)
├── api/
│   └── admin-chat.js         ← OpenRouter proxy (curator assistant)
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
- The assistant's LLM suggestions are best-effort orientation; curators verify every value, and
  the free model may fall back to scripted replies when rate-limited.
- The chat rate limit is in-memory per function instance (best-effort, fine for a demo).

*Stand: Juni 2026 — documents the as-built admin console of this implementation session.*
