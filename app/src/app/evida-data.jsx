import React from "react";
import { supabase } from "../lib/supabase.js";

/* Evida — catalog access. The supplement catalog is NOT hardcoded here: it lives
   in the Supabase `supplements` table (seeded by 0002_supplements.sql) and is
   loaded once at startup via loadCatalog() before the app renders. The module
   keeps mutable SUPPS/RECO/FUNC that the helpers and the rest of the app read as
   globals; loadCatalog() fills them from the DB. GOALS is UI taxonomy (the
   anamnesis goal options), not catalog data, so it stays here. */

const GOALS = ["Herz", "Schlaf", "Immunsystem", "Energie", "Stress", "Muskeln", "Gehirn", "Knochen"];

// Catalog state — empty until loadCatalog() populates it from Supabase.
let SUPPS = [];
let RECO = {}; // id -> [[relatedId, reason], …]
let FUNC = {}; // id -> "Was es macht" text

function getById(id) { return SUPPS.find(s => s.id === id); }
function suppFunc(id) { return FUNC[id] || ""; }

// Build a recommendation list (deduped, not already favorited) from a set of favorite ids.
function buildRecos(favIds) {
  const seen = new Set(favIds);
  const out = [];
  favIds.forEach(fid => (RECO[fid] || []).forEach(([rid, reason]) => {
    if (!seen.has(rid)) { seen.add(rid); out.push({ supp: getById(rid), reason }); }
  }));
  if (!out.length) { // fallback: top-scored not yet chosen
    SUPPS.filter(s => !favIds.includes(s.id)).sort((a, b) => b.score - a.score).slice(0, 3)
      .forEach(s => out.push({ supp: s, reason: "Stark belegt für dein Ziel" }));
  }
  return out.slice(0, 3);
}

function rowToSupp(r) {
  return {
    id: r.id, name: r.name, score: r.score, level: r.level, status: r.status,
    goals: r.goals || [], factors: r.factors || [], studies: r.studies, p: r.p,
    trend: r.trend || [], dose: r.dose, time: r.time, note: r.note,
    // plan-engine attributes
    category: r.category, minDiet: r.min_diet, allergens: r.allergens || [],
    pregnancy: r.pregnancy, medInteraction: r.med_interaction, minAge: r.min_age,
    doseValue: r.dose_value, doseUnit: r.dose_unit, doseBasis: r.dose_basis || "fixed",
    dosePerKg: r.dose_per_kg, doseMin: r.dose_min, doseMax: r.dose_max,
  };
}

// Engine config + rules — populated by loadCatalog; the plan engine reads these.
let PLAN_CONFIG = null;
let PLAN_RULES = [];

// Load the catalog (and the plan engine's config + rules) from Supabase into the
// module/global state. Called once from main.jsx before render. Throws only if
// the catalog itself fails; missing config/rules degrade gracefully.
export async function loadCatalog() {
  const [suppRes, cfgRes, rulesRes] = await Promise.all([
    supabase.from("supplements").select("*").order("sort", { ascending: true }),
    supabase.from("plan_config").select("*").eq("id", 1).maybeSingle(),
    supabase.from("plan_rules").select("*").eq("active", true).order("priority", { ascending: true }),
  ]);
  if (suppRes.error) throw suppRes.error;
  SUPPS = (suppRes.data || []).map(rowToSupp);
  RECO = {};
  FUNC = {};
  (suppRes.data || []).forEach(r => {
    FUNC[r.id] = r.func || "";
    RECO[r.id] = (r.recos || []).map(x => [x.id, x.reason]);
  });
  PLAN_CONFIG = cfgRes && cfgRes.data ? cfgRes.data : null; // null → engine uses built-in defaults
  PLAN_RULES = rulesRes && rulesRes.data ? rulesRes.data : [];
  Object.assign(window, { SUPPS, RECO, FUNC, PLAN_CONFIG, PLAN_RULES });
  return SUPPS;
}

Object.assign(window, { SUPPS, GOALS, RECO, FUNC, PLAN_CONFIG, PLAN_RULES, getById, suppFunc, buildRecos, loadCatalog });
