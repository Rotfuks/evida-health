import React from "react";

/* Evida App — kit primitives + monoline icons (Lucide-style, 1.75 stroke, round caps).
   Extended from the design-system app kit; self-contained so the canvas renders standalone. */

// ---- Monoline icon factory ----
const Icon = ({ size = 22, stroke = 1.75, fill = "none", children, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor"
    strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {children}
  </svg>
);
const IcSearch   = (p) => <Icon {...p}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></Icon>;
const IcHome     = (p) => <Icon {...p}><path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></Icon>;
const IcLibrary  = (p) => <Icon {...p}><path d="M4 5h12v16H4z"/><path d="M8 5V3"/><path d="M12 5V3"/><path d="m17 7 3 .8-3.5 13-2.9-.8"/></Icon>;
const IcCompass  = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></Icon>;
const IcUser     = (p) => <Icon {...p}><circle cx="12" cy="8" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></Icon>;
const IcChevron  = (p) => <Icon {...p}><path d="m9 6 6 6-6 6"/></Icon>;
const IcChevronL = (p) => <Icon {...p}><path d="m15 6-6 6 6 6"/></Icon>;
const IcChevronD = (p) => <Icon {...p}><path d="m6 9 6 6 6-6"/></Icon>;
const IcShield   = (p) => <Icon {...p}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/></Icon>;
const IcBookmark = (p) => <Icon {...p}><path d="M6 4h12v17l-6-4-6 4z"/></Icon>;
const IcBookmarkFill = (p) => <Icon {...p} fill="currentColor"><path d="M6 4h12v17l-6-4-6 4z"/></Icon>;
const IcSliders  = (p) => <Icon {...p}><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/></Icon>;
const IcCheck    = (p) => <Icon {...p}><path d="m5 12 5 5L20 6"/></Icon>;
const IcInfo     = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/></Icon>;
const IcPlus     = (p) => <Icon {...p}><path d="M12 5v14M5 12h14"/></Icon>;
const IcX        = (p) => <Icon {...p}><path d="M6 6l12 12M18 6 6 18"/></Icon>;
const IcSparkles = (p) => <Icon {...p}><path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5 10.2 7.7z"/><path d="M19 14l.7 1.8L21.5 16.5l-1.8.7L19 19l-.7-1.8L16.5 16.5l1.8-.7z"/></Icon>;
const IcCalendar = (p) => <Icon {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></Icon>;
const IcClock    = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>;
const IcSunrise  = (p) => <Icon {...p}><path d="M12 3v3M5.5 8.5 7 10M18.5 8.5 17 10M3 16h4M17 16h4M2 20h20"/><path d="M8 16a4 4 0 0 1 8 0"/></Icon>;
const IcSun      = (p) => <Icon {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></Icon>;
const IcMoon     = (p) => <Icon {...p}><path d="M20 14.5A8 8 0 1 1 9.5 4 6.2 6.2 0 0 0 20 14.5z"/></Icon>;
const IcTrash    = (p) => <Icon {...p}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></Icon>;
const IcArrowUR  = (p) => <Icon {...p}><path d="M7 17 17 7M8 7h9v9"/></Icon>;
const IcDroplet  = (p) => <Icon {...p}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></Icon>;
const IcWatch    = (p) => <Icon {...p}><rect x="7" y="7" width="10" height="10" rx="3"/><path d="M9 7l.5-3h5l.5 3M9 17l.5 3h5l.5-3"/></Icon>;
const IcLock     = (p) => <Icon {...p}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></Icon>;
const IcFilter   = (p) => <Icon {...p}><path d="M3 5h18l-7 8v6l-4-2v-4z"/></Icon>;
const IcTarget   = (p) => <Icon {...p}><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></Icon>;
const IcPill     = (p) => <Icon {...p}><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/></Icon>;
const IcChart    = (p) => <Icon {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></Icon>;
const IcLeaf     = (p) => <Icon {...p}><path d="M4 20c0-8 6-14 16-14 0 10-6 14-14 14H4z"/><path d="M4 20c2-6 6-9 10-10"/></Icon>;
const IcArrowR   = (p) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6"/></Icon>;
const IcEdit     = (p) => <Icon {...p}><path d="M4 20h4L18.5 9.5l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></Icon>;
const IcActivity = (p) => <Icon {...p}><path d="M3 12h4l3 8 4-16 3 8h4"/></Icon>;
const IcUtensils = (p) => <Icon {...p}><path d="M5 3v7a2 2 0 0 0 4 0V3M7 11v10"/><path d="M16 3c-1.5 0-3 1.5-3 4s1.5 4 3 4m0-8v18"/></Icon>;
const IcCheckCircle = (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5L16 9"/></Icon>;

// brand glyphs (multicolor — keep their own fills)
const GoogleG = ({ size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.2z"/>
    <path fill="#34A853" d="M12 22c2.7 0 4.9-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/>
    <path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9z"/>
    <path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.8-2.8A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6.1 12 6.1z"/>
  </svg>
);
const AppleLogo = ({ size = 19, color = "#1a1a1a" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
    <path d="M16.4 12.8c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2-.1 1.6-.7 3-.7 1.4 0 1.8.7 3 .7 1.2 0 2-1.1 2.8-2.2.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.9zM14.2 5.9c.6-.8 1-1.9.9-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-.9 2.9 1 .1 2-.5 2.7-1.3z"/>
  </svg>
);

// ---- Token shorthands ----
const T = {
  teal: "var(--evida-deep-teal)", dark: "var(--evida-dark-green)", sage: "var(--evida-sage)",
  off: "var(--evida-off-white)", stone: "var(--evida-soft-stone)", mist: "var(--evida-soft-mist)",
  graphite: "var(--evida-graphite)", body: "var(--evida-mono-dark)",
  pos: "var(--evida-positive)", neu: "var(--evida-neutral)", risk: "var(--evida-risk)", data: "var(--evida-data-blue)",
  fUI: "var(--font-primary)", fBody: "var(--font-secondary)", fMono: "var(--font-mono)",
};

function EBtn({ children, variant = "primary", size = "md", fullWidth, onClick, iconLeft, iconRight, style = {} }) {
  const sz = { sm: "9px 14px", md: "13px 18px", lg: "15px 22px" }[size];
  const fs = { sm: 14, md: 15, lg: 16 }[size];
  const vstyle = {
    primary: { background: T.teal, color: "#fff", border: "1px solid transparent", boxShadow: "var(--shadow-soft)" },
    secondary: { background: "#fff", color: T.teal, border: "var(--border-subtle)" },
    ghost: { background: "transparent", color: T.teal, border: "1px solid transparent" },
    light: { background: "#fff", color: T.body, border: "var(--border-subtle)", boxShadow: "var(--shadow-soft)" },
  }[variant];
  return (
    <button onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9,
      width: fullWidth ? "100%" : "auto", padding: sz, fontFamily: T.fUI, fontWeight: 600,
      fontSize: fs, borderRadius: "var(--radius-md)", cursor: "pointer",
      transition: "background var(--duration-base) var(--ease-out), transform var(--duration-fast)",
      ...vstyle, ...style,
    }}
    onMouseDown={e => e.currentTarget.style.transform = "scale(0.985)"}
    onMouseUp={e => e.currentTarget.style.transform = "none"}
    onMouseLeave={e => e.currentTarget.style.transform = "none"}>
      {iconLeft}{children}{iconRight}
    </button>
  );
}

function EBadge({ children, tone = "strong", dot, style = {} }) {
  const map = {
    strong: { bg: "var(--evida-positive-soft)", fg: T.pos },
    limited: { bg: "var(--evida-neutral-soft)", fg: "#9A7420" },
    weak: { bg: "var(--evida-risk-soft)", fg: T.risk },
    info: { bg: T.mist, fg: T.teal }, neutral: { bg: T.stone, fg: T.graphite },
    data: { bg: "var(--evida-data-blue-soft)", fg: T.data },
  }[tone];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", whiteSpace: "nowrap",
      borderRadius: 999, background: map.bg, color: map.fg, fontFamily: T.fUI, fontWeight: 600, fontSize: 12.5, ...style }}>
      {dot && <span style={{ width: 7, height: 7, borderRadius: "50%", background: map.fg, flex: "none" }} />}{children}
    </span>
  );
}

function ETag({ children, selected, onClick, style = {} }) {
  return (
    <span onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 15px",
      borderRadius: 999, fontFamily: T.fUI, fontWeight: 500, fontSize: 14, cursor: "pointer", userSelect: "none",
      transition: "all var(--duration-base) var(--ease-out)", whiteSpace: "nowrap",
      background: selected ? T.mist : "#fff", color: selected ? T.teal : T.graphite,
      border: selected ? `1px solid ${T.sage}` : "var(--border-subtle)", ...style }}>
      {children}
    </span>
  );
}

function EScoreRing({ value = 0, max = 100, size = 96, stroke = 8, level, animate = true, showMax = true }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const lvl = level || (pct >= 0.66 ? "strong" : pct >= 0.4 ? "limited" : "weak");
  const color = { strong: T.pos, limited: T.neu, weak: T.risk }[lvl];
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const [shown, setShown] = React.useState(animate ? 0 : pct);
  React.useEffect(() => { const id = requestAnimationFrame(() => setShown(pct)); return () => cancelAnimationFrame(id); }, [pct]);
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.mist} strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - shown)} style={{ transition: "stroke-dashoffset 900ms var(--ease-out)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: T.fMono, fontWeight: 500, fontSize: size * 0.34, lineHeight: 1, color: T.teal }}>{Math.round(value)}</span>
        {showMax && <span style={{ fontFamily: T.fMono, fontSize: size * 0.12, color: T.graphite }}>/ {max}</span>}
      </div>
    </div>
  );
}

function EBar({ label, value, max = 100, level, mono = true }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const lvl = level || (pct >= 0.66 ? "strong" : pct >= 0.4 ? "limited" : "weak");
  const color = { strong: T.pos, limited: T.neu, weak: T.risk, data: T.data }[lvl];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: T.fUI, fontSize: 14, color: T.body }}>{label}</span>
        {mono && <span style={{ fontFamily: T.fMono, fontSize: 13, color: T.graphite }}>{Math.round(value)}</span>}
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
  EvIcon: Icon, IcSearch, IcHome, IcLibrary, IcCompass, IcUser, IcChevron, IcChevronL, IcChevronD,
  IcShield, IcBookmark, IcBookmarkFill, IcSliders, IcCheck, IcInfo, IcPlus, IcX, IcSparkles, IcCalendar,
  IcClock, IcSunrise, IcSun, IcMoon, IcTrash, IcArrowUR, IcDroplet, IcWatch, IcLock, IcFilter, IcTarget,
  IcPill, IcChart, IcLeaf, IcArrowR, IcEdit, IcActivity, IcUtensils, IcCheckCircle, GoogleG, AppleLogo,
  ET: T, EBtn, EBadge, ETag, EScoreRing, EBar, ECard,
});
