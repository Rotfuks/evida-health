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

// ---------- Plan generation (deterministic, explainable) ----------
function buildSummary(a) {
  const parts = [];
  if (a.goals && a.goals.length) parts.push(a.goals.slice(0, 3).join(", "));
  if (a.diet) parts.push(a.diet);
  if (a.activity) parts.push(`${a.activity} aktiv`);
  return parts.join(" · ");
}
function generatePlan(a) {
  const picks = new Map();
  const add = (id, reason) => { if (!picks.has(id)) picks.set(id, reason); };
  (a.goals || []).forEach(goal => {
    SUPPS.filter(s => s.level !== "weak" && s.goals.some(g => g.toLowerCase().includes(goal.toLowerCase()) || goal.toLowerCase().includes(g.toLowerCase())))
      .sort((x, y) => y.score - x.score).slice(0, 2)
      .forEach(s => add(s.id, `Für dein Ziel: ${goal}`));
  });
  if (a.diet === "Vegan" || a.diet === "Vegetarisch") { add("vitd", "Bei pflanzlicher Ernährung oft sinnvoll"); add("omega3", "Pflanzliche Ernährung — Omega-3 beachten"); }
  if (a.fish === "Selten" || a.fish === "Nie") add("omega3", "Wenig Fisch in der Ernährung");
  if (a.sun === "Wenig") add("vitd", "Wenig Sonnenlicht");
  if (a.sleep === "Schlecht" || a.stress === "Hoch") add("mag", "Für Schlaf- & Stressbalance");
  if (a.activity === "Hoch") { add("krea", "Hohe körperliche Aktivität"); add("mag", "Unterstützt Muskel- & Nervenfunktion"); }
  if (a.alcohol === "Regelmäßig") add("mag", "Regelmäßiger Alkohol — Magnesium kann sinnvoll sein");
  const defMap = { "Vitamin D": ["vitd", "Angegebener Mangel: Vitamin D"], "Magnesium": ["mag", "Angegebener Mangel: Magnesium"] };
  (a.deficiencies || []).forEach(d => { if (defMap[d]) add(defMap[d][0], defMap[d][1]); });
  (a.added || []).forEach(id => add(id, "Von dir hinzugefügt"));
  const order = { morning: 0, noon: 1, evening: 2 };
  const items = [...picks.entries()].map(([id, reason]) => { const s = getById(id); return { id, supp: s, dose: s.dose, time: s.time, reason }; })
    .sort((x, y) => (order[x.time] - order[y.time]) || (y.supp.score - x.supp.score));
  const cautions = [];
  if (a.pregnancy === "Schwanger" || a.pregnancy === "Stillend") cautions.push("Schwangerschaft/Stillzeit: bitte jedes Supplement vorab ärztlich abklären.");
  if (a.medication === "Ja") cautions.push("Du nimmst dauerhaft Medikamente — mögliche Wechselwirkungen bitte ärztlich prüfen.");
  const offCat = (a.deficiencies || []).filter(d => d === "Eisen" || d === "Vitamin B12");
  if (offCat.length) cautions.push(`${offCat.join(" & ")} ist nicht im Evida-Katalog — bitte ärztlich abklären.`);
  return { items, summary: buildSummary(a), cautions };
}

// ---------- Anamnesis flow (stepper) ----------
function AnamneseFlow({ initial = {}, onComplete, onCancel, startStep = 0, favIds = [] }) {
  const [a, setA] = React.useState({ goals: [], gender: "", age: "", pregnancy: "", diet: "", fish: "", vegetables: "", alcohol: "", activity: "", sleep: "", stress: "", sun: "", smoking: "", medication: "", deficiencies: [], added: [], ...initial });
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
