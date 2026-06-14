import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anon) {
  console.error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY — copy admin/.env.example to admin/.env.local.");
}

// Same Supabase project as the customer app. Admin writes are authorised by RLS
// (is_admin() against the admins allowlist); a logged-in non-admin is read-only.
export const supabase = createClient(url, anon);
window.adminSupabase = supabase;
