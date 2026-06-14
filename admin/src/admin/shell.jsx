/* Evida Admin — App shell: sidebar nav, top bar, the split EditorShell, routing,
   tweaks panel host, and AdminRoot. Loaded last. */

/* ---------- Nav item (hover tracked in state, not DOM mutation) ---------- */
function NavItem({ it, on, collapsed, onNav }) {
  const [hover, setHover] = React.useState(false);
  const bg = on ? "rgba(255,255,255,0.13)" : hover ? "rgba(255,255,255,0.07)" : "transparent";
  const fg = on || hover ? "#fff" : "rgba(246,245,242,0.74)";
  return (
    <button onClick={() => onNav(it.key)} title={it.label} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "flex", alignItems: "center", gap: 12, padding: collapsed ? "11px 0" : "11px 13px", justifyContent: collapsed ? "center" : "flex-start", borderRadius: "var(--radius-md)", border: "none", cursor: "pointer", background: bg, color: fg, fontFamily: "var(--font-primary)", fontWeight: on ? 600 : 500, fontSize: 14.5, transition: "background var(--duration-base) var(--ease-out), color var(--duration-base) var(--ease-out)", position: "relative" }}>
      {on && !collapsed && <span style={{ position: "absolute", left: 0, top: 9, bottom: 9, width: 3, borderRadius: 999, background: "var(--evida-sage)" }} />}
      <it.Ic size={20} />{!collapsed && it.label}
    </button>
  );
}

/* ---------- Sidebar ---------- */
function Sidebar({ route, user, collapsed, onNav, onLogout, mobile, onClose }) {
  const { Ic } = window;
  const items = [
    { key: "dashboard", label: "Übersicht", Ic: Ic.grid, match: ["dashboard"] },
    { key: "supplements", label: "Supplemente", Ic: Ic.pill, match: ["supplements", "supplement-edit"] },
    { key: "plan", label: "Plan-Engine", Ic: Ic.sliders, match: ["plan"] },
    { key: "rules", label: "Plan-Regeln", Ic: Ic.flag, match: ["rules", "rule-edit"] },
  ];
  const active = (m) => m.includes(route.name);
  return (
    <aside style={{ width: collapsed ? 76 : 244, height: "100%", flex: "none", background: "linear-gradient(180deg, var(--evida-deep-teal), var(--evida-dark-green))", color: "var(--evida-off-white)", display: "flex", flexDirection: "column", transition: "width var(--duration-slow) var(--ease-out)", overflow: "hidden" }}>
      {/* brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 11, padding: collapsed ? "22px 0" : "22px 20px", justifyContent: collapsed ? "center" : "flex-start" }}>
        <span style={{ width: 38, height: 38, flex: "none", borderRadius: 11, background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.18)" }}>
          <img src="/assets/evida-icon-mark.svg" alt="" style={{ width: 23, height: 23 }} />
        </span>
        {!collapsed && (
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 18, color: "#fff", lineHeight: 1 }}>Evida</div>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 9.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--evida-sage)", marginTop: 3 }}>Konsole</div>
          </div>
        )}
        {mobile && (
          <button onClick={onClose} aria-label="Menü schließen" style={{ width: 36, height: 36, flex: "none", borderRadius: "var(--radius-sm)", border: "none", background: "rgba(255,255,255,0.1)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Ic.x size={18} /></button>
        )}
      </div>

      {/* nav */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 4, padding: collapsed ? "8px 12px" : "8px 14px", marginTop: 8 }}>
        {items.map((it) => <NavItem key={it.key} it={it} on={active(it.match)} collapsed={collapsed} onNav={onNav} />)}
      </nav>

      <div style={{ flex: 1 }} />

      {/* user */}
      <div style={{ padding: collapsed ? "12px" : "14px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, padding: collapsed ? 0 : "4px 6px", justifyContent: collapsed ? "center" : "flex-start" }}>
          <span style={{ width: 36, height: 36, flex: "none", borderRadius: "50%", background: "var(--evida-sage)", color: "var(--evida-dark-green)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 14 }}>
            {(user?.name || "K").split(" ").map((x) => x[0]).slice(0, 2).join("")}
          </span>
          {!collapsed && (
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13.5, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</div>
              <div style={{ fontFamily: "var(--font-primary)", fontSize: 11.5, color: "var(--evida-sage)" }}>{user?.role}</div>
            </div>
          )}
          {!collapsed && (
            <button onClick={onLogout} title="Abmelden" aria-label="Abmelden" style={{ width: 32, height: 32, flex: "none", borderRadius: "var(--radius-sm)", border: "none", background: "transparent", color: "rgba(246,245,242,0.7)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background var(--duration-base) var(--ease-out)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(246,245,242,0.7)"; }}>
              <Ic.logout size={17} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

/* ---------- Top bar ---------- */
function TopBar({ collapsed, onMenu, isMobile, route }) {
  const { Ic } = window;
  const crumbs = {
    dashboard: ["Übersicht"], supplements: ["Supplemente"], "supplement-edit": ["Supplemente", "Editor"],
    plan: ["Plan-Engine"], rules: ["Plan-Regeln"], "rule-edit": ["Plan-Regeln", "Regel-Editor"],
  }[route.name] || ["Übersicht"];
  return (
    <header style={{ height: 62, flex: "none", display: "flex", alignItems: "center", gap: isMobile ? 10 : 14, padding: isMobile ? "0 14px" : "0 24px", borderBottom: "var(--border-subtle)", background: "var(--surface-card)" }}>
      <button onClick={onMenu} aria-label="Navigation" style={{ width: 38, height: 38, flex: "none", borderRadius: "var(--radius-md)", border: "var(--border-subtle)", background: "var(--surface-card)", color: "var(--text-heading)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
        <Ic.menu size={19} />
      </button>
      {isMobile ? (
        <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
          <span style={{ width: 30, height: 30, flex: "none", borderRadius: 8, background: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <img src="/assets/evida-icon-mark.svg" alt="" style={{ width: 18, height: 18, filter: "brightness(0) invert(1)" }} />
          </span>
          <span style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--text-heading)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{crumbs[crumbs.length - 1]}</span>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "var(--font-primary)", fontSize: 13.5 }}>
          {crumbs.map((c, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span style={{ color: "var(--text-muted)" }}><Ic.chevR size={14} /></span>}
              <span style={{ color: i === crumbs.length - 1 ? "var(--text-heading)" : "var(--text-muted)", fontWeight: i === crumbs.length - 1 ? 600 : 500 }}>{c}</span>
            </React.Fragment>
          ))}
        </div>
      )}
      <div style={{ flex: 1 }} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)", background: "var(--surface-page)", borderRadius: "var(--radius-pill)", padding: "6px 13px" }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--evida-positive)" }} /> {isMobile ? "Produktiv" : "Produktiv-Katalog"}
      </span>
    </header>
  );
}

/* ---------- EditorShell: split form ‖ assistant ---------- */
/* Split "Speichern" control — choose Draft or Review explicitly. */
function SaveMenu({ onSaveDraft, onSaveReview, stage, size = "md", dropUp, fullWidth }) {
  const { Ic } = window;
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const on = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", on); return () => document.removeEventListener("mousedown", on);
  }, [open]);
  const pad = size === "sm" ? "8px 12px" : "11px 15px";
  return (
    <div ref={ref} style={{ position: "relative", display: fullWidth ? "flex" : "inline-flex", flex: fullWidth ? 1 : "none" }}>
      <button onClick={() => setOpen((o) => !o)}
        style={{ display: "inline-flex", flex: fullWidth ? 1 : "none", alignItems: "center", justifyContent: "center", gap: 8, padding: pad, fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: size === "sm" ? 14 : 15, lineHeight: 1.1, borderRadius: "var(--radius-md)", background: "var(--surface-card)", color: "var(--brand-primary)", border: "var(--border-subtle)", cursor: "pointer", transition: "background var(--duration-base) var(--ease-out)" }}
        onMouseEnter={(e) => e.currentTarget.style.background = "var(--surface-info)"}
        onMouseLeave={(e) => e.currentTarget.style.background = "var(--surface-card)"}>
        <Ic.save size={16} /> Speichern <Ic.chevD size={15} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform var(--duration-base) var(--ease-out)" }} />
      </button>
      {open && (
        <div className="ev-fade" style={{ position: "absolute", [dropUp ? "bottom" : "top"]: "calc(100% + 6px)", left: fullWidth ? 0 : "auto", right: fullWidth ? 0 : 0, zIndex: 50, width: fullWidth ? "auto" : 264, background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-lifted)", padding: 6, overflow: "hidden" }}>
          <SaveOption Ic={Ic.edit} title="Als Entwurf speichern" desc="Privat sichern, noch nicht zur Prüfung." active={stage === "draft"} onClick={() => { setOpen(false); onSaveDraft(); }} />
          <SaveOption Ic={Ic.clock} title="Zur Prüfung speichern" desc="In die Prüf-Warteschlange stellen." active={stage === "review"} onClick={() => { setOpen(false); onSaveReview(); }} />
        </div>
      )}
    </div>
  );
}
function SaveOption({ Ic, title, desc, active, onClick }) {
  const [h, setH] = React.useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ display: "flex", alignItems: "flex-start", gap: 11, width: "100%", textAlign: "left", padding: "10px 11px", border: "none", borderRadius: "var(--radius-sm)", background: h ? "var(--surface-info)" : "transparent", cursor: "pointer" }}>
      <span style={{ width: 30, height: 30, flex: "none", borderRadius: "var(--radius-sm)", background: "var(--surface-info)", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginTop: 1 }}><Ic size={16} /></span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13.5, color: "var(--text-heading)" }}>{title}{active && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--evida-sage)" }} />}</span>
        <span style={{ display: "block", fontFamily: "var(--font-secondary)", fontSize: 12, color: "var(--text-muted)", marginTop: 1, lineHeight: 1.4 }}>{desc}</span>
      </span>
    </button>
  );
}

/* The verification gate — publishing requires an explicit fachliche Prüfung,
   logged with the acting user's identity + timestamp. */
function VerifyDialog({ open, onClose, onConfirm, user, kind, name, reverify }) {
  const { Ic, Button, Modal } = window;
  const [checked, setChecked] = React.useState(false);
  React.useEffect(() => { if (open) setChecked(false); }, [open]);
  const initials = (user?.name || "K").split(" ").map((x) => x[0]).slice(0, 2).join("");
  return (
    <Modal open={open} onClose={onClose} width={480}>
      <div style={{ display: "flex", gap: 13, marginBottom: 16 }}>
        <span style={{ width: 46, height: 46, flex: "none", borderRadius: "var(--radius-md)", background: "var(--evida-positive-soft)", color: "var(--evida-positive)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Ic.shieldCheck size={24} /></span>
        <div>
          <h3 style={{ fontSize: 20, fontWeight: 600, color: "var(--text-heading)", letterSpacing: "-0.01em" }}>{reverify ? "Erneut verifizieren & veröffentlichen" : "Verifizieren & veröffentlichen"}</h3>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14.5, color: "var(--text-muted)", marginTop: 4, lineHeight: 1.5 }}>
            Du gibst <strong style={{ color: "var(--text-body)", fontWeight: 600 }}>{name}</strong> für die Evida-App frei. Die Verifizierung wird mit deinem Namen und Zeitstempel protokolliert.
          </p>
        </div>
      </div>

      {/* who is verifying */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, background: "var(--surface-page)", borderRadius: "var(--radius-md)", padding: "12px 14px", marginBottom: 14 }}>
        <span style={{ width: 38, height: 38, flex: "none", borderRadius: "50%", background: "var(--evida-deep-teal)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 14 }}>{initials}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14, color: "var(--text-heading)" }}>{user?.name}</div>
          <div style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)" }}>{user?.role} · {user?.email}</div>
        </div>
        <span className="eyebrow" style={{ fontSize: 10 }}>Prüfer:in</span>
      </div>

      <label style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer", marginBottom: 20 }}>
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} style={{ width: 18, height: 18, marginTop: 1, accentColor: "var(--evida-deep-teal)", flex: "none" }} />
        <span style={{ fontFamily: "var(--font-secondary)", fontSize: 14, color: "var(--text-body)", lineHeight: 1.45 }}>
          Ich habe die fachlichen Angaben geprüft und bestätige die Veröffentlichung.
        </span>
      </label>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <Button variant="secondary" onClick={onClose}>Abbrechen</Button>
        <Button variant="primary" iconLeft={<Ic.shieldCheck size={16} />} disabled={!checked} onClick={onConfirm}>Verifizieren &amp; veröffentlichen</Button>
      </div>
    </Modal>
  );
}

function EditorShell({ onBack, eyebrow, title, kind, recordName, stage, dirty, meta, user, verifiedBy, verifiedAt, onSaveDraft, onSaveReview, onPublish, assistant, children, showAssist, setShowAssist, narrow }) {
  const { Ic, Button } = window;
  const [verifyOpen, setVerifyOpen] = React.useState(false);
  const reverify = stage === "verified";
  const { isMobile } = window.useViewport();
  const publishLabel = isMobile ? (reverify ? "Erneut verifizieren" : "Verifizieren") : (reverify ? "Erneut verifizieren" : "Verifizieren & veröffentlichen");
  function doPublish() { setVerifyOpen(false); onPublish(); }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      {/* editor header */}
      <div style={{ flex: "none", display: "flex", alignItems: "center", gap: isMobile ? 10 : 16, rowGap: 12, flexWrap: "wrap", padding: isMobile ? "12px 14px" : "16px 28px", borderBottom: "var(--border-subtle)", background: "var(--surface-card)" }}>
        <button onClick={onBack} aria-label="Zurück" style={{ width: 40, height: 40, flex: "none", borderRadius: "var(--radius-md)", border: "var(--border-subtle)", background: "var(--surface-card)", color: "var(--text-heading)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "var(--shadow-soft)" }}><Ic.arrowL size={19} /></button>
        <div style={{ minWidth: isMobile ? 0 : 200, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {!isMobile && <div className="eyebrow">{eyebrow}</div>}
            <window.StageBadge stage={stage} />
            {dirty && <span style={{ fontFamily: "var(--font-primary)", fontSize: 11.5, color: "#9A7420", display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--evida-neutral)" }} /> Nicht gespeichert</span>}
          </div>
          <h1 style={{ fontSize: isMobile ? 17 : 22, letterSpacing: "-0.01em", color: "var(--text-heading)", marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: isMobile ? 8 : 10, flex: "none", marginLeft: "auto" }}>
          {narrow && (
            <button onClick={() => setShowAssist(!showAssist)} title={showAssist ? "Formular zeigen" : "Assistent zeigen"} style={{ width: 40, height: 40, flex: "none", borderRadius: "var(--radius-md)", border: showAssist ? "none" : "var(--border-subtle)", background: showAssist ? "var(--evida-deep-teal)" : "var(--surface-card)", color: showAssist ? "#fff" : "var(--text-heading)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>{showAssist ? <Ic.edit size={17} /> : <Ic.sparkles size={18} />}</button>
          )}
          {!isMobile && <>
            <SaveMenu onSaveDraft={onSaveDraft} onSaveReview={onSaveReview} stage={stage} />
            <Button variant="primary" iconLeft={<Ic.shieldCheck size={16} />} onClick={() => setVerifyOpen(true)}>{publishLabel}</Button>
          </>}
        </div>
      </div>

      {/* split body */}
      <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
        {/* form column */}
        <div style={{ flex: 1, minWidth: 0, overflowY: "auto", padding: isMobile ? "18px 16px" : "28px 32px", display: narrow && showAssist ? "none" : "block" }}>
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            {/* verification provenance strip */}
            {stage === "verified" && verifiedBy && (
              <div style={{ display: "flex", alignItems: "center", gap: 11, background: "var(--evida-positive-soft)", border: "1px solid rgba(47,125,91,0.22)", borderRadius: "var(--radius-md)", padding: "12px 16px", marginBottom: 18 }}>
                <span style={{ color: "var(--evida-positive)", flex: "none", display: "inline-flex" }}><Ic.shieldCheck size={19} /></span>
                <span style={{ fontFamily: "var(--font-secondary)", fontSize: 14, color: "var(--text-body)", lineHeight: 1.45 }}>
                  Verifiziert &amp; veröffentlicht von <strong style={{ fontWeight: 600 }}>{verifiedBy}</strong>{verifiedAt ? ` · ${verifiedAt}` : ""}. In der Evida-App live.
                </span>
              </div>
            )}
            {children}
            <div style={{ display: isMobile ? "block" : "flex", alignItems: "center", justifyContent: "space-between", gap: 14, marginTop: 22, padding: "16px 0 8px", flexWrap: "wrap" }}>
              <span style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)" }}>{meta}</span>
              {!isMobile && (
                <div style={{ display: "flex", gap: 10 }}>
                  <SaveMenu onSaveDraft={onSaveDraft} onSaveReview={onSaveReview} stage={stage} />
                  <Button variant="primary" iconLeft={<Ic.shieldCheck size={16} />} onClick={() => setVerifyOpen(true)}>{publishLabel}</Button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* assistant column */}
        {(!narrow || showAssist) && (
          <div style={{ width: narrow ? "100%" : 408, flex: "none", padding: narrow ? (isMobile ? "0 16px 16px" : "18px") : "18px 18px 18px 0", minHeight: 0, display: "flex" }}>
            {assistant}
          </div>
        )}
      </div>

      {/* mobile sticky action bar */}
      {isMobile && (
        <div style={{ flex: "none", display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", paddingBottom: "max(10px, env(safe-area-inset-bottom))", borderTop: "var(--border-subtle)", background: "var(--surface-card)", boxShadow: "0 -4px 16px rgba(15,61,55,0.06)" }}>
          <SaveMenu onSaveDraft={onSaveDraft} onSaveReview={onSaveReview} stage={stage} dropUp fullWidth />
          <button onClick={() => setVerifyOpen(true)} style={{ flex: 1.2, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 14px", borderRadius: "var(--radius-md)", border: "none", background: "var(--brand-primary)", color: "#fff", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, lineHeight: 1.1, cursor: "pointer" }}>
            <Ic.shieldCheck size={17} /> {publishLabel}
          </button>
        </div>
      )}

      <VerifyDialog open={verifyOpen} onClose={() => setVerifyOpen(false)} onConfirm={doPublish} user={user} kind={kind} name={recordName || title} reverify={reverify} />
    </div>
  );
}

/* ---------- Router ---------- */
function Router() {
  const st = window.useStore();
  const r = st.route;
  switch (r.name) {
    case "supplements": return <window.SupplementsList />;
    case "supplement-edit": return <window.SupplementEditor id={r.params.id} />;
    case "plan": return <window.PlanConfig />;
    case "rules": return <window.PlanRules />;
    case "rule-edit": return <window.RuleEditor id={r.params.id} />;
    case "dashboard":
    default: return <ScrollPage><window.Dashboard /></ScrollPage>;
  }
}
/* Pages that scroll inside the content area (non-editor) */
function ScrollPage({ children }) {
  const { isMobile } = window.useViewport();
  return <div style={{ height: "100%", overflowY: "auto", padding: isMobile ? "20px 16px" : "32px 40px" }}><div style={{ maxWidth: 1180, margin: "0 auto" }}>{children}</div></div>;
}

/* ---------- Tweaks ---------- */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#0F3D37",
  "navMode": "voll",
  "radius": "weich",
  "surface": "#F6F5F2"
}/*EDITMODE-END*/;

const RADIUS_SCALES = {
  kantig: { sm: "4px", md: "6px", lg: "8px", xl: "12px", pill: "999px" },
  normal: { sm: "6px", md: "10px", lg: "14px", xl: "18px", pill: "999px" },
  weich:  { sm: "8px", md: "14px", lg: "18px", xl: "24px", pill: "999px" },
};

function AdminTweaks({ t, setTweak }) {
  const { TweaksPanel, TweakSection, TweakColor, TweakRadio } = window;
  return (
    <TweaksPanel>
      <TweakSection label="Marke" />
      <TweakColor label="Akzentfarbe" value={t.accent}
        options={["#0F3D37", "#14302B", "#1F5A52", "#2C5E63"]}
        onChange={(v) => setTweak("accent", v)} />
      <TweakColor label="Fläche" value={t.surface}
        options={["#F6F5F2", "#F2F4F2", "#F4F2EE", "#FFFFFF"]}
        onChange={(v) => setTweak("surface", v)} />
      <TweakSection label="Layout" />
      <TweakRadio label="Navigation" value={t.navMode} options={["voll", "kompakt"]}
        onChange={(v) => setTweak("navMode", v)} />
      <TweakRadio label="Rundungen" value={t.radius} options={["kantig", "normal", "weich"]}
        onChange={(v) => setTweak("radius", v)} />
    </TweaksPanel>
  );
}

/* ---------- AdminRoot ---------- */
function AdminRoot() {
  const st = window.useStore();
  const { isMobile } = window.useViewport();
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  const [collapsed, setCollapsed] = React.useState(false);
  const [forcedNarrow, setForcedNarrow] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    const onResize = () => setForcedNarrow(window.innerWidth < 1100 && window.innerWidth >= 720);
    onResize(); window.addEventListener("resize", onResize); return () => window.removeEventListener("resize", onResize);
  }, []);

  // Close the mobile drawer whenever the route changes
  React.useEffect(() => { setDrawerOpen(false); }, [st.route.name, st.route.params && st.route.params.id]);

  // Restore an existing admin session on load, then hydrate data from Supabase.
  React.useEffect(() => {
    let active = true;
    window.adminAuth.restore().then((user) => {
      if (!active || !user) return;
      window.Store.set((s) => ({ ...s, auth: user, loading: true }));
      window.adminDb.loadAll()
        .then((data) => active && window.Store.set((s) => ({ ...s, ...data, loading: false })))
        .catch(() => active && window.Store.set((s) => ({ ...s, loading: false })));
    });
    return () => { active = false; };
  }, []);

  // Apply brand + radius tweaks to CSS variables
  React.useEffect(() => {
    const r = document.documentElement;
    const hover = shade(t.accent, -10);
    r.style.setProperty("--brand-primary", t.accent);
    r.style.setProperty("--brand-primary-hover", hover);
    r.style.setProperty("--evida-deep-teal", t.accent);
    r.style.setProperty("--surface-page", t.surface);
    r.style.setProperty("--evida-off-white", t.surface);
    const rs = RADIUS_SCALES[t.radius] || RADIUS_SCALES.weich;
    r.style.setProperty("--radius-sm", rs.sm); r.style.setProperty("--radius-md", rs.md);
    r.style.setProperty("--radius-lg", rs.lg); r.style.setProperty("--radius-xl", rs.xl);
  }, [t.accent, t.surface, t.radius]);

  const collapsedFinal = !isMobile && (t.navMode === "kompakt" || forcedNarrow || collapsed);

  if (!st.auth) return <><window.LoginScreen /><AdminTweaks t={t} setTweak={setTweak} /><window.ToastHost /></>;

  if (st.loading) return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface-page)" }}>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-muted)" }}>Daten werden geladen …</div>
      <window.ToastHost />
    </div>
  );

  function logout() { window.adminAuth.signOut(); window.Store.set((s) => ({ ...s, auth: null, route: { name: "dashboard", params: {} }, supps: [], rules: [], config: null })); window.toast("Abgemeldet", "info"); }

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "var(--surface-page)" }}>
      {/* Desktop / tablet: inline sidebar. Mobile: off-canvas drawer. */}
      {isMobile ? (
        <>
          {drawerOpen && <div onClick={() => setDrawerOpen(false)} className="ev-fade" style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(15,61,55,0.38)", backdropFilter: "blur(2px)" }} />}
          <div style={{ position: "fixed", top: 0, bottom: 0, left: 0, zIndex: 90, transform: drawerOpen ? "translateX(0)" : "translateX(-100%)", transition: "transform var(--duration-slow) var(--ease-out)", boxShadow: drawerOpen ? "var(--shadow-lifted)" : "none" }}>
            <Sidebar route={st.route} user={st.auth} collapsed={false} mobile onClose={() => setDrawerOpen(false)} onNav={(k) => window.navigate(k)} onLogout={logout} />
          </div>
        </>
      ) : (
        <Sidebar route={st.route} user={st.auth} collapsed={collapsedFinal} onNav={(k) => window.navigate(k)} onLogout={logout} />
      )}

      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <TopBar collapsed={collapsedFinal} isMobile={isMobile} onMenu={() => isMobile ? setDrawerOpen(true) : setCollapsed((c) => !c)} route={st.route} />
        <main style={{ flex: 1, minHeight: 0, background: "var(--surface-page)" }}>
          <Router />
        </main>
      </div>
      <AdminTweaks t={t} setTweak={setTweak} />
      <window.ToastHost />
    </div>
  );
}

/* Lighten/darken a hex color by pct (negative = darker) */
function shade(hex, pct) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = pct / 100;
  r = Math.round(r + (f < 0 ? r : 255 - r) * f);
  g = Math.round(g + (f < 0 ? g : 255 - g) * f);
  b = Math.round(b + (f < 0 ? b : 255 - b) * f);
  const cl = (x) => Math.max(0, Math.min(255, x));
  return "#" + [cl(r), cl(g), cl(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

Object.assign(window, { AdminRoot, EditorShell, Sidebar, TopBar, Router, VerifyDialog, SaveMenu });
