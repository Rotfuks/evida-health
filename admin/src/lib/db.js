// Evida Admin — Supabase data layer. Maps between the prototype's record shape
// (camelCase provenance fields) and the DB columns, does CRUD on supplements /
// plan_rules / plan_config, and handles auth + the admin gate. Attaches its API
// to window.adminDb / window.adminAuth so the global-style admin modules can use it.
import { supabase } from "./supabase.js";

const verdictFromLevel = (l) => ({ strong: "Gut belegt", limited: "Begrenzte Evidenz", weak: "Nicht empfohlen" }[l] || "Begrenzte Evidenz");
const dstr = (v) => (v ? String(v).slice(0, 10) : null); // timestamptz → YYYY-MM-DD
const toast = (m, t) => window.toast && window.toast(m, t);

/* ---------- mappers ---------- */
function suppToDb(s) {
  return {
    id: s.id, sort: s.sort ?? 0, name: s.name, score: s.score, level: s.level,
    status: verdictFromLevel(s.level),
    goals: s.goals || [], factors: s.factors || [], studies: s.studies ?? null, p: s.p || null,
    trend: s.trend || [], dose: s.dose || null, time: s.time || null, note: s.note || null,
    func: s.func || null, recos: s.recos || [],
    category: s.category || null, min_diet: s.min_diet || null, allergens: s.allergens || [],
    pregnancy: s.pregnancy || null, med_interaction: !!s.med_interaction, min_age: s.min_age ?? 0,
    dose_value: s.dose_value ?? null, dose_unit: s.dose_unit || null, dose_basis: s.dose_basis || "fixed",
    dose_per_kg: s.dose_per_kg ?? null, dose_min: s.dose_min ?? null, dose_max: s.dose_max ?? null,
    stage: s.stage || "draft", updated_by: s.updatedBy || null,
    updated_at: s.updatedAt || new Date().toISOString(),
    verified_by: s.verifiedBy || null, verified_at: s.verifiedAt || null,
  };
}
function suppFromDb(r) {
  return {
    id: r.id, sort: r.sort, name: r.name, score: r.score, level: r.level,
    goals: r.goals || [], factors: r.factors || [], studies: r.studies, p: r.p || "",
    trend: r.trend || [], dose: r.dose || "", time: r.time || "morning", note: r.note || "",
    func: r.func || "", recos: r.recos || [],
    category: r.category || "vitamin", min_diet: r.min_diet || "vegan", allergens: r.allergens || [],
    pregnancy: r.pregnancy || "safe", med_interaction: !!r.med_interaction, min_age: r.min_age ?? 0,
    dose: r.dose || "", time: r.time || "morning",
    dose_value: r.dose_value, dose_unit: r.dose_unit || "mg", dose_basis: r.dose_basis || "fixed",
    dose_per_kg: r.dose_per_kg, dose_min: r.dose_min, dose_max: r.dose_max,
    stage: r.stage || "draft", updatedAt: dstr(r.updated_at) || "", updatedBy: r.updated_by || "—",
    verifiedBy: r.verified_by || null, verifiedAt: dstr(r.verified_at),
  };
}
function ruleToDb(r) {
  return {
    id: r.id, active: !!r.active, priority: r.priority ?? 50, kind: r.kind,
    cond: r.cond || {}, target: r.target || [], weight: r.weight ?? 0, reason: r.reason || null,
    dose_mod: r.dose_mod ?? null, stage: r.stage || "draft", updated_by: r.updatedBy || null,
    updated_at: r.updatedAt || new Date().toISOString(),
    verified_by: r.verifiedBy || null, verified_at: r.verifiedAt || null,
  };
}
function ruleFromDb(r) {
  return {
    id: r.id, active: !!r.active, priority: r.priority, kind: r.kind,
    cond: r.cond || {}, target: r.target || [], weight: r.weight ?? 0, reason: r.reason || "",
    dose_mod: r.dose_mod ?? null, stage: r.stage || "draft",
    updatedAt: dstr(r.updated_at) || "", updatedBy: r.updated_by || "—",
    verifiedBy: r.verified_by || null, verifiedAt: dstr(r.verified_at),
  };
}
const CONFIG_COLS = ["excluded_levels", "max_supplements", "per_goal_limit", "multi_goal_bonus", "dedup_by", "prioritize_by", "enforce_goal_relevance", "enforce_diet", "enforce_allergens", "dosing_personalized", "activity_high_multiplier"];
function configToDb(c) {
  const o = {};
  CONFIG_COLS.forEach((k) => { o[k] = c[k]; });
  o.stage = c.stage || "draft";
  o.updated_at = c.updatedAt || new Date().toISOString();
  o.verified_by = c.verifiedBy || null;
  o.verified_at = c.verifiedAt || null;
  return o;
}
function configFromDb(r) {
  const o = {};
  CONFIG_COLS.forEach((k) => { o[k] = r[k]; });
  o.stage = r.stage || "draft";
  o.updatedAt = dstr(r.updated_at) || "";
  o.updatedBy = "—";
  o.verifiedBy = r.verified_by || null;
  o.verifiedAt = dstr(r.verified_at);
  return o;
}

/* ---------- data CRUD ---------- */
async function loadAll() {
  const [s, r, c] = await Promise.all([
    supabase.from("supplements").select("*").order("sort", { ascending: true }),
    supabase.from("plan_rules").select("*").order("priority", { ascending: false }),
    supabase.from("plan_config").select("*").eq("variant", "draft").maybeSingle(),
  ]);
  if (s.error) throw s.error;
  return {
    supps: (s.data || []).map(suppFromDb),
    rules: (r.data || []).map(ruleFromDb),
    config: c.data ? configFromDb(c.data) : null,
  };
}
async function saveSupp(rec) {
  const { error } = await supabase.from("supplements").upsert(suppToDb(rec), { onConflict: "id" });
  if (error) { toast("Speichern fehlgeschlagen: " + error.message, "error"); throw error; }
}
async function removeSupp(id) {
  const { error } = await supabase.from("supplements").delete().eq("id", id);
  if (error) toast("Löschen fehlgeschlagen: " + error.message, "error");
}
async function saveRule(rec) {
  const { error } = await supabase.from("plan_rules").upsert(ruleToDb(rec), { onConflict: "id" });
  if (error) { toast("Speichern fehlgeschlagen: " + error.message, "error"); throw error; }
}
async function removeRule(id) {
  const { error } = await supabase.from("plan_rules").delete().eq("id", id);
  if (error) toast("Löschen fehlgeschlagen: " + error.message, "error");
}
// The admin edits the 'draft' config row; verifying promotes it to the 'live'
// row that the customer app reads.
async function saveConfig(rec) {
  const body = configToDb(rec);
  const { error } = await supabase.from("plan_config").update(body).eq("variant", "draft");
  if (error) { toast("Speichern fehlgeschlagen: " + error.message, "error"); throw error; }
  if (rec.stage === "verified") {
    const { error: e2 } = await supabase.from("plan_config").update({ ...body, stage: "verified" }).eq("variant", "live");
    if (e2) toast("Veröffentlichen fehlgeschlagen: " + e2.message, "error");
  }
}

/* ---------- auth + admin gate ---------- */
function userFrom(u) {
  if (!u) return null;
  const m = u.user_metadata || {};
  const name = m.display_name || m.full_name || m.name || (u.email ? u.email.split("@")[0] : "Kurator:in");
  return { name, email: u.email, role: "Kurator:in" };
}
async function checkAdmin() {
  const { data, error } = await supabase.rpc("is_admin");
  return !error && !!data;
}
async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: "Anmeldung fehlgeschlagen — E-Mail oder Passwort prüfen." };
  if (!(await checkAdmin())) {
    await supabase.auth.signOut();
    return { ok: false, error: "Kein Zugriff — dieses Konto ist nicht als Kurator:in freigeschaltet." };
  }
  return { ok: true, user: userFrom(data.user) };
}
async function restore() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  if (!(await checkAdmin())) { await supabase.auth.signOut(); return null; }
  const { data: fresh } = await supabase.auth.getUser(); // fresh user_metadata (display name)
  return userFrom(fresh?.user || data.session.user);
}
async function refreshUser() {
  const { data } = await supabase.auth.getUser();
  return userFrom(data?.user);
}
async function signOut() { await supabase.auth.signOut(); }

window.adminDb = { loadAll, saveSupp, removeSupp, saveRule, removeRule, saveConfig };
window.adminAuth = { signIn, restore, signOut, refreshUser };
