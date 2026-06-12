import React from "react";

/**
 * Evida Switch — quiet toggle. Sage track when on.
 */
export function Switch({ checked = false, onChange, disabled = false, label = null, id, style = {} }) {
  const switchId = id || React.useId();
  return (
    <label htmlFor={switchId} style={{ display: "inline-flex", alignItems: "center", gap: 10, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, ...style }}>
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange && onChange(!checked)}
        style={{
          width: 44,
          height: 26,
          borderRadius: "var(--radius-pill)",
          border: "none",
          padding: 3,
          cursor: disabled ? "not-allowed" : "pointer",
          background: checked ? "var(--evida-deep-teal)" : "rgba(97,102,107,0.28)",
          transition: "background var(--duration-base) var(--ease-out)",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: checked ? "flex-end" : "flex-start",
        }}
      >
        <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.2)", transition: "all var(--duration-base) var(--ease-out)" }} />
      </button>
      {label && <span style={{ fontFamily: "var(--font-primary)", fontSize: 14.5, color: "var(--text-body)" }}>{label}</span>}
    </label>
  );
}
