import React from "react";

/**
 * Evida SearchField — pill search input with leading magnifier.
 * The library's primary entry point ("Suche Supplements nach Ziel, Evidenz oder Risiko.").
 */
export function SearchField({ value, onChange, placeholder = "Supplement suchen", onClear, style = {}, ...rest }) {
  const [focus, setFocus] = React.useState(false);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "var(--surface-card)",
        border: `1px solid ${focus ? "var(--evida-sage)" : "rgba(97,102,107,0.18)"}`,
        borderRadius: "var(--radius-pill)",
        padding: "0 16px",
        boxShadow: focus ? "var(--shadow-focus)" : "var(--shadow-soft)",
        transition: "border-color var(--duration-base) var(--ease-out), box-shadow var(--duration-base) var(--ease-out)",
        ...style,
      }}
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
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
      {value && onClear && (
        <button
          type="button"
          aria-label="Leeren"
          onClick={onClear}
          style={{ border: "none", background: "transparent", cursor: "pointer", color: "var(--text-muted)", display: "inline-flex", padding: 2 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>
      )}
    </div>
  );
}
