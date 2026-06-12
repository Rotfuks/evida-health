import { supabase } from "./supabase.js";

// Local calendar day as YYYY-MM-DD. Used for both reading and writing plan
// checks so the "taken today" view is consistent in the user's own timezone.
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// One round-trip on login: favorites (+ notes), the single plan, and today's checks.
export async function fetchUserData(userId) {
  const [favRes, planRes, checkRes] = await Promise.all([
    supabase.from("favorites").select("supplement_id, note").eq("user_id", userId),
    supabase.from("plans").select("answers").eq("user_id", userId).maybeSingle(),
    supabase.from("plan_checks").select("supplement_id").eq("user_id", userId).eq("day", todayStr()),
  ]);
  const favs = {};
  const favNotes = {};
  (favRes.data || []).forEach((r) => {
    favs[r.supplement_id] = true;
    if (r.note) favNotes[r.supplement_id] = r.note;
  });
  const planChecked = {};
  (checkRes.data || []).forEach((r) => { planChecked[r.supplement_id] = true; });
  return { favs, favNotes, plan: planRes.data?.answers ?? null, planChecked };
}

// NOTE: supabase-js query builders are lazy — the request only fires when the
// builder is awaited. These are called fire-and-forget, so they MUST await
// internally (an async body runs its awaits even if the caller ignores the
// returned promise). Errors are logged rather than thrown.
export async function addFavorite(userId, supplementId) {
  const { error } = await supabase
    .from("favorites")
    .upsert({ user_id: userId, supplement_id: supplementId }, { onConflict: "user_id,supplement_id", ignoreDuplicates: true });
  if (error) console.error("addFavorite failed:", error.message);
}

export async function removeFavorite(userId, supplementId) {
  const { error } = await supabase.from("favorites").delete().eq("user_id", userId).eq("supplement_id", supplementId);
  if (error) console.error("removeFavorite failed:", error.message);
}

export async function setFavoriteNote(userId, supplementId, note) {
  const { error } = await supabase
    .from("favorites")
    .upsert({ user_id: userId, supplement_id: supplementId, note }, { onConflict: "user_id,supplement_id" });
  if (error) console.error("setFavoriteNote failed:", error.message);
}

// Save (or replace) the user's one plan. A new plan invalidates prior daily checks.
export async function savePlan(userId, answers) {
  const { error } = await supabase
    .from("plans")
    .upsert({ user_id: userId, answers, generated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) console.error("savePlan failed:", error.message);
  await supabase.from("plan_checks").delete().eq("user_id", userId);
}

// Toggle "taken today" for one supplement.
export async function setCheck(userId, supplementId, taken) {
  const q = taken
    ? supabase.from("plan_checks").upsert({ user_id: userId, supplement_id: supplementId, day: todayStr() }, { onConflict: "user_id,supplement_id,day", ignoreDuplicates: true })
    : supabase.from("plan_checks").delete().eq("user_id", userId).eq("supplement_id", supplementId).eq("day", todayStr());
  const { error } = await q;
  if (error) console.error("setCheck failed:", error.message);
}
