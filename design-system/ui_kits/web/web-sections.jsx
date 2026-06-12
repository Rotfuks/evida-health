/* Evida marketing site — sections. Reuses shared primitives from ../app/app-ui.jsx
   (EBtn, EScoreRing, EBar, ECard, icons, ET). Desktop layout ~1240px. */

const W = { teal: "var(--evida-deep-teal)", dark: "var(--evida-dark-green)", sage: "var(--evida-sage)",
  off: "var(--evida-off-white)", stone: "var(--evida-soft-stone)", mist: "var(--evida-soft-mist)",
  graphite: "var(--evida-graphite)", body: "var(--evida-mono-dark)",
  fUI: "var(--font-primary)", fBody: "var(--font-secondary)", fMono: "var(--font-mono)" };

function Eyebrow({ children, light }) {
  return <div style={{ fontFamily: W.fUI, fontSize: 12.5, fontWeight: 600, letterSpacing: "0.1em",
    textTransform: "uppercase", color: light ? W.sage : W.graphite }}>{children}</div>;
}

function Nav() {
  const links = ["Methodik", "Bibliothek", "Über uns", "Preise"];
  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 30, background: "rgba(246,245,242,0.85)", backdropFilter: "blur(12px)", borderBottom: "var(--border-subtle)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 40px", height: 76, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <img src="../../assets/evida-lockup-horizontal.svg" alt="Evida" style={{ height: 30 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          {links.map(l => <a key={l} href="#" style={{ fontFamily: W.fUI, fontSize: 15, fontWeight: 500, color: W.body, textDecoration: "none" }}>{l}</a>)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <EBtn variant="ghost" size="sm">Anmelden</EBtn>
          <EBtn variant="primary" size="sm">Kostenlos starten</EBtn>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section style={{ maxWidth: 1240, margin: "0 auto", padding: "84px 40px 72px", display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 64, alignItems: "center" }}>
      <div>
        <Eyebrow>Evidence-based supplement guidance</Eyebrow>
        <h1 style={{ fontFamily: W.fUI, fontWeight: 700, fontSize: 60, lineHeight: 1.04, letterSpacing: "-0.025em", color: W.teal, margin: "20px 0 0" }}>
          Evidenz statt<br/>Versprechen.
        </h1>
        <p style={{ fontFamily: W.fBody, fontSize: 19, lineHeight: 1.55, color: W.body, margin: "22px 0 0", maxWidth: 460 }}>
          Evida zeigt dir, was bei Supplementen gut belegt ist und wo Unsicherheit bleibt — verständlich, unabhängig und alltagstauglich.
        </p>
        <div style={{ display: "flex", gap: 14, marginTop: 32 }}>
          <EBtn variant="primary" size="lg" iconRight={<IcChevron size={19} />}>Ziel auswählen</EBtn>
          <EBtn variant="secondary" size="lg">Mehr zur Methodik</EBtn>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 30, color: W.graphite }}>
          <IcShield size={18} />
          <span style={{ fontFamily: W.fUI, fontSize: 14 }}>Keine bezahlte Bevorzugung. Basiert auf wissenschaftlicher Einordnung.</span>
        </div>
      </div>
      <HeroCard />
    </section>
  );
}

function HeroCard() {
  return (
    <div style={{ position: "relative" }}>
      <ECard style={{ padding: 28, boxShadow: "var(--shadow-lifted)", borderRadius: "var(--radius-xl)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <EScoreRing value={82} size={108} stroke={9} />
          <div style={{ flex: 1 }}>
            <Eyebrow>Supplement</Eyebrow>
            <div style={{ fontFamily: W.fUI, fontWeight: 700, fontSize: 26, color: W.teal, margin: "4px 0 8px" }}>Omega-3</div>
            <EBadge tone="strong" dot>Gut belegt</EBadge>
          </div>
        </div>
        <div style={{ height: 1, background: "var(--line-subtle)", margin: "22px 0" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <EBar label="Studienqualität" value={84} />
          <EBar label="Konsistenz" value={79} />
          <EBar label="Relevanz" value={88} />
        </div>
      </ECard>
      <div style={{ position: "absolute", bottom: -22, right: -18, background: W.teal, color: "#fff", borderRadius: "var(--radius-lg)", padding: "14px 18px", boxShadow: "var(--shadow-card)", display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontFamily: W.fMono, fontSize: 12, color: W.sage }}>STUDIEN</span>
        <span style={{ fontFamily: W.fMono, fontSize: 24, fontWeight: 500 }}>n = 128</span>
      </div>
    </div>
  );
}

function Steps() {
  const steps = [
    [IcCompass, "Wähle dein Ziel", "Herz, Schlaf, Immunsystem oder Energie — du bestimmst die Richtung."],
    [IcSearch, "Sieh die Evidenz", "Jedes Supplement erhält einen Score aus Studienqualität, Konsistenz und Zielbezug."],
    [IcCheck, "Entscheide bewusst", "Nimm, was sinnvoll ist. Lass weg, was nicht belegt ist. Du behältst die Entscheidung."],
  ];
  return (
    <section style={{ background: "#fff", borderTop: "var(--border-subtle)", borderBottom: "var(--border-subtle)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "76px 40px" }}>
        <Eyebrow>So funktioniert Evida</Eyebrow>
        <h2 style={{ fontFamily: W.fUI, fontWeight: 700, fontSize: 38, letterSpacing: "-0.02em", color: W.teal, margin: "12px 0 44px" }}>Orientierung in drei Schritten</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28 }}>
          {steps.map(([Ic, title, body], i) => (
            <div key={title} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: "var(--radius-md)", background: W.mist, display: "flex", alignItems: "center", justifyContent: "center", color: W.teal }}><Ic size={26} /></div>
              <div style={{ fontFamily: W.fMono, fontSize: 13, color: W.sage }}>0{i + 1}</div>
              <div style={{ fontFamily: W.fUI, fontWeight: 600, fontSize: 21, color: W.teal }}>{title}</div>
              <p style={{ fontFamily: W.fBody, fontSize: 16, lineHeight: 1.55, color: W.body, margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Principles() {
  const vals = [
    ["Evidenzbasiert", "Aussagen basieren auf wissenschaftlicher Einordnung, nicht auf Trends oder Herstellerclaims."],
    ["Klar", "Informationen werden reduziert, strukturiert und verständlich dargestellt."],
    ["Unabhängig", "Keine bezahlte Bevorzugung einzelner Supplement-Hersteller."],
    ["Alltagstauglich", "Schnell, ruhig und verständlich nutzbar — eine digitale Entscheidungshilfe."],
  ];
  return (
    <section style={{ maxWidth: 1240, margin: "0 auto", padding: "84px 40px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "0.8fr 1.2fr", gap: 56 }}>
        <div>
          <Eyebrow>Markenprinzip</Eyebrow>
          <h2 style={{ fontFamily: W.fUI, fontWeight: 700, fontSize: 38, letterSpacing: "-0.02em", color: W.teal, margin: "12px 0 16px", lineHeight: 1.1 }}>Evidenz statt Versprechen. Orientierung statt Überforderung.</h2>
          <p style={{ fontFamily: W.fBody, fontSize: 17, lineHeight: 1.55, color: W.body, margin: 0 }}>
            Wir helfen dir, wissenschaftliche Informationen verständlich einzuordnen — ohne Heilversprechen und ohne Hype.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {vals.map(([t, b]) => (
            <ECard key={t} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontFamily: W.fUI, fontWeight: 600, fontSize: 18, color: W.teal }}>{t}</div>
              <p style={{ fontFamily: W.fBody, fontSize: 15, lineHeight: 1.5, color: W.body, margin: 0 }}>{b}</p>
            </ECard>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTABand() {
  return (
    <section style={{ background: "linear-gradient(135deg, var(--evida-deep-teal), var(--evida-dark-green))" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "72px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 40 }}>
        <div>
          <h2 style={{ fontFamily: W.fUI, fontWeight: 700, fontSize: 36, letterSpacing: "-0.02em", color: "#fff", margin: 0 }}>Mehr Klarheit durch strukturierte Evidenz.</h2>
          <p style={{ fontFamily: W.fBody, fontSize: 18, color: W.sage, margin: "12px 0 0" }}>Starte kostenlos und wähle dein erstes Ziel.</p>
        </div>
        <EBtn size="lg" variant="secondary" iconRight={<IcChevron size={19} />} style={{ background: "#fff", flex: "none" }}>Kostenlos starten</EBtn>
      </div>
    </section>
  );
}

function Footer() {
  const cols = [["Produkt", ["Bibliothek", "Methodik", "Ziele", "Preise"]], ["Unternehmen", ["Über uns", "Wissenschaft", "Kontakt"]], ["Rechtliches", ["Datenschutz", "Impressum", "AGB"]]];
  return (
    <footer style={{ background: "#fff", borderTop: "var(--border-subtle)" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "56px 40px 40px", display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr", gap: 40 }}>
        <div>
          <img src="../../assets/evida-lockup-horizontal.svg" alt="Evida" style={{ height: 28 }} />
          <p style={{ fontFamily: W.fBody, fontSize: 14, lineHeight: 1.5, color: W.graphite, margin: "16px 0 0", maxWidth: 260 }}>
            Die digitale Orientierung im Supplement-Markt. Evidenz. Clarity. Empowerment.
          </p>
        </div>
        {cols.map(([h, items]) => (
          <div key={h}>
            <div style={{ fontFamily: W.fUI, fontWeight: 600, fontSize: 13, color: W.teal, marginBottom: 14 }}>{h}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {items.map(it => <a key={it} href="#" style={{ fontFamily: W.fUI, fontSize: 14, color: W.graphite, textDecoration: "none" }}>{it}</a>)}
            </div>
          </div>
        ))}
      </div>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "20px 40px", borderTop: "var(--border-subtle)", display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: W.fMono, fontSize: 12, color: W.graphite }}>© 2026 Evida</span>
        <span style={{ fontFamily: W.fMono, fontSize: 12, color: W.graphite }}>evida.app</span>
      </div>
    </footer>
  );
}

function EvidaSite() {
  return (
    <div style={{ background: W.off }}>
      <Nav /><Hero /><Steps /><Principles /><CTABand /><Footer />
    </div>
  );
}

Object.assign(window, { EvidaSite });
