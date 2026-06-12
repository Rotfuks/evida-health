import React from "react";

/**
 * Evida Select — styled native select with a monoline chevron.
 */
export function Select({ label = null, value, onChange, options = [], id, disabled = false, style = {}, ...rest }) {
  const selectId = id || React.useId();
  const [focus, setFocus] = React.useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
      {label && (
        <label htmlFor={selectId} style={{ fontFamily: "var(--font-primary)", fontSize: 13, fontWeight: 600, color: "var(--text-heading)" }}>{label}</label>
      )}
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <select
          id={selectId}
          value={value}
          onChange={onChange}
          disabled={disabled}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={{
            appearance: "none",
            WebkitAppearance: "none",
            width: "100%",
            padding: "12px 40px 12px 14px",
            fontFamily: "var(--font-primary)",
            fontSize: 15,
            color: "var(--text-body)",
            background: disabled ? "var(--surface-muted)" : "var(--surface-card)",
            border: `1px solid ${focus ? "var(--evida-sage)" : "rgba(97,102,107,0.22)"}`,
            borderRadius: "var(--radius-md)",
            boxShadow: focus ? "var(--shadow-focus)" : "none",
            cursor: disabled ? "not-allowed" : "pointer",
            outline: "none",
            transition: "border-color var(--duration-base) var(--ease-out), box-shadow var(--duration-base) var(--ease-out)",
          }}
          {...rest}
        >
          {options.map((o) => {
            const val = typeof o === "string" ? o : o.value;
            const lab = typeof o === "string" ? o : o.label;
            return <option key={val} value={val}>{lab}</option>;
          })}
        </select>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", right: 13, pointerEvents: "none" }}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
