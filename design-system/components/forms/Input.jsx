import React from "react";

/**
 * Evida Input — text field with optional label, leading icon and hint/error.
 * Calm surface, 14px radius, sage focus ring.
 */
export function Input({
  label = null,
  hint = null,
  error = null,
  iconLeft = null,
  id,
  value,
  onChange,
  placeholder = "",
  type = "text",
  disabled = false,
  style = {},
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const inputId = id || React.useId();
  const borderColor = error
    ? "var(--evida-risk)"
    : focus
    ? "var(--evida-sage)"
    : "rgba(97, 102, 107, 0.22)";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
      {label && (
        <label htmlFor={inputId} style={{ fontFamily: "var(--font-primary)", fontSize: 13, fontWeight: 600, color: "var(--text-heading)" }}>
          {label}
        </label>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: disabled ? "var(--surface-muted)" : "var(--surface-card)",
          border: `1px solid ${borderColor}`,
          borderRadius: "var(--radius-md)",
          padding: "0 14px",
          boxShadow: focus ? "var(--shadow-focus)" : "none",
          transition: "border-color var(--duration-base) var(--ease-out), box-shadow var(--duration-base) var(--ease-out)",
        }}
      >
        {iconLeft && <span style={{ color: "var(--text-muted)", display: "inline-flex" }}>{iconLeft}</span>}
        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            background: "transparent",
            padding: "12px 0",
            fontFamily: "var(--font-primary)",
            fontSize: 15,
            color: "var(--text-body)",
          }}
          {...rest}
        />
      </div>
      {(hint || error) && (
        <span style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: error ? "var(--evida-risk)" : "var(--text-muted)" }}>
          {error || hint}
        </span>
      )}
    </div>
  );
}
