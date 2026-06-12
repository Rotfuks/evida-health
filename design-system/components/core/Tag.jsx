import React from "react";

/**
 * Evida Tag — neutral, selectable chip for goals/filters (Herz, Schlaf, Immunsystem…).
 * Quiet by default; sage-tinted when selected.
 */
export function Tag({ children, selected = false, onClick, iconLeft = null, style = {}, ...rest }) {
  const interactive = typeof onClick === "function";
  return (
    <span
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "7px 13px",
        borderRadius: "var(--radius-pill)",
        fontFamily: "var(--font-primary)",
        fontWeight: 500,
        fontSize: 13.5,
        lineHeight: 1.2,
        cursor: interactive ? "pointer" : "default",
        userSelect: "none",
        transition: "background var(--duration-base) var(--ease-out), border-color var(--duration-base) var(--ease-out)",
        background: selected ? "var(--surface-info)" : "var(--surface-card)",
        color: selected ? "var(--evida-deep-teal)" : "var(--text-muted)",
        border: selected ? "1px solid var(--evida-sage)" : "var(--border-subtle)",
        ...style,
      }}
      {...rest}
    >
      {iconLeft}
      {children}
    </span>
  );
}
