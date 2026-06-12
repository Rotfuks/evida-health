/* Evida App — screens & shell. Self-contained click-through. */

const SUPPS = [
  { id: "omega3", name: "Omega-3", score: 82, level: "strong", goals: ["Herz", "Entzündungsbalance", "Gehirn"], status: "Gut belegt",
    factors: [["Studienqualität", 84], ["Konsistenz", 79], ["Studiendesign", 71], ["Relevanz", 88]],
    studies: 128, p: "0.028", trend: [62, 66, 70, 74, 78, 82], note: "Konsistente Studienlage für Herz und Entzündungsbalance. Auf Qualität und Dosierung achten." },
  { id: "vitd", name: "Vitamin D", score: 76, level: "strong", goals: ["Immunsystem", "Knochen"], status: "Gut belegt",
    factors: [["Studienqualität", 78], ["Konsistenz", 74], ["Studiendesign", 70], ["Relevanz", 80]],
    studies: 211, p: "0.011", trend: [58, 64, 68, 70, 73, 76], note: "Besonders relevant bei nachgewiesenem Mangel." },
  { id: "mag", name: "Magnesium", score: 71, level: "strong", goals: ["Muskeln", "Nerven", "Energie"], status: "Gut belegt",
    factors: [["Studienqualität", 73], ["Konsistenz", 68], ["Studiendesign", 64], ["Relevanz", 78]],
    studies: 96, p: "0.034", trend: [55, 58, 62, 65, 69, 71], note: "Teilweise belegt für Muskel- und Nervenfunktion." },
  { id: "krea", name: "Kreatin", score: 84, level: "strong", goals: ["Muskelkraft", "Kognition"], status: "Gut belegt",
    factors: [["Studienqualität", 88], ["Konsistenz", 85], ["Studiendesign", 80], ["Relevanz", 82]],
    studies: 154, p: "0.004", trend: [70, 74, 78, 80, 82, 84], note: "Eines der am besten untersuchten Supplemente." },
  { id: "zink", name: "Zink", score: 64, level: "limited", goals: ["Immunsystem"], status: "Begrenzte Evidenz",
    factors: [["Studienqualität", 66], ["Konsistenz", 58], ["Studiendesign", 60], ["Relevanz", 70]],
    studies: 74, p: "0.062", trend: [60, 61, 63, 62, 64, 64], note: "Kurzfristig sinnvoll, Langzeitnutzen weniger klar." },
  { id: "ashwa", name: "Ashwagandha", score: 48, level: "limited", goals: ["Stress", "Schlaf"], status: "Begrenzte Evidenz",
    factors: [["Studienqualität", 50], ["Konsistenz", 44], ["Studiendesign", 42], ["Relevanz", 56]],
    studies: 38, p: "0.091", trend: [40, 43, 45, 46, 47, 48], note: "Die Studienlage ist begrenzt. Vorsichtige Einordnung empfohlen." },
  { id: "koll", name: "Kollagen", score: 31, level: "weak", goals: ["Haut", "Gelenke"], status: "Nicht empfohlen",
    factors: [["Studienqualität", 34], ["Konsistenz", 26], ["Studiendesign", 28], ["Relevanz", 36]],
    studies: 22, p: "0.180", trend: [33, 32, 31, 31, 30, 31], note: "Nicht empfohlen, da Nutzen und Studienlage derzeit nicht ausreichend belastbar sind." },
];

const GOALS = ["Herz", "Schlaf", "Immunsystem", "Energie", "Stress", "Muskeln", "Gehirn", "Knochen"];

const PAGE_TOP = 58;   // clear status bar
const TABBAR_H = 88;   // tab bar + home indicator

function SuppRow({ s, onClick }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", cursor: "pointer", borderBottom: "var(--border-subtle)" }}>
      <EScoreRing value={s.score} size={52} stroke={5} animate={false} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: window.ET.fUI, fontWeight: 600, fontSize: 16, color: "var(--evida-deep-teal)" }}>{s.name}</div>
        <div style={{ fontFamily: window.ET.fUI, fontSize: 13, color: "var(--evida-graphite)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.goals.join(" · ")}</div>
      </div>
      <EBadge tone={s.level} dot>{s.status}</EBadge>
      <span style={{ color: "var(--evida-graphite)", display: "inline-flex" }}><IcChevron size={18} /></span>
    </div>
  );
}

function Header({ title, sub, onBack, right }) {
  return (
    <div style={{ padding: `${PAGE_TOP}px 22px 14px`, background: "var(--evida-off-white)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 40 }}>
        {onBack && (
          <button onClick={onBack} aria-label="Zurück" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)" }}>
            <IcChevronL size={20} />
          </button>
        )}
        <div style={{ flex: 1 }}>
          {sub && <div className="eyebrow" style={{ marginBottom: 2 }}>{sub}</div>}
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 26, color: "var(--evida-deep-teal)", letterSpacing: "-0.02em", lineHeight: 1.1 }}>{title}</div>
        </div>
        {right}
      </div>
    </div>
  );
}

// ---------- Home ----------
function HomeScreen({ goal, setGoal, open }) {
  const matches = SUPPS.filter(s => s.goals.some(g => g.toLowerCase().includes(goal.toLowerCase())) || ["Herz","Gehirn","Energie"].includes(goal))
    .slice(0, 4);
  const list = (matches.length ? matches : SUPPS.slice(0, 4));
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Guten Morgen" title="Wähle dein Ziel"
        right={<img src="../../assets/evida-icon-mark.svg" alt="Evida" style={{ width: 32, height: 32 }} />} />
      <div style={{ padding: "0 22px" }}>
        <p style={{ fontFamily: "var(--font-secondary)", fontSize: 15.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: "0 0 16px" }}>
          Wähle dein Ziel und erhalte eine erste evidenzbasierte Orientierung.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 26 }}>
          {GOALS.map(g => <ETag key={g} selected={goal === g} onClick={() => setGoal(g)}>{g}</ETag>)}
        </div>

        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 4 }}>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 18, color: "var(--evida-deep-teal)" }}>Top Befunde</div>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--evida-graphite)" }}>Ziel: {goal}</span>
        </div>
        <ECard style={{ padding: "4px 18px" }}>
          {list.map(s => <SuppRow key={s.id} s={s} onClick={() => open(s.id)} />)}
        </ECard>

        <div style={{ marginTop: 18, padding: "16px 18px", background: "var(--evida-soft-mist)", borderRadius: "var(--radius-lg)", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <span style={{ color: "var(--evida-deep-teal)", marginTop: 1 }}><IcInfo size={20} /></span>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: 0 }}>
            Der Evidenz-Score fasst Studienqualität, Konsistenz und Zielbezug zusammen — er ersetzt keine ärztliche Beratung.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------- Library ----------
function LibraryScreen({ open, query, setQuery }) {
  const [filter, setFilter] = React.useState("Alle");
  const filters = [["Alle", null], ["Gut belegt", "strong"], ["Begrenzt", "limited"], ["Nicht empfohlen", "weak"]];
  const list = SUPPS.filter(s =>
    (filter === "Alle" || s.level === filters.find(f => f[0] === filter)[1]) &&
    (s.name.toLowerCase().includes(query.toLowerCase()) || s.goals.join(" ").toLowerCase().includes(query.toLowerCase()))
  );
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Bibliothek" title="Supplements" />
      <div style={{ padding: "0 22px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#fff", border: "var(--border-subtle)", borderRadius: 999, padding: "0 16px", boxShadow: "var(--shadow-soft)", marginBottom: 14 }}>
          <span style={{ color: "var(--evida-graphite)" }}><IcSearch size={19} /></span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Suche nach Ziel, Evidenz oder Risiko"
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", padding: "13px 0", fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-mono-dark)" }} />
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 8, overflowX: "auto", paddingBottom: 2 }}>
          {filters.map(([label]) => <ETag key={label} selected={filter === label} onClick={() => setFilter(label)}>{label}</ETag>)}
        </div>
        <ECard style={{ padding: "4px 18px" }}>
          {list.length ? list.map(s => <SuppRow key={s.id} s={s} onClick={() => open(s.id)} />)
            : <div style={{ padding: "28px 0", textAlign: "center", fontFamily: "var(--font-secondary)", color: "var(--evida-graphite)" }}>Keine Treffer.</div>}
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

function DetailScreen({ id, onBack, added, toggleAdd }) {
  const s = SUPPS.find(x => x.id === id);
  const tint = { strong: "var(--evida-positive-soft)", limited: "var(--evida-neutral-soft)", weak: "var(--evida-risk-soft)" }[s.level];
  const fg = { strong: "var(--evida-positive)", limited: "#9A7420", weak: "var(--evida-risk)" }[s.level];
  return (
    <div style={{ paddingBottom: TABBAR_H + 70 }}>
      <Header sub="Supplement" title={s.name} onBack={onBack}
        right={<button aria-label="Merken" style={{ width: 38, height: 38, borderRadius: 12, border: "var(--border-subtle)", background: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--evida-deep-teal)" }}><IcBookmark size={19} /></button>} />
      <div style={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Score hero */}
        <ECard style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <EScoreRing value={s.score} size={104} stroke={9} />
          <div style={{ flex: 1 }}>
            <EBadge tone={s.level} dot>{s.status}</EBadge>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              {s.goals.map(g => <span key={g} style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--evida-graphite)", background: "var(--evida-soft-stone)", borderRadius: 8, padding: "3px 8px" }}>{g}</span>)}
            </div>
          </div>
        </ECard>

        {/* Verdict */}
        <div style={{ display: "flex", gap: 12, padding: "14px 16px", background: tint, borderRadius: "var(--radius-md)" }}>
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: fg, marginTop: 6, flex: "none" }} />
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: 0 }}>{s.note}</p>
        </div>

        {/* Factors */}
        <ECard>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 16, color: "var(--evida-deep-teal)", marginBottom: 16 }}>Evidenz-Faktoren</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {s.factors.map(([l, v]) => <EBar key={l} label={l} value={v} />)}
          </div>
        </ECard>

        {/* Trend + metrics */}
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

      {/* Sticky CTA */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: TABBAR_H - 8, padding: "12px 22px 14px", background: "linear-gradient(to top, var(--evida-off-white) 70%, transparent)" }}>
        <EBtn fullWidth size="lg" variant={added ? "secondary" : "primary"} onClick={toggleAdd}
          iconRight={added ? <IcCheck size={20} /> : <IcPlus size={20} />}>
          {added ? "Zur Auswahl hinzugefügt" : "Zur Auswahl hinzufügen"}
        </EBtn>
      </div>
    </div>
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

// ---------- Tab bar ----------
function TabBar({ tab, setTab }) {
  const tabs = [["home", "Start", IcHome], ["lib", "Bibliothek", IcLibrary], ["goals", "Ziele", IcCompass], ["profile", "Profil", IcUser]];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: TABBAR_H, paddingBottom: 22,
      background: "rgba(246,245,242,0.92)", backdropFilter: "blur(12px)", borderTop: "var(--border-subtle)",
      display: "flex", zIndex: 40 }}>
      {tabs.map(([id, label, Ic]) => {
        const on = tab === id;
        return (
          <button key={id} onClick={() => setTab(id)} style={{ flex: 1, border: "none", background: "transparent", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, paddingTop: 10,
            color: on ? "var(--evida-deep-teal)" : "var(--evida-graphite)" }}>
            <Ic size={23} stroke={on ? 2 : 1.75} />
            <span style={{ fontFamily: "var(--font-primary)", fontSize: 11, fontWeight: on ? 600 : 500 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---------- App shell ----------
function EvidaApp() {
  const [tab, setTab] = React.useState("home");
  const [goal, setGoal] = React.useState("Herz");
  const [query, setQuery] = React.useState("");
  const [detail, setDetail] = React.useState(null);
  const [added, setAdded] = React.useState({});
  const open = (id) => setDetail(id);

  let screen;
  if (detail) {
    screen = <DetailScreen id={detail} onBack={() => setDetail(null)} added={!!added[detail]} toggleAdd={() => setAdded(a => ({ ...a, [detail]: !a[detail] }))} />;
  } else if (tab === "home") {
    screen = <HomeScreen goal={goal} setGoal={setGoal} open={open} />;
  } else if (tab === "lib") {
    screen = <LibraryScreen open={open} query={query} setQuery={setQuery} />;
  } else if (tab === "goals") {
    screen = <GoalsScreen goal={goal} setGoal={g => { setGoal(g); setTab("home"); }} />;
  } else {
    screen = <ProfileScreen />;
  }

  return (
    <div style={{ position: "relative", height: "100%", background: "var(--evida-off-white)" }}>
      <div style={{ height: "100%", overflow: "auto" }}>{screen}</div>
      {!detail && <TabBar tab={tab} setTab={setTab} />}
    </div>
  );
}

function GoalsScreen({ goal, setGoal }) {
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Orientierung" title="Deine Ziele" />
      <div style={{ padding: "0 22px" }}>
        <p style={{ fontFamily: "var(--font-secondary)", fontSize: 15.5, lineHeight: 1.5, color: "var(--evida-mono-dark)", margin: "0 0 18px" }}>
          Wähle ein Ziel, um passende, evidenzbasierte Befunde zu sehen.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {GOALS.map(g => (
            <div key={g} onClick={() => setGoal(g)} style={{ cursor: "pointer", padding: "20px 18px", borderRadius: "var(--radius-lg)",
              background: goal === g ? "var(--evida-deep-teal)" : "#fff", border: goal === g ? "1px solid transparent" : "var(--border-subtle)",
              boxShadow: "var(--shadow-soft)", display: "flex", flexDirection: "column", gap: 14, minHeight: 88, justifyContent: "space-between" }}>
              <span style={{ color: goal === g ? "var(--evida-sage)" : "var(--evida-deep-teal)" }}><IcCompass size={22} /></span>
              <span style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 17, color: goal === g ? "#fff" : "var(--evida-deep-teal)" }}>{g}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileScreen() {
  const rows = [["Mein Profil", IcUser], ["Datenschutz & Quellen", IcShield], ["Einstellungen", IcSliders], ["Gemerkte Supplements", IcBookmark]];
  return (
    <div style={{ paddingBottom: TABBAR_H }}>
      <Header sub="Konto" title="Profil" />
      <div style={{ padding: "0 22px" }}>
        <ECard style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "var(--evida-soft-mist)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--evida-deep-teal)" }}><IcUser size={26} /></div>
          <div>
            <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 17, color: "var(--evida-deep-teal)" }}>Lena M.</div>
            <div style={{ fontFamily: "var(--font-primary)", fontSize: 13.5, color: "var(--evida-graphite)" }}>Ziel: Herz · Energie</div>
          </div>
        </ECard>
        <ECard style={{ padding: "4px 18px" }}>
          {rows.map(([label, Ic]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 0", borderBottom: "var(--border-subtle)", cursor: "pointer" }}>
              <span style={{ color: "var(--evida-deep-teal)" }}><Ic size={21} /></span>
              <span style={{ flex: 1, fontFamily: "var(--font-primary)", fontSize: 15.5, color: "var(--evida-mono-dark)" }}>{label}</span>
              <span style={{ color: "var(--evida-graphite)" }}><IcChevron size={18} /></span>
            </div>
          ))}
        </ECard>
      </div>
    </div>
  );
}

Object.assign(window, { EvidaApp });
