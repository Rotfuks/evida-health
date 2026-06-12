import React from "react";
import ReactDOM from "react-dom/client";

import "./ds/styles.css";
import "./index.css";

import { AuthProvider } from "./lib/auth.jsx";

// Side-effect imports: each module publishes its components/data to `window`
// (glue preserved from the original no-build prototype). screens-main defines
// EvidaApp, so it goes last; loadCatalog is a real ES export from evida-data.
import "./app/evida-kit.jsx";
import { loadCatalog } from "./app/evida-data.jsx";
import "./app/evida-plan.jsx";
import "./app/evida-chat.jsx";
import "./app/evida-screens-main.jsx";

const { EvidaApp } = window;

// Loading / error splash shown while the catalog loads from Supabase.
function Splash({ error }) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--evida-off-white)", padding: 24, boxSizing: "border-box", textAlign: "center" }}>
      <img src="assets/evida-app-icon.svg" alt="Evida" style={{ width: 64, height: 64, borderRadius: 16 }} />
      {!error ? (
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--evida-graphite)" }}>Katalog wird geladen …</div>
      ) : (
        <div style={{ maxWidth: 320 }}>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 700, fontSize: 18, color: "var(--evida-deep-teal)", marginBottom: 8 }}>Katalog konnte nicht geladen werden</div>
          <div style={{ fontFamily: "var(--font-secondary)", fontSize: 14, color: "var(--evida-graphite)", lineHeight: 1.5, marginBottom: 16 }}>Bitte prüfe deine Verbindung und versuche es erneut.</div>
          <button onClick={() => location.reload()} style={{ background: "var(--evida-deep-teal)", color: "#fff", border: "none", borderRadius: "var(--radius-md)", padding: "11px 20px", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 14.5, cursor: "pointer" }}>Erneut versuchen</button>
        </div>
      )}
    </div>
  );
}

// App shell: full-viewport on a phone, a centered phone-width column on desktop.
// No device bezel — this is served directly as the PWA.
function Shell({ children }) {
  return <div className="app-shell">{children}</div>;
}

// Reuse the root across HMR / re-evaluation instead of calling createRoot twice.
const container = document.getElementById("root");
const root = (container.__evidaRoot ??= ReactDOM.createRoot(container));

// Load the catalog from Supabase before rendering the app, so every component
// can read SUPPS synchronously. Show a splash meanwhile, error screen on fail.
root.render(<Shell><Splash /></Shell>);
loadCatalog()
  .then(() => root.render(
    <Shell>
      <AuthProvider>
        <EvidaApp />
      </AuthProvider>
    </Shell>,
  ))
  .catch((e) => {
    console.error("Katalog laden fehlgeschlagen:", e);
    root.render(<Shell><Splash error={e} /></Shell>);
  });
