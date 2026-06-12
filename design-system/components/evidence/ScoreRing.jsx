import React from "react";

/**
 * Evida ScoreRing — the signature evidence-score visualization.
 * A monoline ring that sweeps to the score value, with the number set in
 * IBM Plex Mono at the center. Color derives from the evidence level.
 */
export function ScoreRing({
  value = 0,
  max = 100,
  size = 96,
  stroke = 8,
  level,
  label = null,
  animate = true,
  style = {},
}) {
  const pct = Math.max(0, Math.min(1, value / max));
  // Auto level from score if not given
  const lvl = level || (pct >= 0.66 ? "strong" : pct >= 0.4 ? "limited" : "weak");
  const colors = {
    strong: "var(--evida-positive)",
    limited: "var(--evida-neutral)",
    weak: "var(--evida-risk)",
    brand: "var(--evida-deep-teal)",
  };
  const color = colors[lvl] || colors.brand;

  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = React.useState(animate ? 0 : pct);

  React.useEffect(() => {
    if (!animate) { setShown(pct); return; }
    const id = requestAnimationFrame(() => setShown(pct));
    return () => cancelAnimationFrame(id);
  }, [pct, animate]);

  const numSize = size * 0.34;

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: label ? 8 : 0, ...style }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--evida-soft-mist)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - shown)}
            style={{ transition: "stroke-dashoffset 900ms var(--ease-out)" }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: numSize, lineHeight: 1, color: "var(--text-heading)", fontVariantNumeric: "tabular-nums" }}>
            {Math.round(value)}
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: numSize * 0.34, color: "var(--text-muted)", marginTop: 1 }}>
            / {max}
          </span>
        </div>
      </div>
      {label && (
        <span style={{ fontFamily: "var(--font-primary)", fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>{label}</span>
      )}
    </div>
  );
}
