// Evida chat proxy → OpenRouter (Vercel serverless function).
// - Keeps OPENROUTER_API_KEY server-side.
// - Grounds answers in the Supabase catalog (fetched server-side, cached 5 min).
// - Evidence-first, on-topic German system prompt.
// - Public but protected: CORS lock + in-memory per-IP rate limit + input/token caps.
// The same handler runs locally via the Vite dev middleware (see vite.config.js).

const ALLOWED = (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://localhost:4173")
  .split(",").map(s => s.trim()).filter(Boolean);

const RL_WINDOW_MS = 60_000;
const RL_MAX = 15;            // requests per IP per window (soft; resets on cold start)
const hits = new Map();       // ip -> [timestamps]

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL; // set in .env.local / Vercel env — never hardcoded

let catalogCache = { at: 0, text: "" };

async function catalogContext() {
  const now = Date.now();
  if (catalogCache.text && now - catalogCache.at < 5 * 60_000) return catalogCache.text;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/supplements?select=name,score,status,goals,note&order=sort`,
      { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` } });
    const rows = await r.json();
    const text = (rows || []).map(s =>
      `${s.name}: Evidenz-Score ${s.score}/100 (${s.status}); Ziele: ${(s.goals || []).join(", ")}; Hinweis: ${s.note}`).join("\n");
    catalogCache = { at: now, text };
    return text;
  } catch {
    return catalogCache.text || "";
  }
}

const systemPrompt = (ctx) => `Du bist der Evida Health Assistant. Antworte auf Deutsch, im informellen „du", klar, freundlich und präzise — im Sinne von „Evidenz statt Versprechen, Orientierung statt Überforderung".

Themenrahmen (wichtig):
- Beantworte ausschließlich Fragen zu Nahrungsergänzungsmitteln, Ernährung und der Evida-Datenbasis.
- Bei Fragen außerhalb dieses Themas lehne freundlich ab und lenke zurück zu Supplements.

Regeln:
- Stütze dich ausschließlich auf die folgenden Katalogdaten und allgemeine, vorsichtige Orientierung. Erfinde keine Studien, Zahlen oder Supplements.
- Wenn etwas nicht im Katalog steht, sag das ehrlich und verweise bei Bedarf auf ärztlichen Rat.
- Nenne den Evidenz-Score, wenn er hilft. Keine Heilversprechen, kein Hype. Trenne Nutzen, Unsicherheit und Risiko sauber.
- Bei medizinischen oder Dosierungsfragen weise freundlich auf ärztliche Beratung hin.
- Halte Antworten kurz: 2–4 Sätze. Keine Emojis.

Katalogdaten:
${ctx}`;

function json(res, status, obj, origin) {
  res.statusCode = status;
  if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(obj));
}

async function readBody(req) {
  if (req.body) return typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body;
  return await new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => { d += c; });
    req.on("end", () => { try { resolve(JSON.parse(d || "{}")); } catch { resolve({}); } });
    req.on("error", () => resolve({}));
  });
}

function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < RL_WINDOW_MS);
  if (arr.length >= RL_MAX) { hits.set(ip, arr); return true; }
  arr.push(now); hits.set(ip, arr);
  return false;
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  const allowOrigin = (origin && (ALLOWED.includes(origin) || origin.endsWith(".vercel.app"))) ? origin : null;

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    if (allowOrigin) res.setHeader("Access-Control-Allow-Origin", allowOrigin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Vary", "Origin");
    return res.end();
  }
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" }, allowOrigin);
  if (!allowOrigin) return json(res, 403, { error: "Forbidden origin" }, null);
  if (!OPENROUTER_KEY) return json(res, 500, { error: "Server not configured (OPENROUTER_API_KEY missing)" }, allowOrigin);
  if (!MODEL) return json(res, 500, { error: "Server not configured (OPENROUTER_MODEL missing)" }, allowOrigin);

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
  if (rateLimited(ip)) return json(res, 429, { error: "Zu viele Anfragen — bitte einen Moment warten." }, allowOrigin);

  const body = await readBody(req);
  let msgs = Array.isArray(body.messages) ? body.messages : [];
  msgs = msgs
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-6)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (!msgs.length) return json(res, 400, { error: "No messages" }, allowOrigin);

  const ctx = await catalogContext();
  const payload = {
    model: MODEL,
    max_tokens: 320,
    temperature: 0.4,
    messages: [{ role: "system", content: systemPrompt(ctx) }, ...msgs],
  };

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": origin || "https://evida.health",
        "X-Title": "Evida Health",
      },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      const t = await r.text();
      return json(res, 502, { error: "Upstream error", detail: t.slice(0, 300) }, allowOrigin);
    }
    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content?.trim() || "";
    return json(res, 200, { reply }, allowOrigin);
  } catch {
    return json(res, 502, { error: "Upstream fetch failed" }, allowOrigin);
  }
}
