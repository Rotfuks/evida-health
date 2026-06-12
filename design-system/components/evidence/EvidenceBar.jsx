import React from "react";

/**
 * Evida EvidenceBar — labeled horizontal bar for ranking evidence factors
 * (Studienqualität, Konsistenz, Studiendesign, Relevanz…).
 */
export function EvidenceBar({ label, value = 0, max = 100, level, showValue = true, style = {} }) {
  const pct = Math.max(0, Math.min(1, value / max));
  const lvl = level || (pct >= 0.66 ? "strong" : pct >= 0.4 ? "limited" : "weak");
  const colors = {
    strong: "var(--evida-positive)",
    limited: "var(--evida-neutral)",
    weak: "var(--evida-risk)",
    data: "var(--evida-data-blue)",
  };
  const color = colors[lvl] || colors.data;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7, ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <span style={{ fontFamily: "var(--font-primary)", fontSize: 14, color: "var(--text-body)" }}>{label}</span>
        {showValue && (
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)", fontVariantNumeric: "tabular-nums" }}>{Math.round(value)}</span>
        )}
      </div>
      <div style={{ height: 8, borderRadius: "var(--radius-pill)", background: "var(--evida-soft-mist)", overflow: "hidden" }}>
        <div style={{ width: `${pct * 100}%`, height: "100%", borderRadius: "var(--radius-pill)", background: color, transition: "width 800ms var(--ease-out)" }} />
      </div>
    </div>
  );
}
