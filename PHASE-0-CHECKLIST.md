# Evida Health — Phase 0 Setup Checklist

External accounts and keys you need to create. None of this is code — it's the
service setup that the app will plug into. Do these in parallel while the Vite
migration (Phase 1) runs. **Estimated time: ~30–40 min.**

Everything here has a free tier; no credit card required for any of it.

> When you finish, you'll have filled in the values at the bottom of this file
> (the `.env` block). Hand those back and I'll wire them in.

---

## 1. Supabase project (auth + database)

1. Go to <https://supabase.com> → **Sign in** (GitHub login is easiest).
2. **New project**:
   - Name: `evida-health`
   - Database password: generate one and **save it** (you rarely need it, but keep it).
   - Region: `Central EU (Frankfurt)` (closest to you / GDPR-friendly).
3. Wait ~2 min for it to provision.
4. Go to **Project Settings → API** and copy these two values:
   - **Project URL** → goes into `VITE_SUPABASE_URL`
   - **anon / public key** → goes into `VITE_SUPABASE_ANON_KEY` 
   - ⚠️ Do **not** copy the `service_role` key. That one is secret and we don't use it in the browser.

> The anon key is *meant* to be public — Row-Level Security (set up in Phase 3)
> is what actually protects the data.

---

## 2. Enable Google login (OIDC)

This needs a Google Cloud OAuth client, then pasting its credentials into Supabase.

### 2a. Create the Google OAuth client
1. Go to <https://console.cloud.google.com> → create a new project (e.g. `evida-health`).
2. **APIs & Services → OAuth consent screen**:
   - User type: **External** → Create.
   - App name: `Evida Health`, support email: your email, developer email: your email.
   - Scopes: leave defaults (email, profile, openid) → Save.
   - Test users: add your own Google address (and the prof's, if you have it). *(While the app is in "testing" mode only listed test users can log in via Google — that's fine; the demo email/password account below covers everyone else.)*
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Name: `evida-web`
   - **Authorized JavaScript origins**: add (we'll add the Vercel URL later)
     - `http://localhost:5173`
   - **Authorized redirect URIs**: paste your Supabase callback URL — it's
     `https://<your-project-ref>.supabase.co/auth/v1/callback`
     (find `<your-project-ref>` in the Supabase Project URL from step 1).
   - Create → copy the **Client ID** and **Client secret**.

### 2b. Paste into Supabase
1. In Supabase: **Authentication → Sign In / Providers → Google**.
2. Enable it, paste the **Client ID** and **Client secret**, Save.

---

## 3. Enable the shared email + password login

So a **selected group** (e.g. your prof) can test without a Google account.

1. In Supabase: **Authentication → Sign In / Providers → Email**.
   - Enable **Email** provider.
   - **Turn OFF "Confirm email"** (so the account works without an inbox click).
2. Create the shared user: **Authentication → Users → Add user → Create new user**:
   - Email: any address you choose (e.g. `tester@your-domain.example`).
   - Password: choose a strong one.
   - ✅ Check **Auto Confirm User**.
3. Keep these credentials **private**: record them in `app/.env.local` as `DEMO_EMAIL` /
   `DEMO_PASSWORD` (a local note only — **not** bundled into the app) and share them
   out-of-band with your testers.

> Testers sign in through the normal e-mail/password form. There is **no public
> "demo" button** and the password never ships in the client bundle.

---

## 4. OpenRouter (LLM for the chat assistant)

1. Go to <https://openrouter.ai> → **Sign in** (Google/GitHub).
2. **Settings → Keys → Create key**, name it `evida-chat`, copy it.
   - This goes into `OPENROUTER_API_KEY` — a **server-side secret** (never in the browser;
     it lives only in the Vercel function's environment).
3. Default model is `google/gemma-4-31b-it:free` (free tier). No payment needed.
   You can change the model later by editing one env var (`OPENROUTER_MODEL`).

---

## 5. Vercel (hosting — needed for deploy, Phase 6)

You can do this last; it's only required when we deploy.

1. Go to <https://vercel.com> → **Sign in with GitHub**.
2. We'll connect the repo and add the env vars there in Phase 6. Nothing to copy now.

---

## 6. Fill these in and hand back

Once you have the values above, fill this block and send it to me
(or save it as `app/.env.local` yourself — I'll show you where):

```dotenv
# Browser-safe (Vite exposes these to the client — that's fine)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Server-side only (used by the /api/chat Vercel function — NEVER prefixed with VITE_)
OPENROUTER_API_KEY=
OPENROUTER_MODEL=google/gemma-4-31b-it:free

# Shared tester login — keep PRIVATE (not bundled; share out-of-band)
DEMO_EMAIL=
DEMO_PASSWORD=

```

---

### Quick reference — who holds which secret

| Value | Lives where | Public? |
|---|---|---|
| `VITE_SUPABASE_URL` | browser bundle | yes (safe) |
| `VITE_SUPABASE_ANON_KEY` | browser bundle | yes (safe, RLS protects data) |
| `OPENROUTER_API_KEY` | Vercel function env only | **no — secret** |
| Supabase `service_role` key | not used anywhere | **no — never use it here** |
| Tester email/password | Supabase user + private note in `.env.local` | **no — share privately; never bundled** |
