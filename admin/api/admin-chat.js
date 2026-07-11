// Evida Admin — curator assistant proxy (Vercel serverless function).
// Hybrid: the OpenRouter LLM stays the responder (it chats AND returns the strict
// {reply,suggestions} JSON the curator applies to the form), but for biomedical
// questions we first ground it in CITED evidence from the Open Prometheus MCP
// server (search_medical_evidence). The synthesis + sources are injected into the
// LLM context and returned to the client so it can render the citations.
// If Open Prometheus is unavailable/irrelevant, we degrade to LLM-only (unchanged).
// Public-but-protected like /api/chat: CORS lock + in-memory per-IP rate limit + caps.

// ~24s worst case (≈18s Open Prometheus + LLM); well under Vercel's 300s default.
// Explicit guardrail; the 300s default already covers us if this is ignored.
export const config = { maxDuration: 60 };

const ALLOWED = (process.env.ALLOWED_ORIGINS || "http://localhost:5174,http://localhost:4174")
  .split(",").map((s) => s.trim()).filter(Boolean);

const RL_WINDOW_MS = 60_000;
const RL_MAX = 20;
const hits = new Map();

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = process.env.OPENROUTER_MODEL; // set in .env.local / Vercel env — never hardcoded

const OP_KEY = process.env.OPENPROMETHEUS_API_KEY;
const OP_URL = process.env.OPENPROMETHEUS_URL; // set in .env.local / Vercel env — never hardcoded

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

// --- Open Prometheus MCP (stateless Streamable HTTP, JSON-RPC 2.0) -------------

// The server may answer a tools/call as plain JSON or as an SSE stream — handle both.
function parseRpc(contentType, raw) {
  if ((contentType || "").includes("text/event-stream")) {
    let last = null;
    for (const line of raw.split(/\r?\n/)) {
      const t = line.trim();
      if (t.startsWith("data:")) {
        try { last = JSON.parse(t.slice(5).trim()); } catch { /* keep last */ }
      }
    }
    return last;
  }
  return JSON.parse(raw);
}

// Decide whether a question is worth grounding in medical evidence (and worth the
// ~18s call). Supplement curation is biomedical by nature; rule-engine questions
// only when they clearly touch clinical content.
function wantsEvidence(query, domain) {
  const q = (query || "").toLowerCase().trim();
  if (q.length < 6) return false;
  if (domain === "supplement") return true;
  return /\b(evidenz|studie|beleg|wirk|wirksam|dosis|dosier|nebenwirk|sicher|risiko|kontraindik|interaktion|mangel|spiegel|vitamin|mineral|omega|magnesium|zink|eisen|kalzium|b12|kreatin|protein|prävention|therapie|behandl|symptom|krank)\b/.test(q);
}

function specialtyFor(domain) {
  return domain === "supplement" ? "nutrition and dietetics" : "internal medicine";
}

// Parse the Open Prometheus text block into a human-readable synthesis + structured
// sources. Shape: "<synthesis with [n] markers>  ___CITATIONS_START___ … ___CITATIONS_END___
//  ---  **Sources (N articles):**  [1] Title — Authors. Journal (Year) DOI: …"
function parseEvidence(text) {
  const synthesis = (text.split("___CITATIONS_START___")[0] || "").trim();
  const sources = [];
  const m = text.match(/\*\*Sources[^\n]*\*\*\s*([\s\S]*)$/i);
  if (m) {
    for (const ln of m[1].split(/\r?\n/)) {
      const mm = ln.trim().match(/^\[(\d+)\]\s+(.*)$/);
      if (mm) {
        const ref = mm[2].trim();
        const doi = (ref.match(/doi:\s*(\S+)/i) || [])[1] || null;
        sources.push({ n: Number(mm[1]), ref, doi });
      }
    }
  }
  return { synthesis, sources };
}

async function searchEvidence(query, specialty) {
  const r = await fetch(OP_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OP_KEY}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0", id: 1, method: "tools/call",
      params: { name: "search_medical_evidence", arguments: { query, specialty, language: "de", max_results: 4 } },
    }),
  });
  if (!r.ok) throw new Error(`Open Prometheus ${r.status}`);
  const payload = parseRpc(r.headers.get("content-type"), await r.text());
  if (payload?.error) throw new Error(payload.error.message || "Open Prometheus RPC error");
  const text = (payload?.result?.content || []).find((c) => c?.type === "text")?.text || "";
  return parseEvidence(text);
}

// Open Prometheus occasionally returns an off-topic "recent articles" fallback when
// its retrieval transiently fails. Detect that by checking whether the (German)
// synthesis actually mentions the question's salient terms.
const STOPWORDS = new Set(["welche", "warum", "wieso", "wozu", "wieviel", "studienlage",
  "evidenz", "studien", "wirkt", "wirkung", "gegen", "deren", "diese", "dieser", "sollte",
  "haben", "gibt", "mehr", "kann", "beim", "über", "unter", "nach", "eine", "einen"]);
function salientTerms(query) {
  return (query.toLowerCase().match(/[a-zäöüß0-9-]{5,}/g) || [])
    .filter((w) => !STOPWORDS.has(w))
    .sort((a, b) => b.length - a.length)
    .slice(0, 3);
}
function relevanceOk(query, synthesis) {
  const terms = salientTerms(query);
  if (!terms.length) return true; // nothing distinctive to check → don't over-flag
  const hay = (synthesis || "").toLowerCase();
  return terms.some((t) => hay.includes(t));
}

// Returns { status: "ok"|"no_match"|"error", synthesis, sources }.
// Retries once on a transient off-topic result (the failures clear on retry).
const OP_MAX_ATTEMPTS = 2;
async function gatherEvidence(query, specialty) {
  let last = { synthesis: "", sources: [] };
  for (let attempt = 1; attempt <= OP_MAX_ATTEMPTS; attempt++) {
    try {
      last = await searchEvidence(query, specialty);
      if (last.synthesis && relevanceOk(query, last.synthesis)) {
        return { status: "ok", ...last };
      }
      console.error(`[admin-chat] Open Prometheus off-topic result (attempt ${attempt}/${OP_MAX_ATTEMPTS})`);
    } catch (e) {
      console.error(`[admin-chat] Open Prometheus call failed (attempt ${attempt}/${OP_MAX_ATTEMPTS}):`, String(e?.message || e));
      if (attempt === OP_MAX_ATTEMPTS) return { status: "error", synthesis: "", sources: [] };
    }
  }
  return { status: "no_match", synthesis: "", sources: [] };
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
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
  if (!msgs.length) return json(res, 400, { error: "No messages" }, allowOrigin);

  // Latest curator question + editor domain — used to ground in evidence.
  const domain = body.domain === "rule" ? "rule" : "supplement";
  const query = (typeof body.query === "string" && body.query.trim())
    || [...msgs].reverse().find((m) => m.role === "user")?.content || "";

  // 1) Ground in cited evidence (best-effort + retry; never blocks the reply).
  //    evidenceStatus: "skipped" (gate) | "ok" | "no_match" | "error" → drives the UI.
  let sources = [];
  let evidenceStatus = "skipped";
  const groundingMsgs = [];
  if (OP_KEY && OP_URL && wantsEvidence(query, domain)) {
    const ev = await gatherEvidence(query.slice(0, 1000), specialtyFor(domain));
    evidenceStatus = ev.status;
    if (ev.status === "ok") {
      sources = ev.sources;
      groundingMsgs.push({
        role: "system",
        content:
          "Belegte Evidenz aus Open Prometheus (peer-reviewed, 35 Mio.+ Publikationen). " +
          "Stütze deinen \"reply\" auf diese Evidenz und zitiere relevante Aussagen mit [n]. " +
          "Erfinde KEINE weiteren Quellen, Zahlen oder p-Werte. Wenn die Evidenz die Frage nicht trifft, sage das offen.\n\n" +
          ev.synthesis +
          (sources.length ? "\n\nQuellen:\n" + sources.map((s) => `[${s.n}] ${s.ref}`).join("\n") : ""),
      });
    } else {
      // Retrieval failed (off-topic after retry, or service error) — be honest, don't fake sources.
      groundingMsgs.push({
        role: "system",
        content:
          "Hinweis: Die Evidenz-Recherche über Open Prometheus hat für diese Frage KEINE passenden Quellen geliefert " +
          (ev.status === "error" ? "(der Dienst war nicht erreichbar). " : "(keine thematisch passenden Treffer). ") +
          "Weise im \"reply\" ausdrücklich und zuerst darauf hin, dass dazu aktuell keine belegten Quellen vorliegen. " +
          "Antworte danach nur mit klar als ungesichert gekennzeichnetem Allgemeinwissen und zitiere KEINE [n]-Quellen.",
      });
    }
  }

  // 2) LLM produces the {reply,suggestions} JSON, now grounded + citing [n].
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
        max_tokens: 700,
        temperature: 0.3,
        messages: [{ role: "system", content: SYSTEM }, ...groundingMsgs, ...msgs],
      }),
    });
    if (!r.ok) {
      const t = await r.text();
      return json(res, 502, { error: "Upstream error", detail: t.slice(0, 300) }, allowOrigin);
    }
    const data = await r.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || "";
    return json(res, 200, { text, sources, evidence: evidenceStatus }, allowOrigin);
  } catch {
    return json(res, 502, { error: "Upstream fetch failed" }, allowOrigin);
  }
}
