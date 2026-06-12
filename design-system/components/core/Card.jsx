import React from "react";

/**
 * Evida Card — the central UI element. Rounded, generously padded, hairline
 * border + soft shadow. Optional title/eyebrow header and interactive hover lift.
 */
export function Card({
  children,
  title = null,
  eyebrow = null,
  trailing = null,
  padding = "lg",
  interactive = false,
  onClick,
  style = {},
  ...rest
}) {
  const pad = { sm: "var(--space-md)", md: "var(--space-lg)", lg: "var(--space-lg)", xl: "var(--space-xl)" }[padding] || "var(--space-lg)";
  const hasHeader = title || eyebrow || trailing;

  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--surface-card)",
        border: "var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-soft)",
        padding: pad,
        cursor: interactive ? "pointer" : "default",
        transition: "box-shadow var(--duration-base) var(--ease-out), transform var(--duration-base) var(--ease-out)",
        ...style,
      }}
      onMouseEnter={(e) => { if (interactive) { e.currentTarget.style.boxShadow = "var(--shadow-card)"; e.currentTarget.style.transform = "translateY(-2px)"; } }}
      onMouseLeave={(e) => { if (interactive) { e.currentTarget.style.boxShadow = "var(--shadow-soft)"; e.currentTarget.style.transform = "none"; } }}
      {...rest}
    >
      {hasHeader && (
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--space-md)", marginBottom: children ? "var(--space-md)" : 0 }}>
          <div>
            {eyebrow && (
              <div style={{ fontFamily: "var(--font-primary)", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: title ? 4 : 0 }}>
                {eyebrow}
              </div>
            )}
            {title && (
              <div style={{ fontFamily: "var(--font-primary)", fontSize: 18, fontWeight: 600, color: "var(--text-heading)", lineHeight: 1.3 }}>
                {title}
              </div>
            )}
          </div>
          {trailing}
        </div>
      )}
      {children}
    </div>
  );
}
