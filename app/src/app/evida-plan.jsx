import React from "react";

/* Evida — Personal Plan (anamnesis-driven) + Favorites (saved list + "similar").
   Two distinct features:
   - Plan: one plan, built from an anamnesis questionnaire; editable (re-runs the form & regenerates).
   - Favoriten: a flat list of bookmarked supplements + recommendations based on that list. */

// ---------- Anamnesis question model ----------
const DIETS = ["Omnivor", "Pescetarisch", "Vegetarisch", "Vegan"];
const PSeg = ({ value, onChange, options }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    {options.map(o => {
      const on = value === o;
      return <span key={o} onClick={() => onChange(o)} style={{ cursor: "pointer", padding: "10px 16px", borderRadius: 999, fontFamily: "var(--font-primary)", fontWeight: 500, fontSize: 14.5, userSelect: "none",
        background: on ? "var(--evida-deep-teal)" : "#fff", color: on ? "#fff" : "var(--evida-graphite)", border: on ? "1px solid transparent" : "var(--border-subtle)", transition: "all var(--duration-base) var(--ease-out)" }}>{o}</span>;
    })}
  </div>
);
const PChips = ({ value = [], onToggle, options }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    {options.map(o => <ETag key={o} selected={value.includes(o)} onClick={() => onToggle(o)}>{o}</ETag>)}
  </div>
);

function QBlock({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 26 }}>
      <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 17, color: "var(--evida-deep-teal)", marginBottom: hint ? 4 : 12 }}>{label}</div>
      {hint && <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, lineHeight: 1.45, color: "var(--evida-graphite)", margin: "0 0 12px" }}>{hint}</p>}
      {children}
    </div>
  );
}

// ---------- Plan generation (dynamic, DB-driven rule engine) ----------
// Pipeline: build candidates (goals + include-rules + enforced) → filter
// eligibility (evidence/diet/allergens/pregnancy/goal) → rank (score + rule
// boosts) → dedup by category → dose → flag. Config + rules come from Supabase
// (window.PLAN_CONFIG / window.PLAN_RULES), so admins can change behaviour.
const DEFAULT_CONFIG = { excluded_levels: ["weak"], max_supplements: null, per_goal_limit: 1, multi_goal_bonus: 10, dedup_by: "category", prioritize_by: "score", enforce_goal_relevance: true, enforce_diet: true, enforce_allergens: true, dosing_personalized: true, activity_high_multiplier: 1.2 };
const SUPP_DIET_RANK = { vegan: 0, vegetarian: 1, pescetarian: 2, omnivore: 3 };
const USER_DIET_RANK = { Vegan: 0, Vegetarisch: 1, Pescetarisch: 2, Omnivor: 3 };

function buildSummary(a) {
  const parts = [];
  if (a.goals && a.goals.length) parts.push(a.goals.slice(0, 3).join(", "));
  if (a.diet) parts.push(a.diet);
  if (a.activity) parts.push(`${a.activity} aktiv`);
  return parts.join(" · ");
}

// Flat AND of in-list matches; array profile fields (goals, deficiencies, …) match on intersection.
function profileMatches(cond, a) {
  return Object.entries(cond || {}).every(([field, vals]) => {
    const want = Array.isArray(vals) ? vals : [vals];
    const pv = a[field];
    return Array.isArray(pv) ? pv.some(x => want.includes(x)) : want.includes(pv);
  });
}

function computeDose(s, a, perKgMult) {
  if (s.doseBasis === "per_kg" && s.dosePerKg) {
    const w = Number(a.weight) || 70;
    let d = s.dosePerKg * w * (perKgMult || 1);
    if (s.doseMin != null) d = Math.max(d, s.doseMin);
    if (s.doseMax != null) d = Math.min(d, s.doseMax);
    d = s.doseUnit === "mg" ? Math.round(d / 10) * 10 : Math.round(d * 10) / 10;
    return `${d} ${s.doseUnit}`;
  }
  if (s.doseBasis === "fixed" && s.doseValue != null) return `${s.doseValue} ${s.doseUnit || ""}`.trim();
  return s.dose || "—"; // 'na' or legacy
}

function goalMatch(supp, goal) {
  return (supp.goals || []).some(g => g.toLowerCase().includes(goal.toLowerCase()) || goal.toLowerCase().includes(g.toLowerCase()));
}

function generatePlan(a) {
  const cfg = (typeof window !== "undefined" && window.PLAN_CONFIG) || DEFAULT_CONFIG;
  const rules = ((typeof window !== "undefined" && window.PLAN_RULES) || []).filter(r => r.active !== false);
  const excluded = new Set(cfg.excluded_levels || []);
  const userDiet = USER_DIET_RANK[a.diet] ?? 3;
  const allergies = a.allergies || [];
  const pregnant = a.pregnancy === "Schwanger" || a.pregnancy === "Stillend";
  const enforced = new Set(a.added || []);
  const goals = a.goals || [];
  const catOf = (s) => s.category || s.id;

  // 1. Apply rules → boosts, includes, flags, per-kg dose multiplier.
  const boost = {}, ruleReason = {}, included = new Set(), planFlags = [];
  let perKgMult = 1;
  const resolve = (targets) => (targets || []).flatMap(t =>
    String(t).startsWith("cat:") ? SUPPS.filter(s => catOf(s) === String(t).slice(4)).map(s => s.id) : [t]);
  rules.forEach(r => {
    if (!profileMatches(r.cond, a)) return;
    if (r.kind === "include" || r.kind === "boost") {
      resolve(r.target).forEach(id => {
        boost[id] = (boost[id] || 0) + Number(r.weight || 0);
        if (r.kind === "include") included.add(id);
        if (r.reason && !ruleReason[id]) ruleReason[id] = r.reason;
      });
    } else if (r.kind === "flag") {
      if (r.reason) planFlags.push(r.reason);
    } else if (r.kind === "dose") {
      if (r.dose_mod && r.dose_mod.multiplier) perKgMult *= Number(r.dose_mod.multiplier);
    }
  });

  // 2. Candidate set: goal matches ∪ include-rule targets ∪ enforced picks.
  const cand = new Map();
  const ensure = (id) => { if (!cand.has(id)) { const s = getById(id); if (!s) return null; cand.set(id, { id, supp: s, reasons: [], matchedGoals: [], goalMatched: false, viaInclude: false, enforced: false }); } return cand.get(id); };
  goals.forEach(goal => {
    SUPPS.filter(s => !excluded.has(s.level) && goalMatch(s, goal)).forEach(s => {
      const c = ensure(s.id); if (c) { c.goalMatched = true; c.matchedGoals.push(goal); c.reasons.push(`Für dein Ziel: ${goal}`); }
    });
  });
  included.forEach(id => { const c = ensure(id); if (c) { c.viaInclude = true; if (ruleReason[id]) c.reasons.push(ruleReason[id]); } });
  Object.keys(boost).forEach(id => { const c = cand.get(id); if (c && ruleReason[id] && !c.reasons.includes(ruleReason[id])) c.reasons.push(ruleReason[id]); });
  enforced.forEach(id => { const c = ensure(id); if (c) { c.enforced = true; c.reasons.unshift("Von dir hinzugefügt"); } });

  // 3. Eligibility filter (enforced picks bypass filters but get flagged).
  const eligible = [];
  cand.forEach(c => {
    const s = c.supp, flags = [];
    const dietRank = SUPP_DIET_RANK[s.minDiet] ?? 0;
    const dietConflict = cfg.enforce_diet && dietRank > userDiet;
    const allergyConflict = cfg.enforce_allergens && (s.allergens || []).some(x => allergies.includes(x));
    if (!c.enforced) {
      if (excluded.has(s.level)) return;
      if (cfg.enforce_goal_relevance && !c.goalMatched && !c.viaInclude) return;
      if (dietConflict) return;
      if (allergyConflict) return;
      if (pregnant && s.pregnancy === "avoid") return;
    } else {
      if (!c.goalMatched && !c.viaInclude) flags.push("Von dir gewählt — zahlt nicht direkt auf deine Ziele ein.");
      if (dietConflict) flags.push("Passt nicht zu deiner Ernährungsweise — bewusst aufgenommen.");
      if (allergyConflict) flags.push("Enthält ein angegebenes Allergen — bitte prüfen.");
      if (excluded.has(s.level)) flags.push("Schwache Studienlage — bewusst aufgenommen.");
      if (pregnant && s.pregnancy === "avoid") flags.push("In Schwangerschaft/Stillzeit nicht empfohlen — ärztlich abklären.");
    }
    if (pregnant && s.pregnancy === "caution") flags.push("In Schwangerschaft/Stillzeit nur nach ärztlicher Rücksprache.");
    if (a.medication === "Ja" && s.medInteraction) flags.push("Mögliche Wechselwirkung mit Medikamenten — ärztlich prüfen.");
    // multi-goal synergy: reward supplements that cover several selected goals.
    // multi_goal_bonus tunes the tendency — high = prefer one supp covering many
    // goals (consolidate); low/0 = independent per-goal winners (more supplements).
    const multiGoal = (cfg.multi_goal_bonus ?? 0) * Math.max(0, (c.matchedGoals ? c.matchedGoals.length : 0) - 1);
    const rank = (s.score || 0) + (boost[c.id] || 0) * 5 + multiGoal + (c.enforced ? 1000 : 0) + (c.viaInclude ? 50 : 0);
    eligible.push({ ...c, flags, rank });
  });

  // 4. Select: top-N ranked supplement(s) per goal (default 1), plus always-kept
  //    include-rule picks (foundational, e.g. B12/D/deficiency) and enforced picks.
  eligible.sort((x, y) => y.rank - x.rank);
  const limit = cfg.per_goal_limit ?? 1;
  const keepIds = new Set();
  eligible.forEach(c => { if (c.enforced || c.viaInclude) keepIds.add(c.id); });
  goals.forEach(g => {
    eligible.filter(c => (c.matchedGoals || []).includes(g)).slice(0, limit).forEach(c => keepIds.add(c.id));
  });
  const selected = eligible.filter(c => keepIds.has(c.id)); // rank-sorted

  // Dedup by category (highest rank wins); enforced always kept and covers its category.
  const seenCat = new Map(), kept = [];
  selected.forEach(c => {
    const cat = catOf(c.supp);
    if (c.enforced) { kept.push(c); if (!seenCat.has(cat)) seenCat.set(cat, c); return; }
    if (!seenCat.has(cat)) { seenCat.set(cat, c); kept.push(c); }
  });
  // optional hard cap (keeps enforced first, then highest rank)
  let chosen = kept;
  if (cfg.max_supplements) {
    const enforcedFirst = kept.slice().sort((x, y) => (y.enforced - x.enforced) || (y.rank - x.rank));
    chosen = enforcedFirst.slice(0, cfg.max_supplements);
  }
  // flag categories that ended up with more than one supplement (forced overlap)
  const catCount = {};
  chosen.forEach(c => { const cat = catOf(c.supp); catCount[cat] = (catCount[cat] || 0) + 1; });
  chosen.forEach(c => { if (catCount[catOf(c.supp)] > 1) c.flags.push("Mehrere Mittel für denselben Bereich — Dosierung ggf. anpassen."); });

  // 5. Build items (dose + time + reason + flags), sorted by time then score.
  const order = { morning: 0, noon: 1, evening: 2 };
  const reasonFor = (c) => {
    if (c.enforced) return c.reasons[0] || "Von dir hinzugefügt";
    if ((c.matchedGoals || []).length > 1) return `Für deine Ziele: ${c.matchedGoals.join(" & ")}`;
    return c.reasons[0] || "Für dein Profil ausgewählt";
  };
  const items = chosen.map(c => ({
    id: c.id, supp: c.supp,
    dose: computeDose(c.supp, a, c.supp.doseBasis === "per_kg" ? perKgMult : 1),
    time: c.supp.time || "morning",
    reason: reasonFor(c),
    flags: c.flags,
  })).sort((x, y) => (order[x.time] - order[y.time]) || (y.supp.score - x.supp.score));

  return { items, summary: buildSummary(a), cautions: planFlags };
}

// ---------- Anamnesis flow (stepper) ----------
function AnamneseFlow({ initial = {}, onComplete, onCancel, startStep = 0, favIds = [] }) {
  const [a, setA] = React.useState({ goals: [], gender: "", age: "", weight: "", pregnancy: "", diet: "", fish: "", vegetables: "", alcohol: "", activity: "", sleep: "", stress: "", sun: "", smoking: "", medication: "", deficiencies: [], allergies: [], added: [], ...initial });
  const [step, setStep] = React.useState(startStep);
  const set = (k, v) => setA(s => ({ ...s, [k]: v }));
  const toggleArr = (k, v) => setA(s => ({ ...s, [k]: (s[k] || []).includes(v) ? s[k].filter(x => x !== v) : [...(s[k] || []), v] }));

  const steps = [
    { title: "Über dich", required: () => a.goals.length > 0 && a.gender && a.age && (a.gender !== "Weiblich" || a.pregnancy), body: (
      <React.Fragment>
        <QBlock label="Was möchtest du erreichen?" hint="Mehrfachauswahl — daraus leiten wir deine Basis ab.">
          <PChips value={a.goals} onToggle={v => toggleArr("goals", v)} options={GOALS} />
        </QBlock>
        <QBlock label="Geschlecht"><PSeg value={a.gender} onChange={v => set("gender", v)} options={["Weiblich", "Männlich", "Divers"]} /></QBlock>
        <QBlock label="Altersgruppe"><PSeg value={a.age} onChange={v => set("age", v)} options={["18–29", "30–44", "45–59", "60+"]} /></QBlock>
        <QBlock label="Gewicht (kg)" hint="Optional — für eine genauere Dosierung gewichtsabhängiger Supplements.">
          <input type="number" inputMode="numeric" value={a.weight} onChange={e => set("weight", e.target.value)} placeholder="z. B. 72"
            style={{ width: 140, boxSizing: "border-box", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "11px 14px", fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-mono-dark)", background: "#fff", outline: "none" }} />
        </QBlock>
        {a.gender === "Weiblich" && (
          <QBlock label="Schwangerschaft oder Stillzeit?" hint="Wichtig für die Sicherheit deiner Empfehlungen."><PSeg value={a.pregnancy} onChange={v => set("pregnancy", v)} options={["Nein", "Schwanger", "Stillend"]} /></QBlock>
        )}
      </React.Fragment>
    )},
    { title: "Ernährung", required: () => a.diet && a.fish && a.vegetables && a.alcohol, body: (
      <React.Fragment>
        <QBlock label="Wie ernährst du dich?"><PSeg value={a.diet} onChange={v => set("diet", v)} options={DIETS} /></QBlock>
        <QBlock label="Wie oft isst du Fisch?"><PSeg value={a.fish} onChange={v => set("fish", v)} options={["Regelmäßig", "Selten", "Nie"]} /></QBlock>
        <QBlock label="Obst & Gemüse pro Tag?"><PSeg value={a.vegetables} onChange={v => set("vegetables", v)} options={["Selten", "Manchmal", "Täglich"]} /></QBlock>
        <QBlock label="Alkohol?"><PSeg value={a.alcohol} onChange={v => set("alcohol", v)} options={["Nie", "Gelegentlich", "Regelmäßig"]} /></QBlock>
      </React.Fragment>
    )},
    { title: "Lebensstil", required: () => a.activity && a.sleep && a.stress && a.sun, body: (
      <React.Fragment>
        <QBlock label="Körperliche Aktivität"><PSeg value={a.activity} onChange={v => set("activity", v)} options={["Wenig", "Moderat", "Hoch"]} /></QBlock>
        <QBlock label="Schlafqualität"><PSeg value={a.sleep} onChange={v => set("sleep", v)} options={["Gut", "Okay", "Schlecht"]} /></QBlock>
        <QBlock label="Stresslevel"><PSeg value={a.stress} onChange={v => set("stress", v)} options={["Niedrig", "Mittel", "Hoch"]} /></QBlock>
        <QBlock label="Zeit im Freien / Sonne"><PSeg value={a.sun} onChange={v => set("sun", v)} options={["Wenig", "Viel"]} /></QBlock>
      </React.Fragment>
    )},
    { title: "Gesundheit", required: () => a.smoking && a.medication, body: (
      <React.Fragment>
        <QBlock label="Rauchst du?"><PSeg value={a.smoking} onChange={v => set("smoking", v)} options={["Nein", "Ja"]} /></QBlock>
        <QBlock label="Bekannte Nährstoffmängel?" hint="Optional — Mehrfachauswahl."><PChips value={a.deficiencies} onToggle={v => toggleArr("deficiencies", v)} options={["Eisen", "Vitamin D", "Vitamin B12", "Magnesium", "Keine / unsicher"]} /></QBlock>
        <QBlock label="Nimmst du dauerhaft Medikamente?" hint="Hilft uns, auf mögliche Wechselwirkungen hinzuweisen."><PSeg value={a.medication} onChange={v => set("medication", v)} options={["Nein", "Ja", "Keine Angabe"]} /></QBlock>
        <QBlock label="Allergien oder Unverträglichkeiten?" hint="Optional — Mehrfachauswahl. Betroffene Supplements schließen wir aus."><PChips value={a.allergies} onToggle={v => toggleArr("allergies", v)} options={["Fisch", "Milch", "Soja", "Gluten", "Schalentiere", "Keine"]} /></QBlock>
      </React.Fragment>
    )},
    { title: "Feste Supplements", required: () => true, body: (
      <QBlock label="Möchtest du etwas fest aufnehmen?" hint="Optional. Diese landen sicher in deinem Plan — unabhängig von der Auswertung.">
        {favIds.length > 0 && (
          <div style={{ marginBottom: 18 }}>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Aus deinen Favoriten</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {favIds.map(id => { const s = getById(id); return <ETag key={id} selected={(a.added || []).includes(id)} onClick={() => toggleArr("added", id)}>{s.name}</ETag>; })}
            </div>
          </div>
        )}
        <div className="eyebrow" style={{ marginBottom: 8 }}>Alle Supplements</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {SUPPS.map(s => {
            const on = (a.added || []).includes(s.id);
            return (
              <div key={s.id} onClick={() => toggleArr("added", s.id)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: "var(--radius-md)", cursor: "pointer",
                background: on ? "var(--evida-soft-mist)" : "#fff", border: on ? "1px solid var(--evida-sage)" : "var(--border-subtle)" }}>
                <EScoreRing value={s.score} size={34} stroke={3.5} animate={false} showMax={false} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--evida-deep-teal)" }}>{s.name}</div>
                  <div style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--evida-graphite)" }}>{s.goals.slice(0, 2).join(" · ")}</div>
                </div>
                <span style={{ width: 24, height: 24, borderRadius: "50%", flex: "none", display: "inline-flex", alignItems: "center", justifyContent: "center",
                  background: on ? "var(--evida-deep-teal)" : "#fff", color: "#fff", border: on ? "1px solid transparent" : "1.5px solid var(--evida-sage)" }}>{on ? <IcCheck size={15} /> : <IcPlus size={15} />}</span>
              </div>
            );
          })}
        </div>
      </QBlock>
    )},
  ];

  const isLast = step === steps.length - 1;
  const cur = steps[step];
  const canNext = cur.required();

  return (
    <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", background: "var(--evida-off-white)" }}>
      <div style={{ padding: `${PAGE_TOP}px 22px 14px` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 40, marginBottom: 14 }}>
          <button onClick={() => step === 0 ? onCancel() : setStep(step - 1)} aria-label="Zurück" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)", flex: "none" }}><IcChevronL size={20} /></button>
          <div style={{ flex: 1 }}>
            <div className="eyebrow" style={{ marginBottom: 2 }}>Anamnese · {step + 1}/{steps.length}</div>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 24, color: "var(--evida-deep-teal)", letterSpacing: "-0.02em" }}>{cur.title}</div>
          </div>
          <button onClick={onCancel} aria-label="Abbrechen" style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--evida-graphite)", display: "inline-flex" }}><IcX size={20} /></button>
        </div>
        <div style={{ height: 5, borderRadius: 999, background: "var(--evida-soft-stone)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${(step + 1) / steps.length * 100}%`, background: "var(--evida-deep-teal)", borderRadius: 999, transition: "width var(--duration-slow) var(--ease-out)" }} />
        </div>
      </div>

      <div style={{ flex: 1, overflow: "auto", padding: "8px 22px 24px" }}>{cur.body}</div>

      <div style={{ padding: "12px 22px 16px", borderTop: "var(--border-subtle)", background: "var(--evida-off-white)" }}>
        <EBtn fullWidth size="lg" variant={canNext ? "primary" : "secondary"}
          onClick={() => { if (!canNext) return; isLast ? onComplete(a) : setStep(step + 1); }}
          iconRight={isLast ? <IcCheck size={20} /> : <IcArrowR size={20} />}
          style={canNext ? {} : { opacity: 0.5, pointerEvents: "none" }}>
          {isLast ? "Plan erstellen" : "Weiter"}
        </EBtn>
      </div>
    </div>
  );
}

// ---------- Plan: empty / intro ----------
function PlanIntro({ onStart }) {
  const bullets = [["Deine Ziele", IcTarget], ["Körper & Ernährung", IcUtensils], ["Gewohnheiten & Schlaf", IcActivity]];
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Personalisiert" title="Mein Plan" />
      <div style={{ padding: "0 22px" }}>
        <ECard style={{ padding: "28px 24px" }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--evida-soft-mist)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)", marginBottom: 16 }}><IcCompass size={28} /></div>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 22, color: "var(--evida-deep-teal)", letterSpacing: "-0.02em", marginBottom: 8 }}>Dein persönlicher Plan</div>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.55, color: "var(--evida-mono-dark)", margin: "0 0 20px" }}>
            Beantworte eine kurze Anamnese — wir leiten daraus eine evidenzbasierte, auf dich zugeschnittene Auswahl ab. Du behältst die Entscheidungshoheit.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
            {bullets.map(([t, Ic]) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: "var(--evida-off-white)", border: "var(--border-subtle)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)", flex: "none" }}><Ic size={18} /></span>
                <span style={{ fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-mono-dark)" }}>{t}</span>
              </div>
            ))}
          </div>
          <EBtn fullWidth size="lg" onClick={onStart} iconRight={<IcArrowR size={20} />}>Anamnese starten</EBtn>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--evida-graphite)", textAlign: "center", margin: "12px 0 0" }}>ca. 1–2 Minuten · jederzeit änderbar</p>
        </ECard>
      </div>
    </div>
  );
}

// ---------- Plan: generated view ----------
function PlanView({ answers, onEdit, open, checked: checkedProp, setChecked: setCheckedProp }) {
  const { items, summary, cautions } = generatePlan(answers);
  const [localChecked, setLocalChecked] = React.useState({});
  const checked = checkedProp || localChecked;
  const setChecked = setCheckedProp || setLocalChecked;
  const slots = [["morning", "Morgens", IcSunrise], ["noon", "Mittags", IcSun], ["evening", "Abends", IcMoon]];
  const doneCount = Object.values(checked).filter(Boolean).length;

  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Personalisiert" title="Mein Plan"
        right={<button onClick={onEdit} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 38, padding: "0 14px", borderRadius: 12, border: "var(--border-subtle)", background: "#fff", cursor: "pointer", color: "var(--evida-deep-teal)", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13.5, whiteSpace: "nowrap" }}><IcEdit size={16} />Bearbeiten</button>} />
      <div style={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: 18 }}>
        {/* summary */}
        <div style={{ display: "flex", gap: 12, padding: "14px 16px", background: "var(--evida-soft-mist)", borderRadius: "var(--radius-lg)", alignItems: "flex-start" }}>
          <span style={{ color: "var(--evida-deep-teal)", marginTop: 1, flex: "none" }}><IcCompass size={19} /></span>
          <div>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13.5, color: "var(--evida-deep-teal)", marginBottom: 2 }}>Auf Basis deiner Anamnese</div>
            <div style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, color: "var(--evida-mono-dark)", lineHeight: 1.45 }}>{summary}</div>
          </div>
        </div>

        {cautions.map((c, i) => (
          <div key={i} style={{ display: "flex", gap: 12, padding: "14px 16px", background: "var(--evida-risk-soft)", borderRadius: "var(--radius-md)", alignItems: "flex-start" }}>
            <span style={{ color: "var(--evida-risk)", marginTop: 1, flex: "none" }}><IcShield size={18} /></span>
            <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: 0 }}>{c}</p>
          </div>
        ))}

        {/* Heute — intake by time of day */}
        <div>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 18, color: "var(--evida-deep-teal)" }}>Heute</div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--evida-graphite)", whiteSpace: "nowrap" }}>{doneCount}/{items.length} genommen</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {slots.map(([key, label, Ic]) => {
              const list = items.filter(it => it.time === key);
              if (!list.length) return null;
              return (
                <ECard key={key} style={{ padding: "16px 18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "var(--evida-graphite)" }}><Ic size={17} /><span className="eyebrow">{label}</span></div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {list.map(it => {
                      const on = !!checked[it.id];
                      return (
                        <div key={it.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <button onClick={() => setChecked(c => ({ ...c, [it.id]: !c[it.id] }))} aria-label="Eingenommen"
                            style={{ width: 26, height: 26, borderRadius: "50%", flex: "none", cursor: "pointer", border: on ? "1px solid transparent" : "1.5px solid var(--evida-sage)", background: on ? "var(--evida-positive)" : "#fff", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", transition: "all var(--duration-base) var(--ease-out)" }}>{on && <IcCheck size={15} />}</button>
                          <div style={{ flex: 1, minWidth: 0 }} onClick={() => open && open(it.id)}>
                            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: on ? "var(--evida-graphite)" : "var(--evida-deep-teal)", textDecoration: on ? "line-through" : "none" }}>{it.supp.name}</div>
                            <div style={{ fontFamily: "var(--font-secondary)", fontSize: 12.5, color: "var(--evida-graphite)" }}>{it.reason}</div>
                          </div>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--evida-graphite)", whiteSpace: "nowrap", flex: "none" }}>{it.dose}</span>
                        </div>
                      );
                    })}
                  </div>
                </ECard>
              );
            })}
          </div>
        </div>

        {/* Why these — what each does + why it's relevant to you */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ color: "var(--evida-deep-teal)" }}><IcInfo size={18} /></span>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 18, color: "var(--evida-deep-teal)" }}>Warum genau diese Auswahl?</div>
          </div>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "var(--evida-graphite)", margin: "0 0 12px", lineHeight: 1.45 }}>Damit du nicht blind vertraust: was jedes Supplement macht und warum es zu dir passt.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {items.map(it => (
              <ECard key={it.id} style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <EScoreRing value={it.supp.score} size={36} stroke={4} animate={false} showMax={false} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--evida-deep-teal)" }}>{it.supp.name}</div>
                    <div style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--evida-deep-teal)", opacity: 0.75 }}>{it.reason}</div>
                  </div>
                </div>
                <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: 0 }}>{suppFunc(it.id)}</p>
                {(it.flags || []).map((f, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, marginTop: 10, padding: "8px 11px", background: "var(--evida-risk-soft)", borderRadius: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "var(--evida-risk)", flex: "none", marginTop: 1 }}><IcShield size={14} /></span>
                    <span style={{ fontFamily: "var(--font-secondary)", fontSize: 12.5, lineHeight: 1.4, color: "var(--evida-mono-dark)" }}>{f}</span>
                  </div>
                ))}
              </ECard>
            ))}
          </div>
        </div>

        <InfoNote>Empfehlungen basieren auf deinen Angaben und der aktuellen Studienlage — keine ärztliche Beratung. Ändere deine Anamnese jederzeit über „Bearbeiten".</InfoNote>
      </div>
    </div>
  );
}

// ---------- Favorites (saved list + "similar") ----------
function FavoritesScreen({ favIds, open, removeFav, onBack, addFav, notes = {}, setNote = () => {} }) {
  const favs = favIds.map(getById);
  const similar = buildRecos(favIds);
  return (
    <div style={{ paddingBottom: 24 }}>
      <Header sub="Gemerkt" title="Favoriten" onBack={onBack} />
      <div style={{ padding: "0 22px" }}>
        {!favs.length ? (
          <ECard style={{ textAlign: "center", padding: "36px 24px" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--evida-soft-mist)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)", marginBottom: 14 }}><IcBookmark size={26} /></div>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 17, color: "var(--evida-deep-teal)", marginBottom: 6 }}>Noch keine Favoriten</div>
            <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14, lineHeight: 1.5, color: "var(--evida-graphite)", margin: 0 }}>Tippe auf das Lesezeichen bei einem Supplement, um es hier zu sammeln.</p>
          </ECard>
        ) : (
          <React.Fragment>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {favs.map(s => (
                <ECard key={s.id} style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div onClick={() => open(s.id)} style={{ cursor: "pointer", flex: "none" }}><EScoreRing value={s.score} size={46} stroke={4.5} animate={false} showMax={false} /></div>
                    <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => open(s.id)}>
                      <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--evida-deep-teal)" }}>{s.name}</div>
                      <div style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--evida-graphite)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.goals.join(" · ")}</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); removeFav(s.id); }} aria-label="Entfernen" style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--evida-deep-teal)", display: "inline-flex", padding: 4, flex: "none" }}><IcBookmarkFill size={18} /></button>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, marginTop: 12, paddingTop: 11, borderTop: "var(--border-subtle)" }}>
                    <span style={{ color: "var(--evida-graphite)", flex: "none" }}><IcEdit size={15} /></span>
                    <input value={notes[s.id] || ""} onChange={e => setNote(s.id, e.target.value)}
                      placeholder="Persönliche Notiz — z. B. Dosis, Marke, Erfahrung …"
                      style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", fontFamily: "var(--font-secondary)", fontSize: 13.5, color: "var(--evida-mono-dark)" }} />
                  </div>
                </ECard>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ color: "var(--evida-sage)" }}><IcSparkles size={18} /></span>
              <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 18, color: "var(--evida-deep-teal)" }}>Ähnliche Supplements</div>
            </div>
            <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "var(--evida-graphite)", margin: "0 0 12px", lineHeight: 1.45 }}>Basierend auf deinen Favoriten — zum Stöbern, nicht als Empfehlung.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {similar.map(({ supp, reason }) => (
                <ECard key={supp.id} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 14 }}>
                  <EScoreRing value={supp.score} size={46} stroke={4.5} animate={false} showMax={false} />
                  <div style={{ flex: 1, minWidth: 0 }} onClick={() => open(supp.id)}>
                    <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--evida-deep-teal)" }}>{supp.name}</div>
                    <div style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "var(--evida-graphite)", lineHeight: 1.4 }}>{reason}</div>
                  </div>
                  <button onClick={() => addFav && addFav(supp.id)} aria-label="Merken" style={{ width: 36, height: 36, flex: "none", borderRadius: 10, border: "var(--border-subtle)", background: "#fff", cursor: "pointer", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><IcPlus size={18} /></button>
                </ECard>
              ))}
            </div>
          </React.Fragment>
        )}
      </div>
    </div>
  );
}

// ---------- Showcase wrappers (for the canvas) ----------
const SAMPLE_ANSWERS = { goals: ["Herz", "Energie"], gender: "Weiblich", age: "30–44", pregnancy: "Nein", diet: "Pescetarisch", fish: "Regelmäßig", activity: "Hoch", sleep: "Okay", stress: "Mittel", sun: "Wenig", smoking: "Nein", medication: "Ja", deficiencies: ["Vitamin D"], added: ["mag"] };
function PlanViewShowcase({ open }) { return <div style={{ height: "100%", overflow: "auto", background: "var(--evida-off-white)" }}><PlanView answers={SAMPLE_ANSWERS} onEdit={() => {}} open={open} /></div>; }
function AnamneseShowcase() { return <AnamneseFlow initial={{ goals: ["Herz", "Energie"] }} favIds={["omega3", "vitd"]} startStep={0} onComplete={() => {}} onCancel={() => {}} />; }
function PlanIntroShowcase({ onStart }) { return <div style={{ height: "100%", overflow: "auto", background: "var(--evida-off-white)" }}><PlanIntro onStart={onStart || (() => {})} /></div>; }
function FavoritesShowcase({ open }) { return <div style={{ height: "100%", overflow: "auto", background: "var(--evida-off-white)" }}><FavoritesScreen favIds={["omega3", "vitd", "krea"]} notes={{ omega3: "1000 mg, morgens zum Frühstück", krea: "Pulver — nach dem Training" }} open={open || (() => {})} removeFav={() => {}} addFav={() => {}} /></div>; }

Object.assign(window, {
  AnamneseFlow, PlanIntro, PlanView, FavoritesScreen, generatePlan,
  PlanViewShowcase, AnamneseShowcase, PlanIntroShowcase, FavoritesShowcase, SAMPLE_ANSWERS,
});
