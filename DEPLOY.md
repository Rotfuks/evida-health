# Evida Health — Vercel Deployment Checklist

Two independent Vercel projects from **one** repo, on two subdomains:

| Part | App | Root dir | Domain |
|---|---|---|---|
| **A** (Phase 6) | Customer PWA + `/api/chat` | `app` | `app.evida-health.de` |
| **B** (Phase 7) | Admin console + `/api/admin-chat` | `admin` | `admin.evida-health.de` |

Both share the **same Supabase project**. Assumes Supabase is set up and
[`app/supabase/schema.sql`](app/supabase/schema.sql) (a single file — no migration sequence)
has been run, and you have an OpenRouter key (see [`PHASE-0-CHECKLIST.md`](PHASE-0-CHECKLIST.md)).

---

# Part A — Customer PWA (`app.evida-health.de`)

Deploys the PWA **and** the `/api/chat` function together in one Vercel project, on the
custom domain **`app.evida-health.de`**.

---

## 1. Push the code to GitHub
The repo is already initialised with the remote `git@github.com:Rotfuks/evida-health.git`.
- [ ] Create the empty `evida-health` repo on GitHub (no README/license — we already have a commit).
- [ ] Push:
  ```bash
  cd evida-health
  git push -u origin main
  ```
- [ ] The app lives in the **`app/`** subfolder — that becomes the Vercel *Root Directory* (step 2).

## 2. Import the project in Vercel
- [ ] <https://vercel.com> → **Add New… → Project** → import the `Rotfuks/evida-health` repo.
- [ ] **Root Directory: `app`** ← important (the Vite app + `api/` function live there).
- [ ] Framework Preset: **Vite** (auto-detected). Build `npm run build`, output `dist` (defaults are correct).
- [ ] No `vercel.json` needed — Vercel serves `dist/` as static and auto-detects `app/api/chat.js` as a serverless function at `/api/chat`.

## 3. Environment variables
In **Project → Settings → Environment Variables**, add for **Production** (and **Preview** if you want preview deploys to work):

| Key | Value | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | your Supabase project URL | baked into the client at build |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key | safe to expose (RLS protects data) |
| `OPENROUTER_API_KEY` | your OpenRouter key | **secret** — used only by the function |
| `OPENROUTER_MODEL` | `google/gemma-4-31b-it` | paid tier (needs OpenRouter credit); `…:free` is rate-limited → chat falls back to scripted replies |
| `ALLOWED_ORIGINS` | `https://app.evida-health.de` | lets the chat function accept requests from your domain |

- [ ] All five added (Production).

## 4. First deploy
- [ ] Click **Deploy**. You get a default URL like `https://evida-health-xxxx.vercel.app` (used until the custom domain is live).

## 5. Custom domain — `app.evida-health.de`
- [ ] **Vercel → Project → Settings → Domains → Add** → enter `app.evida-health.de`.
- [ ] Vercel shows the DNS record to create. For a subdomain it's a **CNAME**:
  - At your DNS provider for **`evida-health.de`**, add:
    - Type **CNAME**, Name/Host **`app`**, Value **`cname.vercel-dns.com`** (use the exact target Vercel shows), TTL default.
  - *(Apex `evida-health.de` would need an A record instead — but you're using the `app.` subdomain, so CNAME is correct.)*
- [ ] Wait for DNS to propagate (minutes–hours). Vercel auto-issues the HTTPS certificate (Let's Encrypt) once it resolves.
- [ ] In Vercel, make sure `app.evida-health.de` is set as the **Production** domain (Vercel offers to redirect the `.vercel.app` URL to it).

## 6. Wire the domain into Auth
- [ ] **Supabase → Authentication → URL Configuration:**
  - **Site URL** = `https://app.evida-health.de`
  - **Redirect URLs** → add `https://app.evida-health.de/**`
  (so Google OAuth returns to the live app). *(You can also keep the `.vercel.app` URL here while testing.)*
- [ ] **Google Cloud → APIs & Services → Credentials → your OAuth client:**
  - **Authorized JavaScript origins** → add `https://app.evida-health.de`
  - (The Authorized redirect URI stays the Supabase callback — unchanged.)

## 7. Verify on https://app.evida-health.de
- [ ] App loads over HTTPS; catalog visible (Bibliothek).
- [ ] **Email/password login** (your shared tester account) works → favorites / plan persist after reload.
- [ ] **Google login** works *(only for OAuth "test users" while the consent screen is in testing — the shared email/password account covers everyone else)*.
- [ ] **Chat** returns a real grounded answer (confirms `/api/chat` + `ALLOWED_ORIGINS`).
- [ ] **Install as PWA**: phone browser → "Add to Home Screen" → launches full-screen.

---

# Part B — Admin console (`admin.evida-health.de`)

The Kuratoren-Konsole is a **second Vercel project from the same repo**, rooted at
`admin/`. It talks to the **same Supabase database** as the customer app and ships its own
LLM proxy `/api/admin-chat`. It is **email/password only — no Google OAuth** — so there is
no OAuth wiring to do here.

### B1. Pre-req — the curator account must be an allowlisted admin
Writes are gated by the `is_admin()` SECURITY DEFINER function, which checks the `admins`
table. [`schema.sql`](app/supabase/schema.sql) seeds it with a **placeholder** email — pick your
**real** curator address and use it consistently below. So:
- [ ] **Supabase → Authentication → Users → Add user** → create your curator email
  (e.g. `curator@yourdomain.tld`) with a password (this is the curator login). *(Auto-confirm the email.)*
- [ ] Put that same address in the `admins` table:
  `insert into public.admins (email) values ('<your-curator-email>') on conflict (email) do nothing;`
  (and remove the placeholder row if you like: `delete from public.admins where email = 'curator@example.com';`).
- [ ] *(Optional, for the verification trail)* set a **Display name** on the user
  (Authentication → Users → the user → user metadata `display_name`), since the workflow
  records `verified_by` from the signed-in curator's name.

### B2. Import the admin project in Vercel
- [ ] <https://vercel.com> → **Add New… → Project** → import the **same** `Rotfuks/evida-health` repo again.
- [ ] **Root Directory: `admin`** ← important (the Vite app + `api/admin-chat.js` live there).
- [ ] Framework Preset: **Vite** (auto-detected). Build `npm run build`, output `dist`.
- [ ] No `vercel.json` needed — Vercel serves `dist/` statically and auto-detects
  `admin/api/admin-chat.js` as a serverless function at `/api/admin-chat`.

### B3. Environment variables (admin project)
In **Project → Settings → Environment Variables**, add for **Production**:

| Key | Value | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | your Supabase project URL | same project as the app |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key | safe to expose (RLS + `is_admin()` protect writes) |
| `OPENROUTER_API_KEY` | your OpenRouter key | **secret** — used only by `/api/admin-chat` |
| `OPENROUTER_MODEL` | `google/gemma-4-31b-it` | paid tier (needs OpenRouter credit); `…:free` is rate-limited |
| `OPENPROMETHEUS_API_KEY` | your Open Prometheus key | **secret** — grounds the assistant in cited evidence; if unset, it degrades to LLM-only |
| `OPENPROMETHEUS_URL` | `https://mcp.openprometheus.com/` | MCP endpoint — set it alongside the key; evidence grounding needs both (no code default) |
| `ALLOWED_ORIGINS` | `https://admin.evida-health.de` | lets the assistant function accept requests from the admin domain |

- [ ] All added (Production). `OPENPROMETHEUS_API_KEY` is required for cited evidence; without it the assistant still works (LLM-only).

### B4. Deploy + custom domain
- [ ] **Deploy** → default `https://evida-health-admin-xxxx.vercel.app`.
- [ ] **Settings → Domains → Add** → `admin.evida-health.de`.
- [ ] At your DNS provider for `evida-health.de`: Type **CNAME**, Name/Host **`admin`**,
  Value **`cname.vercel-dns.com`** (use the exact target Vercel shows). Vercel auto-issues HTTPS once it resolves.
- [ ] Set `admin.evida-health.de` as the **Production** domain.

### B5. Verify on https://admin.evida-health.de
- [ ] Login screen shows **email/password only** (no Google button).
- [ ] Sign in as your curator account → dashboard loads the live catalog, rules and config.
- [ ] A non-admin account is **rejected** ("Kein Zugriff …") — confirms the `is_admin()` gate.
- [ ] Edit a supplement / rule → **Verifizieren & veröffentlichen** → the change appears in the customer app (RLS shows only verified/live).
- [ ] Open an editor → the **Assistent** returns a suggestion (confirms `/api/admin-chat` + `ALLOWED_ORIGINS`); if the free model is rate-limited it shows an **error message** (status + detail), not a fake reply.
- [ ] Ask a biomedical question (e.g. „Evidenz für Kreatin?") → the reply cites `[n]` and a **Quellen** list appears (confirms `OPENPROMETHEUS_API_KEY`). Takes ~20s — the evidence pipeline runs first.

---

### Notes
- **Env changes need a redeploy** — `VITE_*` vars are baked in at build time, and the chat function reads `ALLOWED_ORIGINS` at runtime per instance.
- The code also allows any `*.vercel.app` origin, so preview deploys work without extra config; production traffic uses `app.evida-health.de` via `ALLOWED_ORIGINS`.
- The chat **rate limit is in-memory per function instance** (best-effort by design); fine for a demo. For a durable cross-instance limit, add Upstash Redis later.
- The Google OAuth consent screen is in **testing** mode by default — only listed test users can use Google sign-in. Either add testers, publish the consent screen, or rely on the shared email/password account.
- Free tiers (Vercel Hobby + Supabase + OpenRouter `:free`) are sufficient for the prototype.
