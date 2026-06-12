/* Evida App kit — local primitives + monoline icons (Lucide-style).
   Mirrors the design-system components using the same tokens, but self-contained
   so the kit renders standalone (preview, DS tab, and as a downloadable skill). */

// ---- Monoline icons (Lucide spec: 1.75 stroke, round caps) ----
const Icon = ({ d, size = 22, stroke = 1.75, fill = "none", children, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor"
    strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {children || <path d={d} />}
  </svg>
);
const IcSearch = (p) => <Icon {...p}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></Icon>;
const IcHome = (p) => <Icon {...p}><path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></Icon>;
const IcLibrary = (p) => <Icon {...p}><path d="M4 5h12v16H4z"/><path d="M8 5V3"/><path d="M12 5V3"/><path d="m17 7 3 .8-3.5 13-2.9-.8"/></Icon>;
const IcCompass = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></Icon>;
const IcUser = (p) => <Icon {...p}><circle cx="12" cy="8" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></Icon>;
const IcChevron = (p) => <Icon {...p}><path d="m9 6 6 6-6 6"/></Icon>;
const IcChevronL = (p) => <Icon {...p}><path d="m15 6-6 6 6 6"/></Icon>;
const IcShield = (p) => <Icon {...p}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/></Icon>;
const IcBookmark = (p) => <Icon {...p}><path d="M6 4h12v17l-6-4-6 4z"/></Icon>;
const IcSliders = (p) => <Icon {...p}><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/></Icon>;
const IcCheck = (p) => <Icon {...p}><path d="m5 12 5 5L20 6"/></Icon>;
const IcInfo = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/></Icon>;
const IcPlus = (p) => <Icon {...p}><path d="M12 5v14M5 12h14"/></Icon>;

// ---- Tokens (resolved from CSS vars at runtime via var()) ----
const T = {
  teal: "var(--evida-deep-teal)", dark: "var(--evida-dark-green)", sage: "var(--evida-sage)",
  off: "var(--evida-off-white)", stone: "var(--evida-soft-stone)", mist: "var(--evida-soft-mist)",
  graphite: "var(--evida-graphite)", body: "var(--evida-mono-dark)",
  pos: "var(--evida-positive)", neu: "var(--evida-neutral)", risk: "var(--evida-risk)",
  fUI: "var(--font-primary)", fBody: "var(--font-secondary)", fMono: "var(--font-mono)",
};

function EBtn({ children, variant = "primary", size = "md", fullWidth, onClick, iconRight, style = {} }) {
  const sz = { sm: "9px 14px", md: "13px 18px", lg: "15px 22px" }[size];
  const fs = { sm: 14, md: 15, lg: 16 }[size];
  const vstyle = {
    primary: { background: T.teal, color: "#fff", border: "1px solid transparent", boxShadow: "var(--shadow-soft)" },
    secondary: { background: "#fff", color: T.teal, border: "var(--border-subtle)" },
    ghost: { background: "transparent", color: T.teal, border: "1px solid transparent" },
  }[variant];
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
      width: fullWidth ? "100%" : "auto", padding: sz, fontFamily: T.fUI, fontWeight: 600,
      fontSize: fs, borderRadius: "var(--radius-md)", cursor: "pointer",
      transition: "background var(--duration-base) var(--ease-out), transform var(--duration-fast)",
      ...vstyle, ...style,
    }}
    onMouseDown={e => e.currentTarget.style.transform = "scale(0.98)"}
    onMouseUp={e => e.currentTarget.style.transform = "none"}
    onMouseLeave={e => e.currentTarget.style.transform = "none"}>
      {children}{iconRight}
    </button>
  );
}

function EBadge({ children, tone = "strong", dot }) {
  const map = {
    strong: { bg: "var(--evida-positive-soft)", fg: T.pos },
    limited: { bg: "var(--evida-neutral-soft)", fg: "#9A7420" },
    weak: { bg: "var(--evida-risk-soft)", fg: T.risk },
    info: { bg: T.mist, fg: T.teal }, neutral: { bg: T.stone, fg: T.graphite },
  }[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", whiteSpace: "nowrap",
      borderRadius: 999, background: map.bg, color: map.fg, fontFamily: T.fUI, fontWeight: 600, fontSize: 12.5 }}>
      {dot && <span style={{ width: 7, height: 7, borderRadius: "50%", background: map.fg, flex: "none" }} />}{children}
    </span>
  );
}

function ETag({ children, selected, onClick }) {
  return (
    <span onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 15px",
      borderRadius: 999, fontFamily: T.fUI, fontWeight: 500, fontSize: 14, cursor: "pointer", userSelect: "none",
      transition: "all var(--duration-base) var(--ease-out)",
      background: selected ? T.mist : "#fff", color: selected ? T.teal : T.graphite,
      border: selected ? `1px solid ${T.sage}` : "var(--border-subtle)" }}>
      {children}
    </span>
  );
}

function EScoreRing({ value = 0, max = 100, size = 96, stroke = 8, level, animate = true }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const lvl = level || (pct >= 0.66 ? "strong" : pct >= 0.4 ? "limited" : "weak");
  const color = { strong: T.pos, limited: T.neu, weak: T.risk }[lvl];
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const [shown, setShown] = React.useState(animate ? 0 : pct);
  React.useEffect(() => { const id = requestAnimationFrame(() => setShown(pct)); return () => cancelAnimationFrame(id); }, [pct]);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.mist} strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown)} style={{ transition: "stroke-dashoffset 900ms var(--ease-out)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: T.fMono, fontWeight: 500, fontSize: size * 0.34, lineHeight: 1, color: T.teal }}>{Math.round(value)}</span>
        <span style={{ fontFamily: T.fMono, fontSize: size * 0.12, color: T.graphite }}>/ {max}</span>
      </div>
    </div>
  );
}

function EBar({ label, value, max = 100, level }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const lvl = level || (pct >= 0.66 ? "strong" : pct >= 0.4 ? "limited" : "weak");
  const color = { strong: T.pos, limited: T.neu, weak: T.risk, data: "var(--evida-data-blue)" }[lvl];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: T.fUI, fontSize: 14, color: T.body }}>{label}</span>
        <span style={{ fontFamily: T.fMono, fontSize: 13, color: T.graphite }}>{Math.round(value)}</span>
      </div>
      <div style={{ height: 8, borderRadius: 999, background: T.mist, overflow: "hidden" }}>
        <div style={{ width: `${pct*100}%`, height: "100%", borderRadius: 999, background: color, transition: "width 800ms var(--ease-out)" }} />
      </div>
    </div>
  );
}

function ECard({ children, onClick, style = {}, interactive }) {
  return (
    <div onClick={onClick} style={{ background: "#fff", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)",
      boxShadow: "var(--shadow-soft)", padding: "var(--space-lg)", cursor: interactive ? "pointer" : "default", ...style }}>
      {children}
    </div>
  );
}

Object.assign(window, {
  EvIcon: Icon, IcSearch, IcHome, IcLibrary, IcCompass, IcUser, IcChevron, IcChevronL,
  IcShield, IcBookmark, IcSliders, IcCheck, IcInfo, IcPlus,
  ET: T, EBtn, EBadge, ETag, EScoreRing, EBar, ECard,
});
