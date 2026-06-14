/* Evida Admin — Dashboard: overview metrics, review queue, recent activity. */

function Dashboard() {
  const { Ic, Button, ScoreRing, StageBadge, PageHeader, EmptyState } = window;
  const st = window.useStore();
  const { isMobile } = window.useViewport();
  const { supps, rules, config, auth } = st;

  const byStage = (arr) => ({
    draft: arr.filter((x) => x.stage === "draft").length,
    review: arr.filter((x) => x.stage === "review").length,
    verified: arr.filter((x) => x.stage === "verified").length,
  });
  const sStage = byStage(supps), rStage = byStage(rules);
  const queue = [
    ...supps.filter((s) => s.stage === "review").map((s) => ({ kind: "supplement", id: s.id, name: s.name, sub: s.goals.slice(0, 2).join(" · "), score: s.score, level: s.level, updatedAt: s.updatedAt, by: s.updatedBy })),
    ...rules.filter((r) => r.stage === "review").map((r) => ({ kind: "rule", id: r.id, name: ruleTitle(r), sub: window.RULE_KINDS.find((k) => k.value === r.kind).label.split(" — ")[0], updatedAt: r.updatedAt, by: "—" })),
  ].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  const hour = new Date().getHours();
  const greet = hour < 11 ? "Guten Morgen" : hour < 18 ? "Guten Tag" : "Guten Abend";

  const [verifyItem, setVerifyItem] = React.useState(null);
  function doVerify() {
    const item = verifyItem; if (!item) return;
    const now = window.today();
    const stamp = (x) => ({ ...x, stage: "verified", verifiedBy: auth?.name || "—", verifiedAt: now, updatedAt: now });
    if (item.kind === "supplement") {
      const rec = stamp(supps.find((x) => x.id === item.id));
      window.Store.set((s) => ({ ...s, supps: s.supps.map((x) => x.id === item.id ? rec : x) }));
      window.adminDb.saveSupp(rec);
    } else {
      const rec = stamp(rules.find((x) => x.id === item.id));
      window.Store.set((s) => ({ ...s, rules: s.rules.map((x) => x.id === item.id ? rec : x) }));
      window.adminDb.saveRule(rec);
    }
    window.toast(`Verifiziert & veröffentlicht von ${auth?.name || "—"}`, "success");
    setVerifyItem(null);
  }

  return (
    <div className="ev-fade-up">
      <PageHeader eyebrow={greet + (auth ? ", " + auth.name.split(" ")[0] : "")} title="Übersicht"
        sub="Pflege den Katalog und die Plan-Regeln. Veröffentlichte Einträge gehen ins 4-Augen-Prinzip, bevor sie verifiziert in der App erscheinen."
        actions={<>
          <Button variant="secondary" iconLeft={<Ic.sliders size={17} />} onClick={() => window.navigate("plan")}>Plan-Engine</Button>
          <Button variant="primary" iconLeft={<Ic.plus size={17} />} onClick={() => window.navigate("supplement-edit", { id: null })}>Neues Supplement</Button>
        </>} />

      {/* metric row */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, minmax(0,1fr))" : "repeat(4, minmax(0,1fr))", gap: isMobile ? 12 : 16, marginBottom: 16 }}>
        <MetricCard icon={Ic.pill} label="Supplemente" value={supps.length} foot={`${sStage.verified} verifiziert · ${sStage.draft} Entwürfe`} onClick={() => window.navigate("supplements")} />
        <MetricCard icon={Ic.flag} label="Plan-Regeln" value={rules.length} foot={`${rules.filter((r) => r.active).length} aktiv · ${rStage.verified} verifiziert`} onClick={() => window.navigate("rules")} />
        <MetricCard icon={Ic.clock} label="In Prüfung" value={sStage.review + rStage.review} tone="limited" foot="Warten auf Verifizierung" onClick={() => document.getElementById("review-queue")?.scrollIntoView?.({ behavior: "smooth" })} />
        <MetricCard icon={Ic.shieldCheck} label="Verifiziert-Quote" value={pct(sStage.verified + rStage.verified, supps.length + rules.length)} tone="strong" foot="Anteil live geprüft" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.6fr 1fr", gap: 16, alignItems: "start" }}>
        {/* Review queue */}
        <section id="review-queue" style={{ background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 22px", borderBottom: "var(--border-subtle)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 34, height: 34, borderRadius: "var(--radius-md)", background: "var(--evida-neutral-soft)", color: "#9A7420", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Ic.clock size={18} /></span>
              <h3 style={{ fontSize: 17, fontWeight: 600, color: "var(--text-heading)" }}>Prüf-Warteschlange</h3>
            </div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>{queue.length} offen</span>
          </div>
          {queue.length === 0 ? (
            <EmptyState icon={Ic.shieldCheck} title="Alles verifiziert" body="Keine Einträge warten auf Prüfung. Veröffentlichte Entwürfe erscheinen hier zur Verifizierung." />
          ) : (
            <div>
              {queue.map((q) => <QueueRow key={q.kind + q.id} q={q} onVerify={() => setVerifyItem(q)} />)}
            </div>
          )}
        </section>

        {/* Side: activity + status breakdown */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section style={{ background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", padding: "20px 22px" }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-heading)", marginBottom: 16 }}>Katalog-Status</h3>
            <StageBar label="Verifiziert" value={sStage.verified} total={supps.length} tone="var(--evida-positive)" />
            <StageBar label="In Prüfung" value={sStage.review} total={supps.length} tone="var(--evida-neutral)" />
            <StageBar label="Entwurf" value={sStage.draft} total={supps.length} tone="var(--evida-graphite)" last />
          </section>

          <section style={{ background: "linear-gradient(150deg, var(--evida-deep-teal), var(--evida-dark-green))", color: "var(--evida-off-white)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-card)", padding: "22px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10 }}>
              <Ic.sparkles size={18} style={{ color: "var(--evida-sage)" }} />
              <span style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--evida-sage)" }}>Assistent</span>
            </div>
            <p style={{ fontFamily: "var(--font-secondary)", fontSize: 15, lineHeight: 1.55, color: "rgba(246,245,242,0.9)", marginBottom: 16 }}>
              Beim Anlegen und Bearbeiten hilft dir der Evida-Assistent direkt neben dem Formular — recherchiert die Studienlage und schlägt Feldwerte vor.
            </p>
            <button onClick={() => window.navigate("supplement-edit", { id: null })} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "var(--evida-deep-teal)", border: "none", borderRadius: "var(--radius-md)", padding: "11px 16px", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
              Eintrag mit Assistent anlegen <Ic.arrowR size={16} />
            </button>
          </section>
        </div>
      </div>

      <window.VerifyDialog open={!!verifyItem} onClose={() => setVerifyItem(null)} onConfirm={doVerify}
        user={auth} kind={verifyItem?.kind} name={verifyItem ? `„${verifyItem.name}“` : ""} reverify={false} />
    </div>
  );
}

function MetricCard({ icon: I, label, value, foot, tone, onClick }) {
  const toneColor = tone === "limited" ? "#9A7420" : tone === "strong" ? "var(--evida-positive)" : "var(--evida-deep-teal)";
  const toneBg = tone === "limited" ? "var(--evida-neutral-soft)" : tone === "strong" ? "var(--evida-positive-soft)" : "var(--surface-info)";
  return (
    <div onClick={onClick} style={{ background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", padding: "18px 20px", cursor: onClick ? "pointer" : "default", transition: "box-shadow var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out)" }}
      onMouseEnter={(e) => { if (onClick) { e.currentTarget.style.boxShadow = "var(--shadow-card)"; e.currentTarget.style.transform = "translateY(-2px)"; } }}
      onMouseLeave={(e) => { if (onClick) { e.currentTarget.style.boxShadow = "var(--shadow-soft)"; e.currentTarget.style.transform = "none"; } }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <span className="eyebrow">{label}</span>
        <span style={{ width: 32, height: 32, borderRadius: "var(--radius-sm)", background: toneBg, color: toneColor, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><I size={17} /></span>
      </div>
      <div style={{ fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: 34, lineHeight: 1, color: "var(--text-heading)" }}>{value}</div>
      <div style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)", marginTop: 8 }}>{foot}</div>
    </div>
  );
}

function StageBar({ label, value, total, tone, last }) {
  const p = total ? Math.round((value / total) * 100) : 0;
  return (
    <div style={{ marginBottom: last ? 0 : 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <span style={{ fontFamily: "var(--font-primary)", fontSize: 13.5, color: "var(--text-body)" }}>{label}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>{value}</span>
      </div>
      <div style={{ height: 7, borderRadius: 999, background: "var(--surface-muted)", overflow: "hidden" }}>
        <div style={{ width: p + "%", height: "100%", borderRadius: 999, background: tone, transition: "width 600ms var(--ease-out)" }} />
      </div>
    </div>
  );
}

function QueueRow({ q, onVerify }) {
  const { Ic, ScoreRing, Button } = window;
  const [hover, setHover] = React.useState(false);
  const { isMobile } = window.useViewport();
  const go = () => window.navigate(q.kind === "supplement" ? "supplement-edit" : "rule-edit", { id: q.id });
  return (
    <div onClick={go} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ display: "flex", alignItems: "center", gap: isMobile ? 12 : 14, flexWrap: isMobile ? "wrap" : "nowrap", padding: isMobile ? "14px 16px" : "14px 22px", borderBottom: "var(--border-subtle)", cursor: "pointer", background: hover ? "var(--surface-info)" : "transparent", transition: "background var(--duration-base) var(--ease-out)" }}>
      {q.kind === "supplement"
        ? <ScoreRing value={q.score} size={44} stroke={4} animate={false} />
        : <span style={{ width: 44, height: 44, flex: "none", borderRadius: "var(--radius-md)", background: "var(--surface-info)", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Ic.sliders size={20} /></span>}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--text-heading)" }}>{q.name}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--text-muted)", background: "var(--surface-muted)", borderRadius: 5, padding: "2px 6px", textTransform: "uppercase", letterSpacing: "0.04em" }}>{q.kind === "supplement" ? "Supplement" : "Regel"}</span>
        </div>
        <div style={{ fontFamily: "var(--font-primary)", fontSize: 13, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>{q.sub} · zuletzt {q.updatedAt}</div>
      </div>
      {!isMobile && <window.Badge tone="limited" dot>In Prüfung</window.Badge>}
      <Button size="sm" variant="secondary" iconLeft={<Ic.shieldCheck size={15} />} onClick={(e) => { e.stopPropagation(); onVerify(); }}>{isMobile ? "Verifizieren & freigeben" : "Verifizieren"}</Button>
      {!isMobile && <span style={{ color: "var(--text-muted)", display: "inline-flex" }}><Ic.chevR size={18} /></span>}
    </div>
  );
}

function ruleTitle(r) {
  const field = Object.keys(r.cond || {})[0];
  const cf = window.COND_FIELDS.find((c) => c.key === field);
  const cond = field ? `${cf ? cf.label : field} = ${r.cond[field].join("/")}` : "Immer";
  const tgt = (r.target && r.target.length) ? r.target.join(", ") : "Plan-Hinweis";
  return `${cond} → ${tgt}`;
}
function pct(a, b) { return b ? Math.round((a / b) * 100) + "%" : "0%"; }

Object.assign(window, { Dashboard, ruleTitle });
