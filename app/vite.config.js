import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Plain Vite + React. The app modules under src/app publish their components to
// `window` (preserved from the original no-build prototype) and read each other
// as globals; main.jsx imports them in order before rendering.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ""); // load all of .env.local (incl. non-VITE_ vars)
  Object.assign(process.env, env); // expose them to the dev /api/chat handler below

  return {
    // Relative base so the static build works both at a domain root (Vercel) and
    // under a subpath (GitHub Pages project site: /<repo>/).
    base: "./",
    plugins: [react(), devApi(), evidaPWA()],
    server: { port: 5173 },
  };
});

// Serves the Vercel /api/chat function during `npm run dev` so the chat works
// locally without `vercel dev`. The same handler runs unchanged on Vercel.
function devApi() {
  return {
    name: "evida-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (req, res) => {
        try {
          const mod = await server.ssrLoadModule("/api/chat.js");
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

// PWA: web manifest + service worker (installable, offline app shell).
function evidaPWA() {
  return VitePWA({
    registerType: "autoUpdate",
    includeAssets: ["assets/*.svg", "icons/apple-touch-icon.png"],
    manifest: {
      name: "Evida Health",
      short_name: "Evida",
      description: "Klarheit über Nahrungsergänzungsmittel — evidenzbasiert, verständlich.",
      lang: "de",
      start_url: "./",
      scope: "./",
      display: "standalone",
      orientation: "portrait",
      background_color: "#F6F5F2",
      theme_color: "#0F3D37",
      icons: [
        { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
        { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    },
    workbox: {
      globPatterns: ["**/*.{js,css,html,svg,png,ico}"],
      runtimeCaching: [
        {
          // Google Fonts (CSS + woff2) — cache long-term so the app shell renders offline.
          urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com" || url.origin === "https://fonts.gstatic.com",
          handler: "CacheFirst",
          options: { cacheName: "google-fonts", expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 }, cacheableResponse: { statuses: [0, 200] } },
        },
        {
          // The public supplement catalog — serve from cache, refresh in background,
          // so browsing works offline after the first load. (Auth/personal/chat stay network-only.)
          urlPattern: ({ url }) => url.pathname.includes("/rest/v1/supplements"),
          handler: "StaleWhileRevalidate",
          options: { cacheName: "evida-catalog", expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 } },
        },
      ],
    },
    devOptions: { enabled: false }, // keep the SW out of `npm run dev` (avoids HMR interference); verify via build + preview
  });
}
