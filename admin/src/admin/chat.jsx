/* Evida Admin — AI assistant panel. Shared by the supplement & rule editors.
   Posts the grounded, German, evidence-first prompt to /api/admin-chat (an
   OpenRouter proxy) and falls back to a scripted reply so the demo never breaks.
   Can suggest field values the curator applies to the form with one click. */

function AssistantPanel({ domain, schema, getValues, onApply, intro, quickPrompts }) {
  const { Ic } = window;
  const [messages, setMessages] = React.useState([
    { role: "assistant", text: intro, suggestions: [] },
  ]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [applied, setApplied] = React.useState({});
  const scrollRef = React.useRef(null);
  const taRef = React.useRef(null);

  React.useEffect(() => {
    const el = scrollRef.current; if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  function schemaText() {
    return schema.map((f) => {
      let line = `- ${f.key} (${f.label}): ${f.type}`;
      if (f.options) line += `, mögliche Werte: ${f.options.join(" | ")}`;
      if (f.example != null) line += `, Beispiel: ${JSON.stringify(f.example)}`;
      return line;
    }).join("\n");
  }

  function buildPreamble() {
    const vals = getValues();
    const subject = domain === "supplement"
      ? "einen Eintrag im Evida-Supplement-Katalog (evidenzbasierte Orientierung zu Nahrungsergänzungsmitteln)"
      : "eine Regel der Evida-Plan-Engine (deterministische, erklärbare Empfehlungslogik)";
    return [
      `Du bist der Evida-Kuratoren-Assistent. Du hilfst einer Fachkuratorin, ${subject} sorgfältig auszufüllen.`,
      "Sprache: Deutsch, informelles „du“. Ton: klar, vertrauensvoll, präzise, unterstützend — niemals werblich, keine Heilversprechen. Trenne Evidenz, Risiko und Unsicherheit sauber. Sage offen, wenn die Studienlage begrenzt ist.",
      "Du kennst die typische wissenschaftliche Konsenslage zu gängigen Supplementen, gibst aber keine erfundenen Studien oder p-Werte aus — wenn du eine Zahl vorschlägst, kennzeichne sie als grobe, zu kuratierende Orientierung.",
      "",
      "Die Felder des Formulars (Schlüssel, Bedeutung, Typ):",
      schemaText(),
      "",
      "Aktuelle Formularwerte (JSON):",
      "```json",
      JSON.stringify(vals, null, 0),
      "```",
      "",
      "Antworte AUSSCHLIESSLICH mit gültigem JSON in genau dieser Form (keine Erklärung davor/danach, kein Markdown):",
      '{"reply":"<kurze, hilfreiche Antwort in 1–4 Sätzen>","suggestions":[{"field":"<feld-schlüssel>","label":"<Feldname auf Deutsch>","value":<vorgeschlagener Wert>}]}',
      "Schlage nur Felder vor, die wirklich zur Frage passen (oft 0–3). Lass suggestions leer, wenn keine konkrete Feldänderung sinnvoll ist. Werte müssen dem Feldtyp entsprechen (Zahlen als Zahl, Listen als JSON-Array).",
    ].join("\n");
  }

  async function send(text) {
    const q = (text != null ? text : input).trim();
    if (!q || busy) return;
    setInput(""); if (taRef.current) taRef.current.style.height = "auto";
    const history = messages.filter((m) => m.role === "user" || m.role === "assistant").slice(-8)
      .map((m) => ({ role: m.role, content: m.role === "assistant" ? (m.raw || m.text) : m.text }));
    setMessages((m) => [...m, { role: "user", text: q }]);
    setBusy(true);
    try {
      const msgs = [
        { role: "user", content: buildPreamble() },
        { role: "assistant", content: '{"reply":"Verstanden. Stell mir deine Frage zu diesem Eintrag.","suggestions":[]}' },
        ...history,
        { role: "user", content: q },
      ];
      const res = await fetch("/api/admin-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: msgs, query: q, domain }),
      });
      if (res.ok) {
        const data = await res.json();
        const out = parseResponse(data.text || "");
        const evidence = data.evidence || "skipped"; // "ok" | "no_match" | "error" | "skipped"
        // Show only sources the reply actually cites [n]; on failed retrieval, none.
        const cited = new Set((out.reply.match(/\[(\d+)\]/g) || []).map((s) => Number(s.replace(/\D/g, ""))));
        const all = Array.isArray(data.sources) ? data.sources : [];
        const sources = evidence === "ok" ? (cited.size ? all.filter((s) => cited.has(s.n)) : all) : [];
        setMessages((m) => [...m, { role: "assistant", text: out.reply, suggestions: out.suggestions || [], sources, evidence, raw: JSON.stringify(out) }]);
      } else {
        // Internal employee tool: surface the real error instead of faking a reply.
        const err = await errorFromResponse(res);
        setMessages((m) => [...m, { role: "assistant", error: true, text: err.text, detail: err.detail }]);
      }
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", error: true, text: "Verbindung zum Assistenten fehlgeschlagen — er konnte nicht erreicht werden.", detail: `Netzwerkfehler · ${String((e && e.message) || e)}` }]);
    } finally { setBusy(false); }
  }

  function applySuggestion(s, key) {
    onApply(s.field, s.value);
    setApplied((a) => ({ ...a, [key]: true }));
    window.toast(`„${s.label}“ ins Formular übernommen`, "success");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", overflow: "hidden" }}>
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", borderBottom: "var(--border-subtle)", background: "linear-gradient(120deg, rgba(221,232,230,0.5), transparent)" }}>
        <span style={{ width: 38, height: 38, flex: "none", borderRadius: "var(--radius-md)", background: "var(--evida-deep-teal)", color: "var(--evida-sage)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Ic.sparkles size={20} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 15.5, color: "var(--text-heading)" }}>Evida Assistent</div>
          <div style={{ fontFamily: "var(--font-primary)", fontSize: 12, color: "var(--text-muted)" }}>Belegte Evidenz &amp; Feldwert-Vorschläge</div>
        </div>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", background: "var(--surface-muted)", borderRadius: "var(--radius-pill)", padding: "4px 9px" }} title="Antworten werden mit zitierter Evidenz aus Open Prometheus belegt">
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--evida-positive)" }} /> LLM + Open Prometheus
        </span>
      </div>

      {/* messages */}
      <div ref={scrollRef} style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "18px", display: "flex", flexDirection: "column", gap: 14 }}>
        {messages.map((m, i) => (
          <Message key={i} m={m} applySuggestion={applySuggestion} applied={applied} idx={i} />
        ))}
        {busy && (
          <div style={{ alignSelf: "flex-start", display: "inline-flex", gap: 4, padding: "12px 16px", background: "var(--surface-info)", borderRadius: "16px 16px 16px 4px" }}>
            {[0, 1, 2].map((d) => <span key={d} style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--evida-deep-teal)", animation: `evDots 1.2s ${d * 0.16}s infinite ease-in-out` }} />)}
          </div>
        )}
        {messages.length <= 1 && !busy && quickPrompts && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 2 }}>
            {quickPrompts.map((qp) => (
              <button key={qp} onClick={() => send(qp)} style={{ textAlign: "left", border: "var(--border-subtle)", background: "var(--surface-card)", borderRadius: "var(--radius-md)", padding: "9px 13px", fontFamily: "var(--font-primary)", fontSize: 13, color: "var(--text-heading)", cursor: "pointer", lineHeight: 1.35, boxShadow: "var(--shadow-soft)" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "var(--surface-info)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "var(--surface-card)"}>
                {qp}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* composer */}
      <div style={{ borderTop: "var(--border-subtle)", padding: 14, background: "var(--surface-page)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "8px 8px 8px 14px", boxShadow: "var(--shadow-soft)" }}>
          <textarea ref={taRef} value={input} rows={1} placeholder="Frag den Assistenten…"
            onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(120, e.target.scrollHeight) + "px"; }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            style={{ flex: 1, resize: "none", border: "none", outline: "none", background: "transparent", fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.5, color: "var(--text-body)", padding: "6px 0", maxHeight: 120 }} />
          <button onClick={() => send()} disabled={busy || !input.trim()} aria-label="Senden"
            style={{ width: 38, height: 38, flex: "none", borderRadius: "var(--radius-md)", border: "none", background: input.trim() && !busy ? "var(--evida-deep-teal)" : "var(--surface-muted)", color: input.trim() && !busy ? "#fff" : "var(--text-muted)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: input.trim() && !busy ? "pointer" : "default", transition: "background var(--duration-base) var(--ease-out)" }}>
            <Ic.send size={17} />
          </button>
        </div>
        <p style={{ fontFamily: "var(--font-primary)", fontSize: 11, color: "var(--text-muted)", margin: "8px 4px 0", lineHeight: 1.4 }}>
          Vorschläge sind Orientierung — du behältst die Entscheidungshoheit und prüfst jeden Wert.
        </p>
      </div>
    </div>
  );
}

function Message({ m, applySuggestion, applied, idx }) {
  if (m.role === "user") {
    return (
      <div className="ev-fade-up" style={{ alignSelf: "flex-end", maxWidth: "85%", background: "var(--evida-deep-teal)", color: "#fff", borderRadius: "16px 16px 4px 16px", padding: "10px 14px", fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{m.text}</div>
    );
  }
  if (m.error) {
    return (
      <div className="ev-fade-up" style={{ alignSelf: "flex-start", maxWidth: "92%", display: "flex", gap: 10, background: "var(--evida-risk-soft)", border: "1px solid var(--evida-risk)", borderRadius: "16px 16px 16px 4px", padding: "11px 14px" }}>
        <span style={{ flex: "none", color: "var(--evida-risk)", marginTop: 1 }}><window.Ic.alert size={17} /></span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 13.5, color: "var(--evida-risk)", marginBottom: 3 }}>Assistent nicht verfügbar</div>
          <div style={{ fontFamily: "var(--font-secondary)", fontSize: 14, lineHeight: 1.5, color: "var(--text-body)", whiteSpace: "pre-wrap" }}>{m.text}</div>
          {m.detail && <div style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, lineHeight: 1.45, color: "var(--text-muted)", marginTop: 7, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{m.detail}</div>}
        </div>
      </div>
    );
  }
  return (
    <div className="ev-fade-up" style={{ alignSelf: "flex-start", maxWidth: "92%", display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ background: "var(--surface-info)", color: "var(--text-body)", borderRadius: "16px 16px 16px 4px", padding: "11px 15px", fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{m.text}</div>
      {(m.evidence === "no_match" || m.evidence === "error") && (
        <div style={{ display: "flex", gap: 7, alignItems: "flex-start", paddingLeft: 4, fontFamily: "var(--font-primary)", fontSize: 11.5, lineHeight: 1.45, color: "var(--text-muted)" }}>
          <span style={{ color: "var(--evida-risk)", flex: "none", marginTop: 1 }}><window.Ic.alert size={13} /></span>
          <span>{m.evidence === "error"
            ? "Open Prometheus war nicht erreichbar — Antwort ohne belegte Quellen, bitte eigenständig prüfen."
            : "Open Prometheus lieferte keine passende Evidenz — Antwort ohne belegte Quellen, bitte eigenständig prüfen."}</span>
        </div>
      )}
      {m.sources && m.sources.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 5, paddingLeft: 4 }}>
          <div className="eyebrow" style={{ fontSize: 10.5, marginBottom: 1 }}>Quellen · Open Prometheus</div>
          {m.sources.map((s) => {
            const refText = s.doi ? s.ref.replace(/\s*DOI:\s*\S+\s*$/i, "") : s.ref;
            return (
              <div key={s.n} style={{ display: "flex", gap: 6, fontFamily: "var(--font-primary)", fontSize: 11.5, lineHeight: 1.45, color: "var(--text-muted)" }}>
                <span style={{ fontFamily: "var(--font-mono)", flex: "none", color: "var(--text-heading)" }}>[{s.n}]</span>
                <span style={{ minWidth: 0 }}>
                  {refText}
                  {s.doi && <> · <a href={`https://doi.org/${s.doi}`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--evida-deep-teal)", textDecoration: "none" }}>doi.org/{s.doi}</a></>}
                </span>
              </div>
            );
          })}
        </div>
      )}
      {m.suggestions && m.suggestions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 7, paddingLeft: 4 }}>
          {m.suggestions.map((s, j) => {
            const key = idx + "-" + j; const done = applied[key];
            return (
              <div key={j} style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "9px 10px 9px 13px", boxShadow: "var(--shadow-soft)" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="eyebrow" style={{ fontSize: 10.5, marginBottom: 2 }}>{s.label}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-heading)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{formatVal(s.value)}</div>
                </div>
                <button onClick={() => applySuggestion(s, key)} disabled={done}
                  style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 5, border: "none", borderRadius: "var(--radius-sm)", padding: "7px 11px", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12.5, cursor: done ? "default" : "pointer", background: done ? "var(--evida-positive-soft)" : "var(--evida-deep-teal)", color: done ? "var(--evida-positive)" : "#fff", transition: "background var(--duration-base) var(--ease-out)" }}>
                  {done ? <><window.Ic.check size={14} /> Übernommen</> : <>Übernehmen</>}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatVal(v) { return Array.isArray(v) ? v.join(", ") : String(v); }

function parseResponse(resp) {
  if (typeof resp !== "string") resp = JSON.stringify(resp);
  let txt = resp.trim();
  const fence = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) txt = fence[1].trim();
  const start = txt.indexOf("{"); const end = txt.lastIndexOf("}");
  if (start >= 0 && end > start) txt = txt.slice(start, end + 1);
  try {
    const o = JSON.parse(txt);
    return { reply: o.reply || "Verstanden.", suggestions: Array.isArray(o.suggestions) ? o.suggestions.filter((s) => s && s.field) : [] };
  } catch (e) {
    return { reply: resp.replace(/```[\s\S]*?```/g, "").trim() || "Verstanden.", suggestions: [] };
  }
}

/* Internal tool → surface the real error (status + backend message/detail) so a
   curator can tell whether it's a rate-limit, a missing key, or the service down. */
async function errorFromResponse(res) {
  let error = "", detail = "";
  try {
    const o = await res.json();
    error = o.error || "";
    detail = o.detail || "";
  } catch {
    try { detail = (await res.text()).slice(0, 400); } catch { /* ignore */ }
  }
  const labels = {
    400: "Ungültige Anfrage.",
    403: "Zugriff verweigert (Origin nicht erlaubt).",
    429: "Zu viele Anfragen — Rate-Limit erreicht. Bitte kurz warten.",
    500: "Server nicht konfiguriert (fehlender API-Schlüssel?).",
    502: "Upstream-Fehler — LLM oder Evidenz-Dienst nicht erreichbar.",
  };
  const text = error || labels[res.status] || `Unerwarteter Fehler (HTTP ${res.status}).`;
  const detailLine = [`HTTP ${res.status}`, detail].filter(Boolean).join(" · ");
  return { text, detail: detailLine };
}

Object.assign(window, { AssistantPanel });
