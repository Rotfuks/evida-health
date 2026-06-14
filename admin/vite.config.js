import { defineConfig, loadEnv } from "vite";

// The admin console keeps React/ReactDOM and the Evida design-system component
// bundle as GLOBAL scripts (loaded in index.html), exactly like the original
// prototype — so the DS bundle (which expects a global React) works and there's
// no dual-React. Vite is used for module bundling, env vars, and the dev /api.
// Hence: classic JSX transform (React.createElement on the global React), and the
// ported modules do NOT import React.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ""); // expose .env.local (incl non-VITE_) to the dev API
  Object.assign(process.env, env);

  return {
    base: "./",
    esbuild: { jsx: "transform" }, // → React.createElement / React.Fragment (global React)
    plugins: [devApi()],
    server: { port: 5174 },
  };
});

// Serves the Vercel /api/admin-chat function during `npm run dev` so the curator
// assistant works locally without `vercel dev`. Same handler runs on Vercel.
function devApi() {
  return {
    name: "evida-admin-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/admin-chat", async (req, res) => {
        try {
          const mod = await server.ssrLoadModule("/api/admin-chat.js");
          await mod.default(req, res);
        } catch (e) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: String((e && e.message) || e) }));
        }
      });
    },
  };
}
