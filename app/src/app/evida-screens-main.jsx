import React from "react";
import { useAuth } from "../lib/auth.jsx";
import { fetchUserData, addFavorite, removeFavorite, setFavoriteNote, savePlan, setCheck } from "../lib/db.js";

/* Evida — main clickable prototype.
   Flow: SignIn → (Start · Bibliothek · Mein Plan · Profil), with Supplement detail overlay.
   Favorites ("Meine Auswahl") are managed in the shell and drive recommendations + the plan. */

const PAGE_TOP = 58;   // clear status bar / dynamic island
const TABBAR_H = 88;   // tab bar + home indicator

// ---------- shared bits ----------
function Header({ title, sub, onBack, right }) {
  return (
    <div style={{ padding: `${PAGE_TOP}px 22px 14px`, background: "var(--evida-off-white)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 40 }}>
        {onBack && (
          <button onClick={onBack} aria-label="Zurück" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)", flex: "none" }}>
            <IcChevronL size={20} />
          </button>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          {sub && <div className="eyebrow" style={{ marginBottom: 2 }}>{sub}</div>}
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 26, color: "var(--evida-deep-teal)", letterSpacing: "-0.02em", lineHeight: 1.1 }}>{title}</div>
        </div>
        {right}
      </div>
    </div>
  );
}

function SuppRow({ s, onClick, trailing }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", cursor: "pointer", borderBottom: "var(--border-subtle)" }}>
      <EScoreRing value={s.score} size={52} stroke={5} animate={false} showMax={false} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 16, color: "var(--evida-deep-teal)" }}>{s.name}</div>
        <div style={{ fontFamily: "var(--font-primary)", fontSize: 13, color: "var(--evida-graphite)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.goals.join(" · ")}</div>
      </div>
      {trailing || <EBadge tone={s.level} dot>{s.status}</EBadge>}
      <span style={{ color: "var(--evida-graphite)", display: "inline-flex" }}><IcChevron size={18} /></span>
    </div>
  );
}

function InfoNote({ children }) {
  return (
    <div style={{ padding: "16px 18px", background: "var(--evida-soft-mist)", borderRadius: "var(--radius-lg)", display: "flex", gap: 12, alignItems: "flex-start" }}>
      <span style={{ color: "var(--evida-deep-teal)", marginTop: 1, flex: "none" }}><IcInfo size={20} /></span>
      <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: 0 }}>{children}</p>
    </div>
  );
}

// ---------- Sign in (contextual: shown on demand for gated actions) ----------
function SignInScreen({ onSuccess, onClose, reason }) {
  const { signInWithGoogle, signInWithEmail } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState("");
  // Runs an email/password sign-in; on success the session updates via context
  // and onSuccess navigates the user where they were headed. Google redirects
  // away instead, so it doesn't use this path.
  const run = async (fn) => {
    setBusy(true); setErr("");
    const { error } = await fn();
    setBusy(false);
    if (error) { setErr(error.message || "Anmeldung fehlgeschlagen."); return; }
    if (onSuccess) onSuccess();
  };
  const inputStyle = { width: "100%", boxSizing: "border-box", border: "none", outline: "none", borderRadius: "var(--radius-md)", padding: "13px 15px", fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-mono-dark)", background: "#fff" };
  return (
    <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
      background: "linear-gradient(160deg, var(--evida-deep-teal) 0%, var(--evida-dark-green) 100%)",
      padding: `${PAGE_TOP + 28}px 26px 40px`, boxSizing: "border-box" }}>
      {onClose && (
        <button onClick={onClose} aria-label="Schließen" style={{ position: "absolute", top: PAGE_TOP - 6, right: 22, width: 36, height: 36, borderRadius: "50%", border: "1px solid rgba(246,245,242,0.25)", background: "rgba(246,245,242,0.1)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><IcX size={18} /></button>
      )}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
        <img src="assets/evida-app-icon.svg" alt="Evida" style={{ width: 72, height: 72, borderRadius: 19 }} />
        <div>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 38, letterSpacing: "-0.03em", color: "#fff", lineHeight: 1 }}>Evida</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--evida-sage)", marginTop: 11 }}>Evidence · Clarity · Empowerment</div>
        </div>
        <p style={{ fontFamily: "var(--font-secondary)", fontSize: 16.5, lineHeight: 1.55, color: "rgba(246,245,242,0.86)", margin: 0, maxWidth: 300 }}>
          {reason || "Klarheit über deine Supplements — evidenzbasiert, verständlich, ohne Verkaufsinteresse."}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
        <EBtn variant="light" size="lg" fullWidth iconLeft={<GoogleG size={20} />} onClick={() => signInWithGoogle()}>Mit Google fortfahren</EBtn>

        <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "2px 0" }}>
          <span style={{ flex: 1, height: 1, background: "rgba(246,245,242,0.2)" }} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(246,245,242,0.55)" }}>oder per E-Mail</span>
          <span style={{ flex: 1, height: 1, background: "rgba(246,245,242,0.2)" }} />
        </div>

        <input style={inputStyle} type="email" placeholder="E-Mail" value={email} autoComplete="email" onChange={e => setEmail(e.target.value)} />
        <input style={inputStyle} type="password" placeholder="Passwort" value={password} autoComplete="current-password"
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && email && password) run(() => signInWithEmail(email, password)); }} />

        {err && (
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "#fff", background: "rgba(193,75,60,0.4)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 10, padding: "9px 12px", margin: 0 }}>{err}</p>
        )}

        <EBtn variant="primary" size="lg" fullWidth disabled={busy}
          onClick={() => (email && password) ? run(() => signInWithEmail(email, password)) : setErr("Bitte E-Mail und Passwort eingeben.")}
          style={{ background: "var(--evida-sage)", color: "var(--evida-dark-green)", opacity: busy ? 0.7 : 1 }}>
          {busy ? "Anmelden …" : "Anmelden"}
        </EBtn>

        {onClose && (
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", padding: "8px 0 2px",
            fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14.5, color: "rgba(246,245,242,0.78)" }}>
            Weiter ohne Konto
          </button>
        )}
        <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 2 }}>
          <span style={{ color: "var(--evida-sage)", flex: "none", marginTop: 1 }}><IcLock size={15} /></span>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 12, lineHeight: 1.5, color: "rgba(246,245,242,0.6)", margin: 0 }}>
            Melde dich mit Google oder deiner E-Mail-Adresse an. Den Zugang erhältst du von uns.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------- Home ----------
function HomeScreen({ open, openChat, openFavorites, goToPlan, goToLib, plan, favs = {}, toggleFav, authed, userName = "", planChecked = {} }) {
  const days = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const months = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const now = new Date();
  const dateStr = `${days[now.getDay()]}, ${now.getDate()}. ${months[now.getMonth()]}`;
  // Supplement des Tages — deterministic daily pick from well-/limited-evidence items
  const pool = SUPPS.filter(s => s.level !== "weak");
  const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const sotd = pool[doy % pool.length];
  const sotdFaved = !!favs[sotd.id];
  // Plan: items still due today (checked-off items drop out)
  const dueItems = plan ? generatePlan(plan).items.filter(it => !planChecked[it.id]) : [];
  const nextItems = dueItems.slice(0, 3);
  const slotLabel = { morning: "Morgens", noon: "Mittags", evening: "Abends" };
  const SlotIcon = { morning: IcSunrise, noon: IcSun, evening: IcMoon };

  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub={dateStr} title={authed ? `Guten Morgen${userName ? ", " + userName : ""}` : "Willkommen bei Evida"}
        right={<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={openFavorites} aria-label="Favoriten" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)" }}><IcBookmark size={19} /></button>
          <img src="assets/evida-icon-mark.svg" alt="Evida" style={{ width: 32, height: 32 }} />
        </div>} />
      <div style={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Search entry → catalogue */}
        <button onClick={goToLib} style={{ display: "flex", alignItems: "center", gap: 11, width: "100%", textAlign: "left", background: "#fff", border: "var(--border-subtle)", borderRadius: 999, padding: "13px 18px", boxShadow: "var(--shadow-soft)", cursor: "pointer" }}>
          <IcSearch size={19} style={{ color: "var(--evida-graphite)" }} />
          <span style={{ fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-graphite)" }}>Supplement im Katalog suchen …</span>
        </button>

        {/* Assistant */}
        <div onClick={openChat} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: "var(--radius-lg)", background: "linear-gradient(135deg, var(--evida-deep-teal) 0%, var(--evida-dark-green) 100%)", boxShadow: "var(--shadow-soft)" }}>
          <span style={{ width: 42, height: 42, flex: "none", borderRadius: 12, background: "rgba(246,245,242,0.12)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-sage)" }}><IcSparkles size={22} /></span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "#fff" }}>Frag den Evida-Assistenten</div>
            <div style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "rgba(246,245,242,0.75)" }}>Deine Fragen zu Supplements — evidenzbasiert beantwortet</div>
          </div>
          <span style={{ color: "rgba(246,245,242,0.7)" }}><IcArrowR size={18} /></span>
        </div>

        {/* Plan status */}
        {!plan ? (
          <div onClick={goToPlan} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: "var(--radius-lg)", background: "#fff", border: "var(--border-subtle)", boxShadow: "var(--shadow-soft)" }}>
            <span style={{ width: 42, height: 42, flex: "none", borderRadius: 12, background: "var(--evida-soft-mist)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)" }}><IcCompass size={22} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--evida-deep-teal)" }}>Noch kein persönlicher Plan</div>
              <div style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "var(--evida-graphite)" }}>Beantworte die Anamnese für eine Auswahl, die zu dir passt.</div>
            </div>
            <span style={{ color: "var(--evida-graphite)" }}><IcArrowR size={18} /></span>
          </div>
        ) : nextItems.length === 0 ? (
          <div onClick={goToPlan} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: "var(--radius-lg)", background: "var(--evida-positive-soft)", border: "var(--border-subtle)", boxShadow: "var(--shadow-soft)" }}>
            <span style={{ width: 42, height: 42, flex: "none", borderRadius: 12, background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-positive)" }}><IcCheckCircle size={22} /></span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--evida-deep-teal)" }}>Heute erledigt</div>
              <div style={{ fontFamily: "var(--font-secondary)", fontSize: 13, color: "var(--evida-graphite)" }}>Du hast alle Supplements für heute genommen.</div>
            </div>
            <span style={{ color: "var(--evida-graphite)" }}><IcChevron size={18} /></span>
          </div>
        ) : (
          <ECard style={{ padding: "18px 18px 8px" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 14 }}>
              <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 16.5, color: "var(--evida-deep-teal)" }}>Als Nächstes dran</div>
              <button onClick={goToPlan} style={{ border: "none", background: "transparent", cursor: "pointer", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13, color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", gap: 3 }}>Zum Plan <IcChevron size={15} /></button>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {nextItems.map((it, i) => {
                const Si = SlotIcon[it.time] || IcSun;
                return (
                  <div key={it.id} onClick={() => open(it.id)} style={{ display: "flex", alignItems: "center", gap: 13, padding: "11px 0", borderBottom: i < nextItems.length - 1 ? "var(--border-subtle)" : "none", cursor: "pointer" }}>
                    <span style={{ width: 34, height: 34, flex: "none", borderRadius: 10, background: "var(--evida-soft-mist)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)" }}><Si size={17} /></span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--evida-deep-teal)" }}>{it.supp.name}</div>
                      <div style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--evida-graphite)" }}>{slotLabel[it.time]}</div>
                    </div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--evida-graphite)", whiteSpace: "nowrap" }}>{it.dose}</span>
                  </div>
                );
              })}
            </div>
          </ECard>
        )}

        {/* Supplement des Tages */}
        <div>
          <div className="eyebrow" style={{ marginBottom: 8, marginLeft: 2 }}>Supplement des Tages</div>
          <ECard style={{ padding: "18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div onClick={() => open(sotd.id)} style={{ cursor: "pointer", flex: "none" }}><EScoreRing value={sotd.score} size={58} stroke={5.5} animate={false} showMax={false} /></div>
              <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={() => open(sotd.id)}>
                <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 17, color: "var(--evida-deep-teal)" }}>{sotd.name}</div>
                <div style={{ marginTop: 5 }}><EBadge tone={sotd.level} dot>{sotd.status}</EBadge></div>
              </div>
              <button onClick={() => toggleFav(sotd.id)} aria-label="Merken" style={{ width: 40, height: 40, flex: "none", borderRadius: 12, border: "var(--border-subtle)", background: sotdFaved ? "var(--evida-soft-mist)" : "#fff", cursor: "pointer", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{sotdFaved ? <IcBookmarkFill size={19} /> : <IcBookmark size={19} />}</button>
            </div>
            <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: "14px 0 0" }}>{sotd.note}</p>
          </ECard>
        </div>
      </div>
    </div>
  );
}

// ---------- Library ----------
function LibraryScreen({ open, query, setQuery, favs, openFavorites }) {
  const [filter, setFilter] = React.useState("Alle");
  const filters = [["Alle", null], ["Gut belegt", "strong"], ["Begrenzt", "limited"], ["Nicht empfohlen", "weak"]];
  const list = SUPPS.filter(s =>
    (filter === "Alle" || s.level === filters.find(f => f[0] === filter)[1]) &&
    (s.name.toLowerCase().includes(query.toLowerCase()) || s.goals.join(" ").toLowerCase().includes(query.toLowerCase()))
  );
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Bibliothek" title="Supplements"
        right={<button onClick={openFavorites} aria-label="Favoriten" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)" }}><IcBookmark size={19} /></button>} />
      <div style={{ padding: "0 22px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#fff", border: "var(--border-subtle)", borderRadius: 999, padding: "0 16px", boxShadow: "var(--shadow-soft)", marginBottom: 14 }}>
          <span style={{ color: "var(--evida-graphite)" }}><IcSearch size={19} /></span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Suche nach Ziel, Evidenz oder Risiko"
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", padding: "13px 0", fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-mono-dark)" }} />
          {query && <button onClick={() => setQuery("")} aria-label="Löschen" style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--evida-graphite)", display: "inline-flex" }}><IcX size={17} /></button>}
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 8, overflowX: "auto", paddingBottom: 2 }}>
          {filters.map(([label]) => <ETag key={label} selected={filter === label} onClick={() => setFilter(label)}>{label}</ETag>)}
        </div>
        <ECard style={{ padding: "4px 18px" }}>
          {list.length ? list.map(s => (
            <SuppRow key={s.id} s={s} onClick={() => open(s.id)}
              trailing={favs[s.id] ? <span style={{ color: "var(--evida-deep-teal)", display: "inline-flex" }}><IcBookmarkFill size={18} /></span> : <EBadge tone={s.level} dot>{s.status}</EBadge>} />
          )) : <div style={{ padding: "28px 0", textAlign: "center", fontFamily: "var(--font-secondary)", color: "var(--evida-graphite)" }}>Keine Treffer.</div>}
        </ECard>
      </div>
    </div>
  );
}

// ---------- Detail ----------
function TrendChart({ data, color }) {
  const w = 280, h = 64, max = Math.max(...data), min = Math.min(...data) - 4;
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - ((v - min) / (max - min)) * h]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none">
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="var(--evida-data-blue-soft)" opacity="0.6" />
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="2.5" fill={color} />)}
    </svg>
  );
}

function Metric({ label, value, accent }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <span className="eyebrow">{label}</span>
      <span style={{ fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: 19, color: accent ? "var(--evida-positive)" : "var(--evida-deep-teal)" }}>{value}</span>
    </div>
  );
}

function DetailScreen({ id, onBack, added, toggleAdd }) {
  const s = getById(id);
  const tint = { strong: "var(--evida-positive-soft)", limited: "var(--evida-neutral-soft)", weak: "var(--evida-risk-soft)" }[s.level];
  const fg = { strong: "var(--evida-positive)", limited: "#9A7420", weak: "var(--evida-risk)" }[s.level];
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Supplement" title={s.name} onBack={onBack}
        right={<button onClick={toggleAdd} aria-label="Merken" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)" }}>{added ? <IcBookmarkFill size={19} /> : <IcBookmark size={19} />}</button>} />
      <div style={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: 16 }}>
        <ECard>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span style={{ width: 12, height: 12, borderRadius: "50%", background: fg, flex: "none" }} />
            <span style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 23, color: "var(--evida-deep-teal)", letterSpacing: "-0.02em" }}>{s.status}</span>
          </div>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 15, lineHeight: 1.55, color: "var(--evida-mono-dark)", margin: "0 0 14px" }}>{s.note}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {s.goals.map(g => <span key={g} style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--evida-graphite)", background: "var(--evida-soft-stone)", borderRadius: 8, padding: "3px 8px" }}>{g}</span>)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 14, borderTop: "var(--border-subtle)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--evida-graphite)" }}>Evidenz-Score</span>
            <span style={{ fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: 15, color: fg, background: "var(--evida-soft-mist)", borderRadius: 8, padding: "2px 10px", whiteSpace: "nowrap" }}>{s.score} / 100</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--evida-graphite)", marginLeft: "auto" }}>n = {s.studies}</span>
          </div>
        </ECard>

        <ECard>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 16, color: "var(--evida-deep-teal)", marginBottom: 16 }}>Was den Score stützt</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {s.factors.map(([l, v]) => <EBar key={l} label={l} value={v} />)}
          </div>
        </ECard>

        <ECard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 16, color: "var(--evida-deep-teal)" }}>Evidenz-Trend</div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--evida-graphite)" }}>6 Quartale</span>
          </div>
          <TrendChart data={s.trend} color="var(--evida-data-blue)" />
          <div style={{ display: "flex", gap: 28, marginTop: 16, paddingTop: 16, borderTop: "var(--border-subtle)" }}>
            <Metric label="Studien" value={`n = ${s.studies}`} />
            <Metric label="p-Wert" value={s.p} />
            <Metric label="Trend" value={`+${s.trend[s.trend.length-1] - s.trend[0]}`} accent />
          </div>
        </ECard>
      </div>
    </div>
  );
}

// (Mein Plan + Favoriten live in evida-plan.jsx — two distinct features.)

// ---------- Profil ----------
function ProfileScreen({ favCount, onOpenFavorites, onOpenPlan, user, onSignOut }) {
  const rows = [["Favoriten", IcBookmark, `${favCount}`, onOpenFavorites], ["Mein Plan", IcCompass, null, onOpenPlan], ["Datenschutz & Quellen", IcShield, null, null], ["Einstellungen", IcSliders, null, null]];
  const provider = user?.app_metadata?.provider;
  const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split("@")[0] || "Angemeldet";
  const providerLabel = provider === "google" ? "Angemeldet über Google" : user?.email || "Angemeldet";
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Konto" title="Profil" />
      <div style={{ padding: "0 22px" }}>
        <ECard style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "var(--evida-soft-mist)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)" }}><IcUser size={26} /></div>
          <div>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 17, color: "var(--evida-deep-teal)" }}>{displayName}</div>
            <div style={{ fontFamily: "var(--font-primary)", fontSize: 13.5, color: "var(--evida-graphite)" }}>{providerLabel}</div>
          </div>
        </ECard>
        <ECard style={{ padding: "4px 18px", marginBottom: 16 }}>
          {rows.map(([label, Ic, detail, action]) => (
            <div key={label} onClick={action || undefined} style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 0", borderBottom: "var(--border-subtle)", cursor: "pointer" }}>
              <span style={{ color: "var(--evida-deep-teal)" }}><Ic size={21} /></span>
              <span style={{ flex: 1, fontFamily: "var(--font-primary)", fontSize: 15.5, color: "var(--evida-mono-dark)" }}>{label}</span>
              {detail && <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--evida-graphite)" }}>{detail}</span>}
              <span style={{ color: "var(--evida-graphite)" }}><IcChevron size={18} /></span>
            </div>
          ))}
        </ECard>

        {/* Partner offers — lightweight surface */}
        <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--evida-graphite)", margin: "4px 2px 10px", letterSpacing: "-0.01em" }}>Partnerangebote</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[["Bluttest buchen", "Werte messen, Auswahl schärfen", IcDroplet, "https://prevent-app.com/"], ["Smartwatch entdecken", "Trends im Alltag verfolgen", IcWatch, null]].map(([t, d, Ic, href]) => {
            const card = (
              <ECard interactive style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--evida-soft-mist)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)", flex: "none" }}><Ic size={20} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--evida-deep-teal)" }}>{t}</div>
                  <div style={{ fontFamily: "var(--font-secondary)", fontSize: 12.5, color: "var(--evida-graphite)" }}>{d}</div>
                </div>
                <span style={{ color: "var(--evida-graphite)" }}><IcArrowUR size={18} /></span>
              </ECard>
            );
            return href
              ? <a key={t} href={href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>{card}</a>
              : <React.Fragment key={t}>{card}</React.Fragment>;
          })}
        </div>

        <button onClick={onSignOut} style={{ width: "100%", marginTop: 20, background: "transparent", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "13px 0", cursor: "pointer", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15, color: "var(--evida-risk)" }}>
          Abmelden
        </button>
      </div>
    </div>
  );
}

// ---------- Tab bar ----------
function TabBar({ tab, setTab, badge, authed }) {
  const tabs = [["home", "Start", IcHome, false], ["lib", "Bibliothek", IcLibrary, false], ["chat", "Assistent", IcSparkles, false], ["plan", "Plan", IcCalendar, true], ["profile", "Profil", IcUser, true]];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: TABBAR_H, paddingBottom: 22,
      background: "rgba(246,245,242,0.92)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", borderTop: "var(--border-subtle)",
      display: "flex", zIndex: 40 }}>
      {tabs.map(([id, label, Ic, gated]) => {
        const on = tab === id;
        const locked = gated && !authed;
        return (
          <button key={id} onClick={() => setTab(id)} style={{ flex: 1, border: "none", background: "transparent", cursor: "pointer",
            position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, paddingTop: 10,
            color: on ? "var(--evida-deep-teal)" : "var(--evida-graphite)" }}>
            <span style={{ position: "relative" }}>
              <Ic size={22} stroke={on ? 2 : 1.75} />
              {locked && <span style={{ position: "absolute", top: -4, right: -8, width: 15, height: 15, borderRadius: "50%", background: "var(--evida-soft-stone)", color: "var(--evida-graphite)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><IcLock size={9} /></span>}
              {id === "plan" && authed && badge > 0 && <span style={{ position: "absolute", top: -3, right: -8, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 999, background: "var(--evida-deep-teal)", color: "#fff", fontFamily: "var(--font-mono)", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>{badge}</span>}
            </span>
            <span style={{ fontFamily: "var(--font-primary)", fontSize: 10.5, fontWeight: on ? 600 : 500 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---------- App shell ----------
const GATED = { plan: "Melde dich an, um deinen persönlichen Plan zu nutzen.", profile: "Melde dich an, um dein Profil und gespeicherte Supplements zu sehen." };

function EvidaApp({ initialAuthed = false, initialTab = "home", initialFavs = [], initialPlan = null }) {
  const { authed, user, signOut } = useAuth();
  const userName = user?.user_metadata?.full_name?.split(" ")[0]
    || user?.user_metadata?.name?.split(" ")[0] || "";
  const [tab, setTabState] = React.useState(initialTab);
  const [goal, setGoal] = React.useState("Herz");
  const [query, setQuery] = React.useState("");
  const [detail, setDetail] = React.useState(null);
  const [favs, setFavs] = React.useState(() => Object.fromEntries(initialFavs.map(id => [id, true])));
  const [login, setLogin] = React.useState(null); // { reason, after }
  const [pendingAfter, setPendingAfter] = React.useState(null); // action to run once the session is live
  const [plan, setPlan] = React.useState(initialPlan); // anamnesis answers, or null
  const [planChecked, setPlanChecked] = React.useState({}); // taken-today map, shared Plan ↔ Home
  const [favNotes, setFavNotes] = React.useState({}); // personal note per favorite
  const [route, setRoute] = React.useState(null); // null | "favorites" | "anamnese"
  const favIds = Object.keys(favs).filter(k => favs[k]);
  const noteTimers = React.useRef({});
  const userRef = React.useRef(user); // always-current user for writes fired from deferred callbacks
  userRef.current = user;

  // Hydrate personal data from Supabase on login; clear it on logout. Favorites
  // are merged with any optimistic local state (e.g. a bookmark tapped just
  // before logging in) so the initial fetch doesn't clobber it.
  React.useEffect(() => {
    if (!user) { setFavs({}); setFavNotes({}); setPlan(null); setPlanChecked({}); return; }
    let active = true;
    fetchUserData(user.id).then(d => {
      if (!active) return;
      setFavs(prev => ({ ...d.favs, ...prev }));
      setFavNotes(d.favNotes); setPlan(d.plan); setPlanChecked(d.planChecked);
    });
    return () => { active = false; };
  }, [user?.id]);

  // Run a deferred post-login action (navigation or a queued favorite) only once
  // the session is actually live — avoids racing the auth-state update.
  React.useEffect(() => {
    if (authed && pendingAfter) { const a = pendingAfter; setPendingAfter(null); a(); }
  }, [authed, pendingAfter]);

  const open = (id) => setDetail(id);
  const doFav = (id) => {
    const u = userRef.current;
    const next = !favs[id];
    setFavs(f => ({ ...f, [id]: next }));
    if (u) (next ? addFavorite(u.id, id) : removeFavorite(u.id, id));
  };
  const removeFav = (id) => {
    setFavs(f => { const n = { ...f }; delete n[id]; return n; });
    setFavNotes(n => { const m = { ...n }; delete m[id]; return m; });
    if (user) removeFavorite(user.id, id);
  };
  // Optimistic local update + debounced write (notes change on every keystroke).
  const setNote = (id, val) => {
    setFavNotes(n => ({ ...n, [id]: val }));
    if (!user) return;
    clearTimeout(noteTimers.current[id]);
    noteTimers.current[id] = setTimeout(() => setFavoriteNote(user.id, id, val), 600);
  };
  // PlanView calls this with a functional updater; diff against current to persist the toggled item.
  const persistChecked = (updater) => {
    const next = typeof updater === "function" ? updater(planChecked) : updater;
    setPlanChecked(next);
    if (!user) return;
    new Set([...Object.keys(planChecked), ...Object.keys(next)]).forEach(id => {
      const before = !!planChecked[id], after = !!next[id];
      if (before !== after) setCheck(user.id, id, after);
    });
  };
  const completeAnamnese = (answers) => {
    setPlan(answers); setPlanChecked({}); setRoute(null); setTabState("plan");
    if (user) savePlan(user.id, answers);
  };

  // Anything personal requires login first.
  const requireAuth = (reason, after) => { if (!authed) { setLogin({ reason, after }); return; } after(); };

  const requestTab = (id) => {
    if (GATED[id] && !authed) { setLogin({ reason: GATED[id], after: () => { setRoute(null); setDetail(null); setTabState(id); } }); return; }
    setRoute(null); setDetail(null); setTabState(id);
  };
  const toggleFav = (id) => requireAuth("Melde dich an, um Supplements zu deinen Favoriten hinzuzufügen.", () => doFav(id));
  const openFavorites = () => requireAuth("Melde dich an, um deine Favoriten zu sehen.", () => { setDetail(null); setRoute("favorites"); });

  let screen;
  if (route === "anamnese") {
    screen = <AnamneseFlow initial={plan || {}} favIds={favIds} onCancel={() => setRoute(null)}
      onComplete={completeAnamnese} />;
  } else if (route === "favorites") {
    screen = <FavoritesScreen favIds={favIds} open={open} removeFav={removeFav} addFav={doFav} onBack={() => setRoute(null)} notes={favNotes} setNote={setNote} />;
  } else if (detail) {
    screen = <DetailScreen id={detail} onBack={() => setDetail(null)} added={authed && !!favs[detail]} toggleAdd={() => toggleFav(detail)} />;
  } else if (tab === "home") {
    screen = <HomeScreen open={open} openChat={() => setTabState("chat")} openFavorites={openFavorites} goToPlan={() => requestTab("plan")} goToLib={() => setTabState("lib")} plan={authed ? plan : null} favs={authed ? favs : {}} toggleFav={toggleFav} authed={authed} userName={userName} planChecked={authed ? planChecked : {}} />;
  } else if (tab === "lib") {
    screen = <LibraryScreen open={open} query={query} setQuery={setQuery} favs={authed ? favs : {}} openFavorites={openFavorites} />;
  } else if (tab === "chat") {
    screen = <ChatScreen open={open} />;
  } else if (tab === "plan") {
    screen = plan
      ? <PlanView answers={plan} onEdit={() => setRoute("anamnese")} open={open} checked={planChecked} setChecked={persistChecked} />
      : <PlanIntro onStart={() => setRoute("anamnese")} />;
  } else {
    screen = <ProfileScreen favCount={favIds.length} onOpenFavorites={openFavorites} onOpenPlan={() => requestTab("plan")} user={user} onSignOut={signOut} />;
  }

  const chromeless = route !== null || detail;
  return (
    <div style={{ position: "relative", height: "100%", background: "var(--evida-off-white)", overflow: "hidden" }}>
      <div style={{ height: "100%", overflow: "auto" }}>{screen}</div>
      {!chromeless && <TabBar tab={tab} setTab={requestTab} badge={favIds.length} authed={authed} />}
      {login && (
        <div style={{ position: "absolute", inset: 0, zIndex: 80 }}>
          <SignInScreen reason={login.reason}
            onClose={() => setLogin(null)}
            onSuccess={() => { const a = login.after; setLogin(null); setPendingAfter(() => a); }} />
        </div>
      )}
    </div>
  );
}

Object.assign(window, { EvidaApp, SignInScreen, HomeScreen, LibraryScreen, DetailScreen, ProfileScreen, TabBar, Header, SuppRow, TrendChart, Metric, InfoNote, PAGE_TOP, TABBAR_H });
