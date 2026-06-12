import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anon) {
  // Surfaces a clear message instead of a cryptic crash if env is missing.
  console.error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. " +
      "Copy app/.env.example to app/.env.local and fill in your Supabase values.",
  );
}

// Single shared client. detectSessionInUrl (default true) auto-handles the
// OAuth redirect callback; persistSession (default true) keeps the session in
// localStorage so a logged-in user stays logged in across reloads.
export const supabase = createClient(url, anon);
