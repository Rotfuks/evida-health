/* Evida Admin — Supplements: list table + split editor (form ‖ AI assistant). */

function useNarrow(bp = 1080) {
  const [n, setN] = React.useState(typeof window !== "undefined" && window.innerWidth < bp);
  React.useEffect(() => { const on = () => setN(window.innerWidth < bp); window.addEventListener("resize", on); return () => window.removeEventListener("resize", on); }, [bp]);
  return n;
}

/* ================= LIST ================= */
function SupplementsList() {
  const { Ic, Button, ScoreRing, Badge, SearchField, Select, PageHeader, EmptyState, ConfirmDialog, Sparkline } = window;
  const st = window.useStore();
  const [q, setQ] = React.useState("");
  const [stage, setStage] = React.useState("all");
  const [sort, setSort] = React.useState("score");
  const [del, setDel] = React.useState(null);

  let list = st.supps.filter((s) =>
    (stage === "all" || s.stage === stage) &&
    (s.name.toLowerCase().includes(q.toLowerCase()) || s.goals.join(" ").toLowerCase().includes(q.toLowerCase()) || s.id.includes(q.toLowerCase()))
  );
  list = [...list].sort((a, b) => sort === "score" ? b.score - a.score : sort === "name" ? a.name.localeCompare(b.name) : sort === "updated" ? (a.updatedAt < b.updatedAt ? 1 : -1) : a.sort - b.sort);

  function remove(id) { window.Store.set((s) => ({ ...s, supps: s.supps.filter((x) => x.id !== id) })); window.adminDb.removeSupp(id); window.toast("Supplement gelöscht", "info"); setDel(null); }
  function duplicate(s) {
    const copy = { ...s, id: window.uid(s.id.slice(0, 4)), name: s.name + " (Kopie)", stage: "draft", verifiedBy: null, verifiedAt: null, updatedAt: window.today(), updatedBy: st.auth?.name || "—", sort: st.supps.length + 1 };
    window.Store.set((x) => ({ ...x, supps: [...x.supps, copy] })); window.adminDb.saveSupp(copy); window.toast("Als Entwurf dupliziert", "success");
  }

  const counts = { all: st.supps.length, draft: st.supps.filter((s) => s.stage === "draft").length, review: st.supps.filter((s) => s.stage === "review").length, verified: st.supps.filter((s) => s.stage === "verified").length };
  const { isMobile } = window.useViewport();

  return (
    <div style={{ overflowY: "auto", height: "100%", padding: isMobile ? "20px 16px" : "32px 40px" }}>
      <div className="ev-fade-up" style={{ maxWidth: 1180, margin: "0 auto" }}>
        <PageHeader eyebrow="Katalog" title="Supplemente" sub="Der Katalog, der in der Evida-App erscheint. Anlegen, bearbeiten und veröffentlichen — verifiziert über das 4-Augen-Prinzip."
          actions={<Button variant="primary" iconLeft={<Ic.plus size={17} />} onClick={() => window.navigate("supplement-edit", { id: null })}>{isMobile ? "Neu" : "Neues Supplement"}</Button>} />

        {/* toolbar */}
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: isMobile ? "100%" : 240 }}>
            <SearchField value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Suche nach Name, Ziel oder ID" />
          </div>
          <div style={{ flex: isMobile ? 1 : "none", minWidth: 0, overflowX: "auto" }}><StageFilter stage={stage} setStage={setStage} counts={counts} /></div>
          <div style={{ width: isMobile ? "100%" : 190 }}>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} options={[{ value: "score", label: "Sortieren: Score" }, { value: "name", label: "Sortieren: Name" }, { value: "updated", label: "Sortieren: Zuletzt" }, { value: "sort", label: "Sortieren: Reihenfolge" }]} />
          </div>
        </div>

        {/* table */}
        <div style={{ background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", overflow: "hidden" }}>
          {!isMobile && (
            <div style={{ display: "grid", gridTemplateColumns: "58px 2.2fr 1.4fr 1.1fr 86px 1fr 84px", gap: 14, padding: "13px 22px", borderBottom: "var(--border-subtle)", background: "var(--surface-page)" }}>
              {["", "Supplement", "Ziele", "Evidenz", "Trend", "Status", ""].map((h, i) => <span key={i} className="eyebrow" style={{ fontSize: 10.5 }}>{h}</span>)}
            </div>
          )}
          {list.length === 0 ? (
            <EmptyState title="Keine Treffer" body="Passe Suche oder Filter an, oder lege ein neues Supplement an." />
          ) : list.map((s) => <SuppRow key={s.id} s={s} mobile={isMobile} onEdit={() => window.navigate("supplement-edit", { id: s.id })} onDup={() => duplicate(s)} onDel={() => setDel(s)} />)}
        </div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-muted)", marginTop: 12, textAlign: "right" }}>{list.length} von {st.supps.length} Einträgen</div>
      </div>

      <ConfirmDialog open={!!del} title="Supplement löschen?" body={del ? `„${del.name}“ wird endgültig aus dem Katalog entfernt.` : ""} onCancel={() => setDel(null)} onConfirm={() => remove(del.id)} />
    </div>
  );
}

function StageFilter({ stage, setStage, counts }) {
  const opts = [["all", "Alle"], ["draft", "Entwurf"], ["review", "Prüfung"], ["verified", "Verifiziert"]];
  return (
    <div style={{ display: "inline-flex", background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", padding: 3, boxShadow: "var(--shadow-soft)" }}>
      {opts.map(([v, l]) => (
        <button key={v} onClick={() => setStage(v)} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: "none", borderRadius: "var(--radius-sm)", padding: "7px 12px", cursor: "pointer", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13, background: stage === v ? "var(--evida-deep-teal)" : "transparent", color: stage === v ? "#fff" : "var(--text-muted)", transition: "background var(--duration-base) var(--ease-out)" }}>
          {l}<span style={{ fontFamily: "var(--font-mono)", fontSize: 11, opacity: 0.8 }}>{counts[v]}</span>
        </button>
      ))}
    </div>
  );
}

function SuppRow({ s, onEdit, onDup, onDel, mobile }) {
  const { Ic, ScoreRing, Badge, Sparkline } = window;
  const [hover, setHover] = React.useState(false);
  const cat = window.CATEGORIES.find((c) => c.value === s.category)?.label || s.category;

  if (mobile) {
    return (
      <div onClick={onEdit} style={{ display: "flex", flexDirection: "column", gap: 12, padding: "15px 16px", borderBottom: "var(--border-subtle)", cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
          <ScoreRing value={s.score} size={46} stroke={4.5} animate={false} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 16, color: "var(--text-heading)" }}>{s.name}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-muted)", marginTop: 1 }}>{s.id} · {cat}</div>
          </div>
          <window.StageBadge stage={s.stage} />
        </div>
        <div style={{ fontFamily: "var(--font-primary)", fontSize: 13, color: "var(--text-muted)" }}>{s.goals.join(" · ")}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <Badge tone={s.level}>{window.verdictFromLevel(s.level)}</Badge>
          <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
            <RowBtn label="Duplizieren" onClick={onDup}><Ic.copy size={17} /></RowBtn>
            <RowBtn label="Löschen" danger onClick={onDel}><Ic.trash size={17} /></RowBtn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={onEdit} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "grid", gridTemplateColumns: "58px 2.2fr 1.4fr 1.1fr 86px 1fr 84px", gap: 14, alignItems: "center", padding: "14px 22px", borderBottom: "var(--border-subtle)", cursor: "pointer", background: hover ? "var(--surface-info)" : "transparent", transition: "background var(--duration-base) var(--ease-out)" }}>
      <ScoreRing value={s.score} size={48} stroke={4.5} animate={false} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--text-heading)" }}>{s.name}</div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: "var(--text-muted)", marginTop: 1 }}>{s.id} · {cat}</div>
      </div>
      <div style={{ fontFamily: "var(--font-primary)", fontSize: 13, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.goals.join(" · ")}</div>
      <div><Badge tone={s.level}>{window.verdictFromLevel(s.level)}</Badge></div>
      <div onClick={(e) => e.stopPropagation()}><Sparkline data={s.trend} /></div>
      <div><window.StageBadge stage={s.stage} /></div>
      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4, justifyContent: "flex-end", opacity: hover ? 1 : 0.35, transition: "opacity var(--duration-base) var(--ease-out)" }}>
        <RowBtn label="Duplizieren" onClick={onDup}><Ic.copy size={16} /></RowBtn>
        <RowBtn label="Löschen" danger onClick={onDel}><Ic.trash size={16} /></RowBtn>
      </div>
    </div>
  );
}
function RowBtn({ children, onClick, label, danger }) {
  const [h, setH] = React.useState(false);
  return (
    <button aria-label={label} title={label} onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ width: 32, height: 32, borderRadius: "var(--radius-sm)", border: "none", background: h ? (danger ? "var(--evida-risk-soft)" : "var(--surface-muted)") : "transparent", color: danger && h ? "var(--evida-risk)" : "var(--text-muted)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all var(--duration-base) var(--ease-out)" }}>
      {children}
    </button>
  );
}

/* ================= EDITOR (split: form ‖ assistant) ================= */
const EMPTY_SUPP = {
  id: "", name: "", score: 50, level: "limited", studies: 0, p: "", trend: [],
  factors: [["Studienqualität", 50], ["Konsistenz", 50], ["Studiendesign", 50], ["Relevanz", 50]],
  goals: [], note: "", func: "", recos: [], category: "vitamin", min_diet: "vegan", allergens: [],
  pregnancy: "safe", med_interaction: false, min_age: 0, dose: "", time: "morning",
  dose_value: null, dose_unit: "mg", dose_basis: "fixed", dose_per_kg: null, dose_min: null, dose_max: null,
  stage: "draft", updatedAt: "", updatedBy: "", verifiedBy: null,
};

function SupplementEditor({ id }) {
  const { Ic, Button } = window;
  const st = window.useStore();
  const existing = id ? st.supps.find((s) => s.id === id) : null;
  const isNew = !existing;
  const [form, setForm] = React.useState(() => existing ? { ...existing } : { ...EMPTY_SUPP });
  const [dirty, setDirty] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [showAssist, setShowAssist] = React.useState(false);
  const narrow = useNarrow(1024);
  const formRef = React.useRef(form); formRef.current = form;

  function set(patch) { setForm((f) => ({ ...f, ...patch })); setDirty(true); }
  function toggleArr(key, val) { setForm((f) => { const has = f[key].includes(val); return { ...f, [key]: has ? f[key].filter((x) => x !== val) : [...f[key], val] }; }); setDirty(true); }

  // keep level synced to score
  React.useEffect(() => { const lvl = window.levelFromScore(form.score); if (lvl !== form.level) setForm((f) => ({ ...f, level: lvl })); }, [form.score]);

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Name erforderlich";
    if (!form.id.trim()) e.id = "ID erforderlich";
    if (form.goals.length === 0) e.goals = "Mindestens ein Ziel";
    if (!form.func.trim()) e.func = "Funktion beschreiben";
    setErrors(e); return Object.keys(e).length === 0;
  }

  function persist(stage, opts = {}) {
    if (!validate()) { window.toast("Bitte Pflichtfelder ausfüllen", "error"); return false; }
    const now = window.today();
    const verifying = stage === "verified";
    const rec = { ...form, id: form.id.trim() || window.uid("sup"), stage, updatedAt: now, updatedBy: st.auth?.name || "—",
      sort: form.sort ?? (st.supps.length + 1),
      verifiedBy: verifying ? (st.auth?.name || "—") : form.verifiedBy,
      verifiedAt: verifying ? now : form.verifiedAt };
    window.Store.set((s) => {
      const exists = s.supps.some((x) => x.id === rec.id);
      return { ...s, supps: exists ? s.supps.map((x) => x.id === rec.id ? rec : x) : [...s.supps, rec] };
    });
    window.adminDb.saveSupp(rec);
    setForm(rec); setDirty(false);
    return true;
  }
  function saveDraft() { if (persist("draft")) window.toast("Als Entwurf gespeichert", "success"); }
  function saveReview() { if (persist("review")) { window.toast("Zur Prüfung gespeichert — in der Warteschlange", "success"); setTimeout(() => window.navigate("supplements"), 700); } }
  function publish() { if (persist("verified")) { window.toast(`Verifiziert & veröffentlicht von ${st.auth?.name || "—"}`, "success"); setTimeout(() => window.navigate("supplements"), 800); } }

  // assistant schema + apply
  const schema = [
    { key: "name", label: "Name", type: "string", example: "Magnesium" },
    { key: "func", label: "Funktion", type: "string" },
    { key: "note", label: "Einordnung/Hinweis", type: "string" },
    { key: "goals", label: "Ziele", type: "array<string>", options: window.GOALS },
    { key: "level", label: "Evidenzstufe", type: "enum", options: window.LEVELS.map((l) => l.value) },
    { key: "score", label: "Evidenz-Score (0–100)", type: "number" },
    { key: "category", label: "Kategorie", type: "enum", options: window.CATEGORIES.map((c) => c.value) },
    { key: "dose", label: "Dosis-Text", type: "string", example: "300–400 mg täglich" },
    { key: "dose_value", label: "Standarddosis", type: "number" },
    { key: "dose_unit", label: "Einheit", type: "enum", options: ["mg", "µg", "g", "IE"] },
    { key: "time", label: "Einnahmezeit", type: "enum", options: window.TIMES.map((t) => t.value) },
    { key: "min_diet", label: "Min. Ernährungsform", type: "enum", options: window.DIETS.map((d) => d.value) },
    { key: "allergens", label: "Allergene", type: "array<string>" },
    { key: "pregnancy", label: "Schwangerschaft", type: "enum", options: window.PREGNANCY.map((p) => p.value) },
    { key: "med_interaction", label: "Medikamenten-Wechselwirkung", type: "boolean" },
  ];
  function applyField(field, value) {
    if (field === "score") { const v = Math.max(0, Math.min(100, Number(value) || 0)); set({ score: v, level: window.levelFromScore(v) }); }
    else if (field === "goals" || field === "allergens") set({ [field]: Array.isArray(value) ? value : [value] });
    else set({ [field]: value });
  }

  const headerTitle = isNew ? "Neues Supplement" : form.name || "Supplement";

  return (
    <EditorShell
      onBack={() => { if (!dirty || confirm("Ungespeicherte Änderungen verwerfen?")) window.navigate("supplements"); }}
      eyebrow={isNew ? "Katalog · Anlegen" : "Katalog · Bearbeiten"}
      title={headerTitle}
      kind="supplement" recordName={form.name || "dieses Supplement"}
      user={st.auth}
      stage={form.stage}
      dirty={dirty}
      verifiedBy={form.verifiedBy} verifiedAt={form.verifiedAt || form.updatedAt}
      meta={!isNew && form.updatedAt ? `Zuletzt geändert ${form.updatedAt} · ${form.updatedBy}` : "Noch nicht gespeichert"}
      onSaveDraft={saveDraft}
      onSaveReview={saveReview}
      onPublish={publish}
      showAssist={showAssist} setShowAssist={setShowAssist} narrow={narrow}
      assistant={<window.AssistantPanel domain="supplement" schema={schema} getValues={() => formRef.current}
        onApply={applyField}
        intro="Hi! Ich helfe dir, diesen Supplement-Eintrag sauber zu füllen — Studienlage, Evidenz-Einordnung, Dosierung und Sicherheitshinweise. Stell mir eine Frage oder nutze einen Vorschlag unten."
        quickPrompts={["Was sagt die Studienlage zu " + (form.name || "diesem Supplement") + "?", "Welche Ziele passen und wie ist die Evidenz?", "Schlag eine sichere Standarddosis vor", "Worauf bei Sicherheit & Wechselwirkungen achten?"]} />}
    >
      <SupplementForm form={form} set={set} toggleArr={toggleArr} errors={errors} isNew={isNew} />
    </EditorShell>
  );
}

function SupplementForm({ form, set, toggleArr, errors, isNew }) {
  const { Ic, Input, Select, Switch, FormSection, Field, FullRow, Textarea, ChipPicker } = window;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Identity */}
      <FormSection icon={Ic.pill} title="Grunddaten" desc="Name, Kennung und Kategorie des Eintrags.">
        <Input label="Name" value={form.name} placeholder="z. B. Magnesium" error={errors.name} onChange={(e) => set({ name: e.target.value })} />
        <Input label="ID / Slug" value={form.id} placeholder="magnesium" error={errors.id} disabled={!isNew} hint={isNew ? "Eindeutig, klein, ohne Leerzeichen" : "Nach Anlegen nicht änderbar"} onChange={(e) => set({ id: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") })} />
        <Select label="Kategorie" value={form.category} onChange={(e) => set({ category: e.target.value })} options={window.CATEGORIES} />
        <Field label="Ziele" hint="Welche Gesundheitsziele adressiert das Supplement?" full>
          {errors.goals && <span style={{ color: "var(--evida-risk)", fontSize: 12.5, fontFamily: "var(--font-primary)" }}>{errors.goals}</span>}
          <ChipPicker options={window.GOALS} selected={form.goals} onToggle={(v) => toggleArr("goals", v)} />
        </Field>
        <Field label="Funktion" hint="Sachliche Beschreibung der physiologischen Funktion (erscheint in der App)." full>
          <Textarea value={form.func} onChange={(e) => set({ func: e.target.value })} placeholder="Trägt zur normalen Muskel- und Nervenfunktion bei …" rows={3} />
          {errors.func && <span style={{ color: "var(--evida-risk)", fontSize: 12.5, fontFamily: "var(--font-primary)" }}>{errors.func}</span>}
        </Field>
        <Field label="Einordnung / Hinweis" hint="Kuratierte Einordnung der Studienlage." full>
          <Textarea value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Konsistente Studienlage für …" rows={2} />
        </Field>
      </FormSection>

      {/* Evidence */}
      <FormSection icon={Ic.chart} title="Evidenz" desc="Score, Stufe und die Faktoren dahinter. Die Stufe folgt automatisch dem Score." columns={2}>
        <Field label={`Evidenz-Score — ${form.score}`} hint="0–100. ≥66 gut belegt · 40–65 begrenzt · <40 nicht empfohlen.">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <input type="range" min="0" max="100" value={form.score} onChange={(e) => set({ score: Number(e.target.value) })} style={{ flex: 1, accentColor: "var(--evida-deep-teal)" }} />
            <window.ScoreRing value={form.score} size={52} stroke={5} animate={false} />
          </div>
        </Field>
        <Field label="Abgeleitete Stufe">
          <div style={{ display: "flex", alignItems: "center", height: 46 }}><window.Badge tone={form.level}>{window.verdictFromLevel(form.level)}</window.Badge></div>
        </Field>
        <Input label="Anzahl Studien" type="number" value={form.studies} onChange={(e) => set({ studies: Number(e.target.value) })} />
        <Input label="p-Wert (Signifikanz)" value={form.p} placeholder="0.028" onChange={(e) => set({ p: e.target.value })} />
        <FullRow>
          <Field label="Score-Faktoren" hint="Teilbewertungen, die in den Gesamt-Score einfließen.">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              {form.factors.map((fac, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--surface-page)", borderRadius: "var(--radius-md)", padding: "8px 12px" }}>
                  <span style={{ flex: 1, fontFamily: "var(--font-primary)", fontSize: 13, color: "var(--text-body)" }}>{fac[0]}</span>
                  <input type="range" min="0" max="100" value={fac[1]} onChange={(e) => { const v = Number(e.target.value); set({ factors: form.factors.map((x, j) => j === i ? [x[0], v] : x) }); }} style={{ width: 90, accentColor: "var(--evida-sage)" }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-heading)", width: 26, textAlign: "right" }}>{fac[1]}</span>
                </div>
              ))}
            </div>
          </Field>
        </FullRow>
      </FormSection>

      {/* Dosage */}
      <FormSection icon={Ic.beaker} title="Dosierung & Einnahme" desc="Standarddosis, Einheit und Einnahmezeitpunkt — Basis für die personalisierte Dosis im Plan.">
        <Field label="Dosis-Text" hint="Menschlich lesbar, erscheint in der App."><Input value={form.dose} placeholder="300–400 mg täglich" onChange={(e) => set({ dose: e.target.value })} /></Field>
        <Select label="Einnahmezeit" value={form.time} onChange={(e) => set({ time: e.target.value })} options={window.TIMES} />
        <Select label="Dosis-Basis" value={form.dose_basis} onChange={(e) => set({ dose_basis: e.target.value })} options={window.DOSE_BASES} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: 10 }}>
          <Input label={form.dose_basis === "per_kg" ? "Dosis pro kg" : "Standarddosis"} type="number" value={form.dose_basis === "per_kg" ? (form.dose_per_kg ?? "") : (form.dose_value ?? "")} onChange={(e) => set(form.dose_basis === "per_kg" ? { dose_per_kg: Number(e.target.value) } : { dose_value: Number(e.target.value) })} />
          <Select label="Einheit" value={form.dose_unit} onChange={(e) => set({ dose_unit: e.target.value })} options={[{ value: "mg", label: "mg" }, { value: "µg", label: "µg" }, { value: "g", label: "g" }, { value: "IE", label: "IE" }]} />
        </div>
        <Input label="Minimaldosis" type="number" value={form.dose_min ?? ""} onChange={(e) => set({ dose_min: e.target.value === "" ? null : Number(e.target.value) })} />
        <Input label="Maximaldosis (Obergrenze)" type="number" value={form.dose_max ?? ""} onChange={(e) => set({ dose_max: e.target.value === "" ? null : Number(e.target.value) })} />
      </FormSection>

      {/* Safety & suitability */}
      <FormSection icon={Ic.shield} title="Eignung & Sicherheit" desc="Verträglichkeit, Allergene und Hinweise — fließt in Plan-Filter und Warnungen ein.">
        <Select label="Min. Ernährungsform" value={form.min_diet} onChange={(e) => set({ min_diet: e.target.value })} options={window.DIETS} hint="Niedrigste kompatible Ernährungsform." />
        <Select label="In der Schwangerschaft" value={form.pregnancy} onChange={(e) => set({ pregnancy: e.target.value })} options={window.PREGNANCY} />
        <Field label="Allergene" hint="Bekannte allergene Quellen." full>
          <ChipPicker options={["Fisch", "Soja", "Gluten", "Schalentiere", "Milch", "Nüsse"]} selected={form.allergens} onToggle={(v) => toggleArr("allergens", v)} allowCustom onAddCustom={(v) => toggleArr("allergens", v)} />
        </Field>
        <Input label="Mindestalter" type="number" value={form.min_age} hint="0 = keine Altersgrenze." onChange={(e) => set({ min_age: Number(e.target.value) })} />
        <Field label="Wechselwirkung mit Medikamenten">
          <div style={{ display: "flex", alignItems: "center", height: 46 }}>
            <window.Switch checked={form.med_interaction} onChange={(v) => set({ med_interaction: v })} label={form.med_interaction ? "Hinweis aktiv" : "Keine bekannt"} />
          </div>
        </Field>
      </FormSection>
    </div>
  );
}

Object.assign(window, { SupplementsList, SupplementEditor, useNarrow, RowBtn });
