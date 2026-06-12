import React from "react";

/**
 * Evida IconButton — square, quiet control for a single monoline icon.
 * Pass a Lucide SVG (or any node) as children.
 */
export function IconButton({
  children,
  variant = "ghost",
  size = "md",
  disabled = false,
  "aria-label": ariaLabel,
  onClick,
  style = {},
  ...rest
}) {
  const dims = { sm: 32, md: 40, lg: 48 }[size] || 40;

  const variants = {
    ghost: { background: "transparent", color: "var(--text-muted)", border: "1px solid transparent" },
    soft: { background: "var(--surface-muted)", color: "var(--text-heading)", border: "1px solid transparent" },
    outline: { background: "var(--surface-card)", color: "var(--text-heading)", border: "var(--border-subtle)" },
    solid: { background: "var(--brand-primary)", color: "#fff", border: "1px solid transparent" },
  };
  const v = variants[variant] || variants.ghost;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      style={{
        width: dims,
        height: dims,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "var(--radius-md)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        transition: "background var(--duration-base) var(--ease-out)",
        ...v,
        ...style,
      }}
      onMouseEnter={(e) => { if (!disabled && variant !== "solid") e.currentTarget.style.background = "var(--surface-info)"; }}
      onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.background = v.background; }}
      {...rest}
    >
      {children}
    </button>
  );
}
