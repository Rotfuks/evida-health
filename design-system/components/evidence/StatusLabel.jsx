import React from "react";

/**
 * Evida StatusLabel — evidence verdict line with a status dot and optional sub-text.
 * Larger and more explanatory than Badge; used at the top of a supplement detail.
 */
export function StatusLabel({ level = "strong", title, description = null, style = {} }) {
  const map = {
    strong: { color: "var(--evida-positive)", bg: "var(--evida-positive-soft)", default: "Gut belegt" },
    limited: { color: "#9A7420", dot: "var(--evida-neutral)", bg: "var(--evida-neutral-soft)", default: "Begrenzte Evidenz" },
    weak: { color: "var(--evida-risk)", bg: "var(--evida-risk-soft)", default: "Nicht empfohlen" },
  };
  const m = map[level] || map.strong;
  const dotColor = m.dot || m.color;

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", background: m.bg, borderRadius: "var(--radius-md)", ...style }}>
      <span style={{ width: 10, height: 10, borderRadius: "50%", background: dotColor, marginTop: 5, flex: "none" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontFamily: "var(--font-primary)", fontSize: 15, fontWeight: 600, color: m.color }}>{title || m.default}</span>
        {description && (
          <span style={{ fontFamily: "var(--font-secondary)", fontSize: 14, lineHeight: 1.5, color: "var(--text-body)" }}>{description}</span>
        )}
      </div>
    </div>
  );
}
