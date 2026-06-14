// Evida Admin — curator assistant proxy → OpenRouter (Vercel serverless function).
// Thin proxy: the client builds the full curator preamble (schema + current form
// values + a strict JSON-only output contract) and parses the reply itself, so
// this just forwards the messages to the LLM and returns the raw text.
// Public-but-protected like /api/chat: CORS lock + in-memory per-IP rate limit + caps.

const ALLOWED = (process.env.ALLOWED_ORIGINS || "http://localhost:5174,http://localhost:4174")
  .split(",").map((s) => s.trim()).filter(Boolean);

const RL_WINDOW_MS = 60_000;
const RL_MAX = 20;
const hits = new Map();

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL || "google/gemma-4-31b-it:free";

const SYSTEM = "Du bist der Evida-Kuratoren-Assistent: evidenzbasiert, deutsch, präzise, ohne Heilversprechen. Folge exakt dem im nächsten Verlauf beschriebenen Ausgabeformat und antworte ausschließlich mit gültigem JSON {\"reply\":…,\"suggestions\":[…]} — keine Erklärung davor oder danach, kein Markdown.";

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

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "unknown";
  if (rateLimited(ip)) return json(res, 429, { error: "Zu viele Anfragen — bitte einen Moment warten." }, allowOrigin);

  const body = await readBody(req);
  let msgs = Array.isArray(body.messages) ? body.messages : [];
  msgs = msgs
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
  if (!msgs.length) return json(res, 400, { error: "No messages" }, allowOrigin);

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": origin || "https://admin.evida-health.de",
        "X-Title": "Evida Admin",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        temperature: 0.3,
        messages: [{ role: "system", content: SYSTEM }, ...msgs],
      }),
    });
    if (!r.ok) {
      const t = await r.text();
      return json(res, 502, { error: "Upstream error", detail: t.slice(0, 300) }, allowOrigin);
    }
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || "";
    return json(res, 200, { text }, allowOrigin);
  } catch {
    return json(res, 502, { error: "Upstream fetch failed" }, allowOrigin);
  }
}
