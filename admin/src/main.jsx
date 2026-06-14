import "./ds/styles.css";
import "./index.css";

// Supabase client + data/auth layer (real ES modules) — attach window.adminDb /
// window.adminAuth before the global-style admin modules run.
import "./lib/supabase.js";
import "./lib/db.js";

// React, ReactDOM and the DS component bundle (window.EvidaDesignSystem_cdfd86)
// are globals from the classic scripts in index.html. The admin modules attach
// their exports to `window`; import them in dependency order before rendering.
import "./admin/lib.jsx";
import "./admin/tweaks-panel.jsx";
import "./admin/auth.jsx";
import "./admin/chat.jsx";
import "./admin/dashboard.jsx";
import "./admin/supplements.jsx";
import "./admin/plan.jsx";
import "./admin/shell.jsx";

const { AdminRoot } = window;
const container = document.getElementById("root");
const root = (container.__adminRoot ??= ReactDOM.createRoot(container));
root.render(<AdminRoot />);
