import React from "react";

/**
 * Evida MetricStat — a single labeled metric (value in IBM Plex Mono) with
 * an optional trend delta. For scores, study counts, p-values, trends.
 */
export function MetricStat({ label, value, unit = null, trend = null, trendDir = "up", style = {} }) {
  const trendColor = trendDir === "down" ? "var(--evida-risk)" : "var(--evida-positive)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, ...style }}>
      <span style={{ fontFamily: "var(--font-primary)", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-muted)" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontFamily: "var(--font-mono)", fontWeight: 500, fontSize: 30, lineHeight: 1, color: "var(--text-heading)", fontVariantNumeric: "tabular-nums" }}>
          {value}{unit && <span style={{ fontSize: 16, color: "var(--text-muted)", marginLeft: 2 }}>{unit}</span>}
        </span>
        {trend != null && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontFamily: "var(--font-mono)", fontSize: 13, color: trendColor }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ transform: trendDir === "down" ? "rotate(90deg)" : "none" }}>
              <path d="M7 17 17 7" /><path d="M9 7h8v8" />
            </svg>
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
