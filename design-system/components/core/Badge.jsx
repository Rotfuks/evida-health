import React from "react";

/**
 * Evida Badge — compact status label carrying evidence/risk meaning via color.
 * Uses soft tinted fills, never loud solid blocks.
 */
export function Badge({ children, tone = "neutral", dot = false, style = {}, ...rest }) {
  const tones = {
    strong: { bg: "var(--evida-positive-soft)", fg: "var(--evida-positive)" },
    limited: { bg: "var(--evida-neutral-soft)", fg: "#9A7420" },
    weak: { bg: "var(--evida-risk-soft)", fg: "var(--evida-risk)" },
    info: { bg: "var(--surface-info)", fg: "var(--evida-deep-teal)" },
    data: { bg: "var(--evida-data-blue-soft)", fg: "var(--evida-data-blue)" },
    neutral: { bg: "var(--surface-muted)", fg: "var(--text-muted)" },
  };
  const t = tones[tone] || tones.neutral;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: "var(--radius-pill)",
        background: t.bg,
        color: t.fg,
        fontFamily: "var(--font-primary)",
        fontWeight: 600,
        fontSize: 12.5,
        lineHeight: 1.3,
        letterSpacing: "0.01em",
        ...style,
      }}
      {...rest}
    >
      {dot && (
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: t.fg, flex: "none" }} />
      )}
      {children}
    </span>
  );
}
