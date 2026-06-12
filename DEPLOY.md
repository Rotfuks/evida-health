# Evida Health — Vercel Deployment Checklist (Phase 6)

Deploys the PWA **and** the `/api/chat` function together in one Vercel project, on the
custom domain **`app.evida-health.de`**. Assumes Supabase is set up and
[`app/supabase/schema.sql`](app/supabase/schema.sql) has been run, and you have an
OpenRouter key (see [`PHASE-0-CHECKLIST.md`](PHASE-0-CHECKLIST.md)).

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
| `OPENROUTER_MODEL` | `google/gemma-4-31b-it:free` | swap the model here anytime |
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

### Notes
- **Env changes need a redeploy** — `VITE_*` vars are baked in at build time, and the chat function reads `ALLOWED_ORIGINS` at runtime per instance.
- The code also allows any `*.vercel.app` origin, so preview deploys work without extra config; production traffic uses `app.evida-health.de` via `ALLOWED_ORIGINS`.
- The chat **rate limit is in-memory per function instance** (best-effort by design); fine for a demo. For a durable cross-instance limit, add Upstash Redis later.
- The Google OAuth consent screen is in **testing** mode by default — only listed test users can use Google sign-in. Either add testers, publish the consent screen, or rely on the shared email/password account.
- Free tiers (Vercel Hobby + Supabase + OpenRouter `:free`) are sufficient for the prototype.
