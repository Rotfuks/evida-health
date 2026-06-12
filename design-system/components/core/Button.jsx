import React from "react";

/**
 * Evida Button — primary action control.
 * Deep-teal solid primary, off-white outline secondary, quiet ghost.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  disabled = false,
  iconLeft = null,
  iconRight = null,
  onClick,
  type = "button",
  style = {},
  ...rest
}) {
  const sizes = {
    sm: { padding: "8px 14px", fontSize: 14, radius: "var(--radius-sm)", gap: 6 },
    md: { padding: "12px 18px", fontSize: 15, radius: "var(--radius-md)", gap: 8 },
    lg: { padding: "15px 24px", fontSize: 17, radius: "var(--radius-md)", gap: 10 },
  };
  const s = sizes[size] || sizes.md;

  const variants = {
    primary: {
      background: "var(--brand-primary)",
      color: "#fff",
      border: "1px solid transparent",
      boxShadow: "var(--shadow-soft)",
    },
    secondary: {
      background: "var(--surface-card)",
      color: "var(--brand-primary)",
      border: "var(--border-subtle)",
      boxShadow: "none",
    },
    ghost: {
      background: "transparent",
      color: "var(--brand-primary)",
      border: "1px solid transparent",
      boxShadow: "none",
    },
    danger: {
      background: "var(--evida-risk)",
      color: "#fff",
      border: "1px solid transparent",
      boxShadow: "var(--shadow-soft)",
    },
  };
  const v = variants[variant] || variants.primary;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: s.gap,
        width: fullWidth ? "100%" : "auto",
        padding: s.padding,
        fontFamily: "var(--font-primary)",
        fontWeight: 600,
        fontSize: s.fontSize,
        lineHeight: 1.1,
        borderRadius: s.radius,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        transition: "background var(--duration-base) var(--ease-out), box-shadow var(--duration-base) var(--ease-out), transform var(--duration-fast) var(--ease-out)",
        ...v,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        if (variant === "primary") e.currentTarget.style.background = "var(--brand-primary-hover)";
        if (variant === "secondary") e.currentTarget.style.background = "var(--surface-info)";
        if (variant === "ghost") e.currentTarget.style.background = "var(--surface-muted)";
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.background = v.background;
      }}
      {...rest}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}
