/* Evida Admin — Plan engine: general config + rules list + rule split editor. */

/* ================= CONFIG ================= */
function PlanConfig() {
  const { Ic, Button, Switch, Select, Input, PageHeader, FormSection, Field, FullRow } = window;
  const st = window.useStore();
  const [cfg, setCfg] = React.useState(() => ({ ...st.config }));
  const [dirty, setDirty] = React.useState(false);
  const [verifyOpen, setVerifyOpen] = React.useState(false);
  function set(patch) { setCfg((c) => ({ ...c, ...patch })); setDirty(true); }

  function persist(stage) {
    const now = window.today();
    const verifying = stage === "verified";
    const rec = { ...cfg, stage, updatedAt: now, updatedBy: st.auth?.name || "—",
      verifiedBy: verifying ? (st.auth?.name || "—") : cfg.verifiedBy,
      verifiedAt: verifying ? now : cfg.verifiedAt };
    window.Store.set((s) => ({ ...s, config: rec })); window.adminDb.saveConfig(rec); setCfg(rec); setDirty(false);
  }
  function saveDraft() { persist("draft"); window.toast("Konfiguration als Entwurf gespeichert", "success"); }
  function saveReview() { persist("review"); window.toast("Konfiguration zur Prüfung gespeichert", "success"); }
  function publish() { persist("verified"); setVerifyOpen(false); window.toast(`Konfiguration verifiziert & veröffentlicht von ${st.auth?.name || "—"}`, "success"); }

  const rules = st.rules;
  const { isMobile } = window.useViewport();
  return (
    <div style={{ overflowY: "auto", height: "100%", padding: isMobile ? "20px 16px" : "32px 40px" }}>
      <div className="ev-fade-up" style={{ maxWidth: 1080, margin: "0 auto" }}>
        <PageHeader eyebrow="Plan-Engine" title="Plan-Engine" onBack={() => window.navigate("dashboard")}
          sub="Die globale, deterministische Logik hinter jedem persönlichen Plan. Die einzelnen Wenn-dann-Regeln verwaltest du unter Plan-Regeln."
          actions={<>
            <window.SaveMenu onSaveDraft={saveDraft} onSaveReview={saveReview} stage={cfg.stage} />
            <Button variant="primary" iconLeft={<Ic.shieldCheck size={16} />} onClick={() => setVerifyOpen(true)}>{cfg.stage === "verified" ? "Erneut verifizieren" : "Verifizieren & veröffentlichen"}</Button>
          </>} />

        <window.VerifyDialog open={verifyOpen} onClose={() => setVerifyOpen(false)} onConfirm={publish}
          user={st.auth} kind="config" name="die globale Plan-Konfiguration" reverify={cfg.stage === "verified"} />

        {/* config status strip */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-soft)", marginBottom: 20 }}>
          <window.StageBadge stage={cfg.stage} />
          <span style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, color: "var(--text-muted)" }}>Globale Konfiguration · zuletzt {cfg.updatedAt} · {cfg.updatedBy}{cfg.stage === "verified" && cfg.verifiedBy ? ` · verifiziert von ${cfg.verifiedBy}` : ""}</span>
          {dirty && <span style={{ marginLeft: "auto", fontFamily: "var(--font-primary)", fontSize: 12.5, color: "#9A7420", display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--evida-neutral)" }} /> Ungespeicherte Änderungen</span>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <FormSection icon={Ic.target} title="Auswahl & Filter" desc="Welche Supplemente überhaupt in einen Plan gelangen dürfen.">
            <Field label="Evidenzstufen ausschließen" hint="Diese Stufen erscheinen nie im Plan." full>
              <div style={{ display: "flex", gap: 8 }}>
                {window.LEVELS.map((l) => {
                  const on = cfg.excluded_levels.includes(l.value);
                  return <window.Tag key={l.value} selected={on} onClick={() => set({ excluded_levels: on ? cfg.excluded_levels.filter((x) => x !== l.value) : [...cfg.excluded_levels, l.value] })}>{l.label}</window.Tag>;
                })}
              </div>
            </Field>
            <ToggleField label="Zielrelevanz erzwingen" desc="Nur Supplemente mit Bezug zu den Zielen der Person." checked={cfg.enforce_goal_relevance} onChange={(v) => set({ enforce_goal_relevance: v })} />
            <ToggleField label="Ernährungsform respektieren" desc="Inkompatible Einträge (z. B. Fisch bei vegan) ausschließen." checked={cfg.enforce_diet} onChange={(v) => set({ enforce_diet: v })} />
            <ToggleField label="Allergene ausschließen" desc="Einträge mit deklarierten Allergenen entfernen." checked={cfg.enforce_allergens} onChange={(v) => set({ enforce_allergens: v })} />
          </FormSection>

          <FormSection icon={Ic.sort} title="Ranking & Limits" desc="Wie Kandidaten priorisiert und begrenzt werden.">
            <Select label="Priorisieren nach" value={cfg.prioritize_by} onChange={(e) => set({ prioritize_by: e.target.value })} options={[{ value: "score", label: "Evidenz-Score" }, { value: "goal_match", label: "Ziel-Übereinstimmung" }, { value: "hybrid", label: "Hybrid (Score × Ziel)" }]} />
            <Select label="Deduplizieren nach" value={cfg.dedup_by} onChange={(e) => set({ dedup_by: e.target.value })} options={[{ value: "category", label: "Kategorie" }, { value: "none", label: "Keine Deduplizierung" }]} hint="Verhindert mehrere ähnliche Einträge." />
            <Input label="Max. pro Ziel" type="number" value={cfg.per_goal_limit} onChange={(e) => set({ per_goal_limit: Number(e.target.value) })} hint="Höchstzahl Supplemente je Ziel." />
            <Input label="Plan-Obergrenze gesamt" type="number" value={cfg.max_supplements ?? ""} placeholder="kein Limit" onChange={(e) => set({ max_supplements: e.target.value === "" ? null : Number(e.target.value) })} hint="Leer = keine Obergrenze." />
            <Input label="Multi-Ziel-Bonus" type="number" value={cfg.multi_goal_bonus} onChange={(e) => set({ multi_goal_bonus: Number(e.target.value) })} hint="Punkte-Bonus, wenn ein Eintrag mehrere Ziele bedient." />
          </FormSection>

          <FormSection icon={Ic.beaker} title="Personalisierte Dosierung" desc="Wie die Dosis an das Profil angepasst wird.">
            <ToggleField label="Dosis personalisieren" desc="Pro-kg-Dosen anhand des Körpergewichts berechnen." checked={cfg.dosing_personalized} onChange={(v) => set({ dosing_personalized: v })} />
            <Input label="Aktivitäts-Multiplikator (hoch)" type="number" step="0.05" value={cfg.activity_high_multiplier} onChange={(e) => set({ activity_high_multiplier: Number(e.target.value) })} hint="Faktor auf Pro-kg-Dosis bei hoher Aktivität." />
          </FormSection>

          {/* link to rules */}
          <button onClick={() => window.navigate("rules")} style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", textAlign: "left", background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", padding: "18px 20px", cursor: "pointer", transition: "box-shadow var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out)" }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "var(--shadow-card)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "var(--shadow-soft)"; e.currentTarget.style.transform = "none"; }}>
            <span style={{ width: 40, height: 40, flex: "none", borderRadius: "var(--radius-md)", background: "var(--surface-info)", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Ic.sliders size={20} /></span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--text-heading)" }}>Plan-Regeln</span>
              <span style={{ display: "block", fontFamily: "var(--font-secondary)", fontSize: 13.5, color: "var(--text-muted)", marginTop: 2 }}>{rules.length} Regeln · {rules.filter((r) => r.active).length} aktiv — Wenn-dann-Logik je Profil verwalten.</span>
            </span>
            <span style={{ color: "var(--text-muted)", display: "inline-flex" }}><Ic.chevR size={20} /></span>
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleField({ label, desc, checked, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, background: "var(--surface-page)", borderRadius: "var(--radius-md)", padding: "13px 16px" }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14, color: "var(--text-heading)" }}>{label}</div>
        <div style={{ fontFamily: "var(--font-secondary)", fontSize: 12.5, color: "var(--text-muted)", marginTop: 2, lineHeight: 1.4 }}>{desc}</div>
      </div>
      <div style={{ flex: "none", marginTop: 2 }}><window.Switch checked={checked} onChange={onChange} /></div>
    </div>
  );
}

/* ================= PLAN RULES (own tab) ================= */
function PlanRules() {
  const { Ic, Button, PageHeader, SearchField, Select } = window;
  const st = window.useStore();
  const [q, setQ] = React.useState("");
  const [kind, setKind] = React.useState("all");

  let rules = st.rules.filter((r) => {
    if (kind !== "all" && r.kind !== kind) return false;
    if (!q.trim()) return true;
    const field = Object.keys(r.cond || {})[0] || "";
    const hay = (r.reason + " " + field + " " + (r.target || []).join(" ")).toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  const { isMobile } = window.useViewport();
  return (
    <div style={{ overflowY: "auto", height: "100%", padding: isMobile ? "20px 16px" : "32px 40px" }}>
      <div className="ev-fade-up" style={{ maxWidth: 1180, margin: "0 auto" }}>
        <PageHeader eyebrow="Plan-Engine" title="Plan-Regeln"
          sub="Wenn-dann-Logik: Profil-Bedingung → Wirkung auf den Plan. Höhere Priorität greift zuerst."
          actions={<>
            <Button variant="secondary" iconLeft={<Ic.sliders size={16} />} onClick={() => window.navigate("plan")}>{isMobile ? "Engine" : "Plan-Engine"}</Button>
            <Button variant="primary" iconLeft={<Ic.plus size={16} />} onClick={() => window.navigate("rule-edit", { id: null })}>{isMobile ? "Neu" : "Neue Regel"}</Button>
          </>} />

        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 18, flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: isMobile ? "100%" : 240 }}>
            <SearchField value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Suche nach Bedingung, Ziel oder Begründung" />
          </div>
          <div style={{ display: "flex", overflowX: "auto", flex: isMobile ? 1 : "none", minWidth: 0 }}>
            <div style={{ display: "inline-flex", background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", padding: 3, boxShadow: "var(--shadow-soft)" }}>
              {[["all", "Alle"], ["include", "Include"], ["boost", "Boost"], ["flag", "Flag"], ["dose", "Dose"]].map(([v, l]) => (
                <button key={v} onClick={() => setKind(v)} style={{ border: "none", borderRadius: "var(--radius-sm)", padding: "7px 13px", cursor: "pointer", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", background: kind === v ? "var(--evida-deep-teal)" : "transparent", color: kind === v ? "#fff" : "var(--text-muted)", transition: "background var(--duration-base) var(--ease-out)" }}>{l}</button>
              ))}
            </div>
          </div>
        </div>

        <RulesTable rules={rules} mobile={isMobile} />
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-muted)", marginTop: 12, textAlign: "right" }}>{rules.length} von {st.rules.length} Regeln</div>
      </div>
    </div>
  );
}

const RULE_KIND_META = {
  include: { label: "Include", color: "var(--evida-deep-teal)", bg: "var(--surface-info)", Ic: () => window.Ic.plus({ size: 15 }) },
  boost: { label: "Boost", color: "var(--evida-data-blue)", bg: "var(--evida-data-blue-soft)", Ic: () => window.Ic.zap({ size: 15 }) },
  flag: { label: "Flag", color: "#9A7420", bg: "var(--evida-neutral-soft)", Ic: () => window.Ic.flag({ size: 15 }) },
  dose: { label: "Dose", color: "var(--evida-positive)", bg: "var(--evida-positive-soft)", Ic: () => window.Ic.beaker({ size: 15 }) },
};

function RulesTable({ rules, mobile }) {
  const { Ic } = window;
  const [del, setDel] = React.useState(null);
  const sorted = [...rules].sort((a, b) => b.priority - a.priority);
  function remove(id) { window.Store.set((s) => ({ ...s, rules: s.rules.filter((x) => x.id !== id) })); window.adminDb.removeRule(id); window.toast("Regel gelöscht", "info"); setDel(null); }
  function toggle(id, active) {
    const rule = rules.find((x) => x.id === id);
    if (active && rule && rule.stage !== "verified") {
      window.toast("Nur verifizierte Regeln können aktiviert werden", "warn");
      return;
    }
    const updated = { ...rule, active };
    window.Store.set((s) => ({ ...s, rules: s.rules.map((x) => x.id === id ? updated : x) }));
    window.adminDb.saveRule(updated);
  }

  return (
    <>
      <div style={{ background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", overflow: "hidden" }}>
        {!mobile && (
          <div style={{ display: "grid", gridTemplateColumns: "54px 92px 1.5fr 1.6fr 70px 1fr 74px", gap: 14, padding: "13px 22px", borderBottom: "var(--border-subtle)", background: "var(--surface-page)" }}>
            {["Aktiv", "Art", "Wenn", "Dann", "Prio", "Status", ""].map((h, i) => <span key={i} className="eyebrow" style={{ fontSize: 10.5 }}>{h}</span>)}
          </div>
        )}
        {sorted.length === 0 ? (
          <window.EmptyState icon={Ic.sliders} title="Noch keine Regeln" body="Lege deine erste Plan-Regel an, um Empfehlungen anhand des Profils zu steuern." />
        ) : sorted.map((r) => <RuleRow key={r.id} r={r} mobile={mobile} onToggle={toggle} onEdit={() => window.navigate("rule-edit", { id: r.id })} onDel={() => setDel(r)} />)}
      </div>
      <window.ConfirmDialog open={!!del} title="Regel löschen?" body={del ? "Diese Plan-Regel wird entfernt und beeinflusst künftige Pläne nicht mehr." : ""} onCancel={() => setDel(null)} onConfirm={() => remove(del.id)} />
    </>
  );
}

function RuleRow({ r, onToggle, onEdit, onDel, mobile }) {
  const { Ic, RowBtn } = window;
  const [hover, setHover] = React.useState(false);
  const locked = r.stage !== "verified";
  const meta = RULE_KIND_META[r.kind];
  const field = Object.keys(r.cond || {})[0];
  const cf = window.COND_FIELDS.find((c) => c.key === field);
  const condText = field ? `${cf ? cf.label : field}: ${r.cond[field].join(" / ")}` : "Immer";
  const targets = r.target && r.target.length ? r.target.map((t) => window.Store.get().supps.find((s) => s.id === t)?.name || t).join(", ") : null;
  const effect = r.kind === "boost" ? `+${r.weight} Ranking` : r.kind === "dose" ? `×${r.dose_mod?.multiplier ?? 1} Dosis` : r.kind === "flag" ? "Plan-Hinweis" : "erzwingen";
  const KindChip = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 9px", borderRadius: "var(--radius-pill)", background: meta.bg, color: meta.color, fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12 }}>
      <span style={{ display: "inline-flex" }}>{meta.Ic()}</span>{meta.label}
    </span>
  );

  if (mobile) {
    return (
      <div onClick={onEdit} style={{ display: "flex", flexDirection: "column", gap: 11, padding: "15px 16px", borderBottom: "var(--border-subtle)", cursor: "pointer", opacity: r.active ? 1 : 0.72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {KindChip}
          <window.StageBadge stage={r.stage} />
          <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-muted)" }}>Prio {r.priority}</span>
        </div>
        <div style={{ fontFamily: "var(--font-primary)", fontSize: 14, color: "var(--text-body)" }}>
          <span style={{ color: "var(--text-muted)" }}>Wenn </span>{condText}
          <span style={{ color: "var(--text-muted)" }}> → </span>{targets || "Plan-Hinweis"}
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: meta.color }}> ({effect})</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div onClick={(e) => e.stopPropagation()} title={locked ? "Erst nach Verifizierung aktivierbar" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 8, opacity: locked ? 0.5 : 1 }}>
            <div style={{ pointerEvents: locked ? "none" : "auto" }}><window.Switch checked={r.active} onChange={(v) => onToggle(r.id, v)} label={r.active ? "Aktiv" : "Inaktiv"} /></div>
          </div>
          <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4 }}>
            <RowBtn label="Bearbeiten" onClick={onEdit}><Ic.edit size={17} /></RowBtn>
            <RowBtn label="Löschen" danger onClick={onDel}><Ic.trash size={17} /></RowBtn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div onClick={onEdit} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "grid", gridTemplateColumns: "54px 92px 1.5fr 1.6fr 70px 1fr 74px", gap: 14, alignItems: "center", padding: "14px 22px", borderBottom: "var(--border-subtle)", cursor: "pointer", background: hover ? "var(--surface-info)" : "transparent", opacity: r.active ? 1 : 0.6, transition: "background var(--duration-base) var(--ease-out), opacity var(--duration-base) var(--ease-out)" }}>
      <div onClick={(e) => e.stopPropagation()} title={locked ? "Erst nach Verifizierung aktivierbar" : undefined} style={{ display: "inline-flex", opacity: locked ? 0.4 : 1, cursor: locked ? "not-allowed" : "default" }}>
        <div style={{ pointerEvents: locked ? "none" : "auto" }}><window.Switch checked={r.active} onChange={(v) => onToggle(r.id, v)} /></div>
      </div>
      {KindChip}
      <span style={{ fontFamily: "var(--font-primary)", fontSize: 13.5, color: "var(--text-body)" }}>{condText}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: "var(--font-primary)", fontSize: 13.5, color: "var(--text-heading)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{targets || "—"}</div>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, color: meta.color }}>{effect}</div>
      </div>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: "var(--text-heading)" }}>{r.priority}</span>
      <div><window.StageBadge stage={r.stage} /></div>
      <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", gap: 4, justifyContent: "flex-end", opacity: hover ? 1 : 0.35, transition: "opacity var(--duration-base) var(--ease-out)" }}>
        <RowBtn label="Bearbeiten" onClick={onEdit}><Ic.edit size={16} /></RowBtn>
        <RowBtn label="Löschen" danger onClick={onDel}><Ic.trash size={16} /></RowBtn>
      </div>
    </div>
  );
}

/* ================= RULE EDITOR (split: form ‖ assistant) ================= */
const EMPTY_RULE = { id: "", active: true, priority: 50, kind: "include", cond: {}, target: [], weight: 6, reason: "", dose_mod: null, stage: "draft", updatedAt: "" };

function RuleEditor({ id }) {
  const { Ic } = window;
  const st = window.useStore();
  const existing = id ? st.rules.find((r) => r.id === id) : null;
  const isNew = !existing;
  const [form, setForm] = React.useState(() => existing ? JSON.parse(JSON.stringify(existing)) : { ...EMPTY_RULE });
  const [dirty, setDirty] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [showAssist, setShowAssist] = React.useState(false);
  const narrow = window.useNarrow(1024);
  const ref = React.useRef(form); ref.current = form;

  function set(patch) { setForm((f) => ({ ...f, ...patch })); setDirty(true); }

  function validate() {
    const e = {};
    if (!form.reason.trim()) e.reason = "Begründung erforderlich";
    if (form.kind !== "flag" && (!form.target || form.target.length === 0)) e.target = "Mindestens ein Ziel-Supplement";
    if (Object.keys(form.cond).length === 0) e.cond = "Mindestens eine Bedingung";
    setErrors(e); return Object.keys(e).length === 0;
  }
  function persist(stage) {
    if (!validate()) { window.toast("Bitte Pflichtfelder ausfüllen", "error"); return false; }
    const now = window.today();
    const verifying = stage === "verified";
    const rec = { ...form, id: form.id || window.uid("r"), stage, updatedAt: now, updatedBy: st.auth?.name || "—",
      active: verifying ? form.active : false,
      verifiedBy: verifying ? (st.auth?.name || "—") : form.verifiedBy,
      verifiedAt: verifying ? now : form.verifiedAt };
    window.Store.set((s) => { const ex = s.rules.some((x) => x.id === rec.id); return { ...s, rules: ex ? s.rules.map((x) => x.id === rec.id ? rec : x) : [...s.rules, rec] }; });
    window.adminDb.saveRule(rec);
    setForm(rec); setDirty(false); return true;
  }
  function saveDraft() { if (persist("draft")) window.toast("Als Entwurf gespeichert", "success"); }
  function saveReview() { if (persist("review")) { window.toast("Zur Prüfung gespeichert — in der Warteschlange", "success"); setTimeout(() => window.navigate("rules"), 700); } }
  function publish() { if (persist("verified")) { window.toast(`Verifiziert & veröffentlicht von ${st.auth?.name || "—"}`, "success"); setTimeout(() => window.navigate("rules"), 800); } }

  const schema = [
    { key: "kind", label: "Art der Regel", type: "enum", options: window.RULE_KINDS.map((k) => k.value) },
    { key: "reason", label: "Begründung", type: "string" },
    { key: "target", label: "Ziel-Supplemente (IDs)", type: "array<string>", options: st.supps.map((s) => s.id) },
    { key: "weight", label: "Boost-Gewicht", type: "number" },
    { key: "priority", label: "Priorität (0–100)", type: "number" },
  ];
  function applyField(field, value) {
    if (field === "target") set({ target: (Array.isArray(value) ? value : [value]).filter((v) => st.supps.some((s) => s.id === v)) });
    else if (field === "weight" || field === "priority") set({ [field]: Number(value) || 0 });
    else set({ [field]: value });
  }

  return (
    <EditorShell
      onBack={() => { if (!dirty || confirm("Ungespeicherte Änderungen verwerfen?")) window.navigate("rules"); }}
      eyebrow={isNew ? "Plan-Regel · Anlegen" : "Plan-Regel · Bearbeiten"}
      title={isNew ? "Neue Plan-Regel" : "Regel bearbeiten"}
      kind="rule" recordName={isNew ? "diese Regel" : "diese Plan-Regel"}
      user={st.auth}
      stage={form.stage} dirty={dirty}
      verifiedBy={form.verifiedBy} verifiedAt={form.verifiedAt || form.updatedAt}
      meta={!isNew && form.updatedAt ? `Zuletzt geändert ${form.updatedAt}` : "Noch nicht gespeichert"}
      onSaveDraft={saveDraft} onSaveReview={saveReview} onPublish={publish}
      showAssist={showAssist} setShowAssist={setShowAssist} narrow={narrow}
      assistant={<window.AssistantPanel domain="rule" schema={schema} getValues={() => ref.current} onApply={applyField}
        intro="Hi! Ich helfe dir, diese Plan-Regel zu formulieren — Bedingung, Wirkung und eine klare Begründung. Beschreib mir, was passieren soll."
        quickPrompts={["Wie formuliere ich eine Regel für vegane Ernährung?", "Was ist der Unterschied zwischen Include und Boost?", "Wann sollte ich ein Flag statt Boost nutzen?", "Welches Gewicht ist sinnvoll für einen Boost?"]} />}
    >
      <RuleForm form={form} set={set} errors={errors} supps={st.supps} />
    </EditorShell>
  );
}

function RuleForm({ form, set, errors, supps }) {
  const { Ic, Select, Input, FormSection, Field, FullRow, Textarea, Switch } = window;
  const field = Object.keys(form.cond)[0] || "";
  const cf = window.COND_FIELDS.find((c) => c.key === field);
  function setCondField(key) { set({ cond: key ? { [key]: [] } : {} }); }
  function toggleCondVal(v) { const cur = form.cond[field] || []; set({ cond: { [field]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] } }); }
  function toggleTarget(sid) { set({ target: form.target.includes(sid) ? form.target.filter((x) => x !== sid) : [...form.target, sid] }); }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <FormSection icon={Ic.sliders} title="Regeltyp & Priorität" desc="Was die Regel bewirkt und wie früh sie greift.">
        <Field label="Art der Regel" full>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            {window.RULE_KINDS.map((k) => {
              const on = form.kind === k.value; const m = RULE_KIND_META[k.value];
              const [title, sub] = k.label.split(" — ");
              return (
                <button key={k.value} onClick={() => set({ kind: k.value })} style={{ textAlign: "left", display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 14px", borderRadius: "var(--radius-md)", border: on ? `1.5px solid ${m.color}` : "var(--border-subtle)", background: on ? m.bg : "var(--surface-card)", cursor: "pointer", transition: "all var(--duration-base) var(--ease-out)" }}>
                  <span style={{ width: 30, height: 30, flex: "none", borderRadius: "var(--radius-sm)", background: on ? "#fff" : "var(--surface-info)", color: m.color, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{m.Ic()}</span>
                  <span>
                    <span style={{ display: "block", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14, color: "var(--text-heading)" }}>{title}</span>
                    <span style={{ display: "block", fontFamily: "var(--font-secondary)", fontSize: 12, color: "var(--text-muted)", marginTop: 1 }}>{sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Field>
        <Field label={`Priorität — ${form.priority}`} hint="Höhere Priorität greift zuerst (0–100).">
          <input type="range" min="0" max="100" value={form.priority} onChange={(e) => set({ priority: Number(e.target.value) })} style={{ width: "100%", accentColor: "var(--evida-deep-teal)" }} />
        </Field>
        <Field label="Status" hint={form.stage !== "verified" ? "Regeln werden erst nach der Verifizierung im Plan aktiv." : undefined}>
          <div style={{ display: "flex", alignItems: "center", height: 46 }}>
            {form.stage === "verified"
              ? <Switch checked={form.active} onChange={(v) => set({ active: v })} label={form.active ? "Aktiv im Plan" : "Inaktiv (Pausiert)"} />
              : <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--font-primary)", fontSize: 13.5, color: "var(--text-muted)" }}><Ic.clock size={16} /> Inaktiv — erst nach Verifizierung aktivierbar</span>}
          </div>
        </Field>
      </FormSection>

      <FormSection icon={Ic.filter} title="Bedingung — Wenn" desc="Welches Profilmerkmal muss zutreffen, damit die Regel greift?" columns={1}>
        <Select label="Profilfeld" value={field} onChange={(e) => setCondField(e.target.value)}
          options={[{ value: "", label: "Bedingung wählen …" }, ...window.COND_FIELDS.map((c) => ({ value: c.key, label: c.label }))]} />
        {errors.cond && <span style={{ color: "var(--evida-risk)", fontSize: 12.5, fontFamily: "var(--font-primary)" }}>{errors.cond}</span>}
        {cf && (
          <Field label={`${cf.label} ist eine von …`} hint="Die Regel greift, wenn einer der gewählten Werte zutrifft.">
            <window.ChipPicker options={cf.options} selected={form.cond[field] || []} onToggle={toggleCondVal} />
          </Field>
        )}
      </FormSection>

      {form.kind !== "flag" && (
        <FormSection icon={Ic.target} title="Wirkung — Dann" desc={form.kind === "boost" ? "Welche Supplemente werden im Ranking angehoben?" : form.kind === "dose" ? "Welche Supplemente bekommen einen Dosis-Modifikator?" : "Welche Supplemente werden als Kandidat erzwungen?"} columns={1}>
          <Field label="Ziel-Supplemente">
            {errors.target && <span style={{ color: "var(--evida-risk)", fontSize: 12.5, fontFamily: "var(--font-primary)", display: "block", marginBottom: 6 }}>{errors.target}</span>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {supps.map((s) => <window.Tag key={s.id} selected={form.target.includes(s.id)} onClick={() => toggleTarget(s.id)}>{s.name}</window.Tag>)}
            </div>
          </Field>
          {form.kind === "boost" && (
            <Field label={`Ranking-Gewicht — ${form.weight > 0 ? "+" : ""}${form.weight}`} hint="Positiv hebt an, negativ priorisiert ab.">
              <input type="range" min="-15" max="15" value={form.weight} onChange={(e) => set({ weight: Number(e.target.value) })} style={{ width: "100%", accentColor: "var(--evida-data-blue)" }} />
            </Field>
          )}
          {form.kind === "dose" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Input label="Dosis-Multiplikator" type="number" step="0.05" value={form.dose_mod?.multiplier ?? 1} onChange={(e) => set({ dose_mod: { ...(form.dose_mod || { applies_to: "per_kg" }), multiplier: Number(e.target.value) } })} hint="z. B. 1.2 = +20 %." />
              <Select label="Gilt für" value={form.dose_mod?.applies_to || "per_kg"} onChange={(e) => set({ dose_mod: { ...(form.dose_mod || { multiplier: 1 }), applies_to: e.target.value } })} options={[{ value: "per_kg", label: "Pro-kg-Dosis" }, { value: "fixed", label: "Standarddosis" }]} />
            </div>
          )}
        </FormSection>
      )}

      <FormSection icon={Ic.info} title="Begründung" desc="Erklärbar für Nutzer:innen und Prüfer:innen — warum greift diese Regel?" columns={1}>
        <Field>
          <Textarea value={form.reason} onChange={(e) => set({ reason: e.target.value })} placeholder="Bei veganer Ernährung ist Vitamin B12 nahezu immer supplementierungsbedürftig." rows={3} />
          {errors.reason && <span style={{ color: "var(--evida-risk)", fontSize: 12.5, fontFamily: "var(--font-primary)" }}>{errors.reason}</span>}
        </Field>
      </FormSection>
    </div>
  );
}

Object.assign(window, { PlanConfig, PlanRules, RuleEditor, RULE_KIND_META });
