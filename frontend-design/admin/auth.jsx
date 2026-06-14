/* Evida Admin — Login. Everything is behind this. Google OIDC + email/password.
   No registration. For the prototype the login is faked. */

function LoginScreen() {
  const { Ic, Button, Input } = window;
  const { isMobile } = window.useViewport();
  const [email, setEmail] = React.useState("kuratorin@evida.health");
  const [pw, setPw] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState(null);

  function finish(user) {
    setBusy(true); setErr(null);
    setTimeout(() => {
      window.Store.set((s) => ({ ...s, auth: user, route: { name: "dashboard", params: {} } }));
      window.toast(`Angemeldet als ${user.name}`, "success");
    }, 650);
  }
  function submit(e) {
    e.preventDefault();
    if (!email.trim() || !pw.trim()) { setErr("Bitte E-Mail und Passwort eingeben."); return; }
    finish({ name: "Sophie Lorenz", email: email.trim(), role: "Kuratorin", method: "email" });
  }
  function google() { finish({ name: "Sophie Lorenz", email: "s.lorenz@evida.health", role: "Kuratorin", method: "google" }); }

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "minmax(0,1fr) minmax(0,1.15fr)", background: "var(--evida-off-white)" }}>
      {/* Brand panel */}
      <div style={{ position: "relative", overflow: "hidden", background: "linear-gradient(155deg, var(--evida-deep-teal), var(--evida-dark-green))", color: "var(--evida-off-white)", padding: isMobile ? "32px 24px" : "56px 56px 48px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: isMobile ? 24 : 0 }}>
        {/* faint mark watermark */}
        <svg viewBox="0 0 220 220" aria-hidden="true" style={{ position: "absolute", right: -60, top: 40, width: 520, height: 520, opacity: 0.06 }}>
          <path d="M184 61A88 88 0 1 0 184 159" fill="none" stroke="#fff" strokeWidth="16" />
          <rect x="78" y="78" width="78" height="13" fill="#fff" /><rect x="51" y="104" width="105" height="13" fill="#fff" /><rect x="78" y="130" width="78" height="13" fill="#fff" />
          <circle cx="183" cy="110" r="14" fill="#fff" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: 12, position: "relative" }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-soft)" }}>
            <img src="assets/evida-icon-mark.svg" alt="" style={{ width: 26, height: 26 }} />
          </span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 21, letterSpacing: "0.01em", color: "#fff" }}>Evida</span>
            <span style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--evida-sage)" }}>Kuratoren-Konsole</span>
          </div>
        </div>

        <div style={{ position: "relative", maxWidth: 440, display: isMobile ? "none" : "block" }}>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--evida-sage)", marginBottom: 18 }}>Evidence · Clarity · Empowerment</div>
          <h1 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 40, lineHeight: 1.12, letterSpacing: "-0.02em", color: "#fff" }}>Evidenz statt Versprechen.</h1>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 17, lineHeight: 1.55, color: "rgba(246,245,242,0.82)", marginTop: 18 }}>
            Pflege den Supplement-Katalog und die Regeln der Plan-Engine — sorgfältig geprüft, bevor er die Menschen in der App erreicht.
          </p>
        </div>

        <div style={{ position: "relative", display: isMobile ? "none" : "flex", gap: 26, fontFamily: "var(--font-mono)", fontSize: 13, color: "rgba(246,245,242,0.7)" }}>
          <span><strong style={{ color: "#fff", fontWeight: 600 }}>20</strong> Supplemente</span>
          <span><strong style={{ color: "#fff", fontWeight: 600 }}>17</strong> Plan-Regeln</span>
          <span><strong style={{ color: "#fff", fontWeight: 600 }}>4-Augen</strong> Prinzip</span>
        </div>
      </div>

      {/* Form panel */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: isMobile ? "32px 22px 44px" : "40px 32px" }}>
        <form onSubmit={submit} className="ev-fade-up" style={{ width: "100%", maxWidth: 380, display: "flex", flexDirection: "column", gap: 0 }}>
          <h2 style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 26, color: "var(--text-heading)", letterSpacing: "-0.01em" }}>Anmelden</h2>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 15, color: "var(--text-muted)", marginTop: 6, marginBottom: 26, lineHeight: 1.5 }}>
            Die Konsole ist nur für berechtigte Kurator:innen. Eine Registrierung ist nicht möglich.
          </p>

          <button type="button" onClick={google} disabled={busy} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, width: "100%", padding: "13px 18px", background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-soft)", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--text-heading)", cursor: busy ? "default" : "pointer", transition: "background var(--duration-base) var(--ease-out)" }}
            onMouseEnter={(e) => { if (!busy) e.currentTarget.style.background = "var(--surface-info)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--surface-card)"; }}>
            <Ic.google size={19} /> Mit Google anmelden
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "22px 0" }}>
            <span style={{ flex: 1, height: 1, background: "var(--line-subtle)" }} />
            <span style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)", fontWeight: 500 }}>oder mit E-Mail</span>
            <span style={{ flex: 1, height: 1, background: "var(--line-subtle)" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Input label="E-Mail" type="email" value={email} placeholder="du@evida.health"
              iconLeft={<Ic.user size={18} />} onChange={(e) => { setEmail(e.target.value); setErr(null); }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <label style={{ fontFamily: "var(--font-primary)", fontSize: 13, fontWeight: 600, color: "var(--text-heading)" }}>Passwort</label>
                <a href="#" onClick={(e) => { e.preventDefault(); window.toast("Bitte wende dich an die Konsolen-Administration.", "info"); }} style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)" }}>Passwort vergessen?</a>
              </div>
              <Input type={showPw ? "text" : "password"} value={pw} placeholder="••••••••"
                onChange={(e) => { setPw(e.target.value); setErr(null); }} />
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 2, cursor: "pointer", fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)" }}>
                <input type="checkbox" checked={showPw} onChange={(e) => setShowPw(e.target.checked)} style={{ accentColor: "var(--evida-deep-teal)" }} /> Passwort anzeigen
              </label>
            </div>
          </div>

          {err && <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8, color: "var(--evida-risk)", fontFamily: "var(--font-primary)", fontSize: 13.5 }}><Ic.alert size={16} /> {err}</div>}

          <div style={{ marginTop: 24 }}>
            <Button type="submit" variant="primary" size="lg" fullWidth disabled={busy}
              iconRight={busy ? null : <Ic.arrowR size={18} />}>{busy ? "Anmelden…" : "Anmelden"}</Button>
          </div>

          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 12.5, color: "var(--text-muted)", marginTop: 22, lineHeight: 1.5, textAlign: "center" }}>
            Prototyp — die Anmeldung ist simuliert. Produktiv via Supabase (Google OIDC + privates E-Mail-Konto).
          </p>
        </form>
      </div>
    </div>
  );
}

Object.assign(window, { LoginScreen });
