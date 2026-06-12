import React from "react";

/* Evida — Health Assistant (chat). Grounded in the supplement catalogue.
   Uses window.claude.complete when available, with a graceful scripted fallback
   so the demo never breaks. German, evidence-first, calm voice. */

// Compact catalogue context for grounding the model.
function evidaCatalogContext() {
  return SUPPS.map(s =>
    `${s.name}: Evidenz-Score ${s.score}/100 (${s.status}); Ziele: ${s.goals.join(", ")}; Studien n=${s.studies}; Hinweis: ${s.note}`
  ).join("\n");
}

const EVIDA_SYSTEM = `Du bist der Evida Health Assistant. Antworte auf Deutsch, klar, freundlich und präzise — im Sinne von „Evidenz statt Versprechen, Orientierung statt Überforderung". Nutze das informelle „du".
Regeln:
- Stütze dich auf die folgenden Katalogdaten und allgemeine, vorsichtige Orientierung. Erfinde keine Studien oder Zahlen.
- Nenne den Evidenz-Score, wenn er hilft.
- Keine Heilversprechen, kein Hype, nicht dramatisieren. Trenne Nutzen, Unsicherheit und Risiko sauber.
- Bei medizinischen oder Dosierungsfragen weise freundlich auf ärztliche Beratung hin.
- Halte Antworten kurz: 2–4 Sätze. Keine Emojis, keine Aufzählung außer wenn nötig.

Katalogdaten:
${"${CTX}"}`;

// Scripted fallback when the model is unavailable.
function evidaFallbackReply(q) {
  const lc = q.toLowerCase();
  const hit = SUPPS.find(s => lc.includes(s.name.toLowerCase()))
    || SUPPS.find(s => s.goals.some(g => lc.includes(g.toLowerCase())));
  if (hit) {
    return `${hit.name} hat einen Evidenz-Score von ${hit.score}/100 — Status „${hit.status}". ${hit.note} Für Dosierung und individuelle Fragen ist ärztliche Beratung sinnvoll.`;
  }
  return `Dazu finde ich im Katalog gerade keinen klaren Befund. Du kannst mich nach konkreten Supplements (z. B. Omega-3, Magnesium) oder Zielen (z. B. Schlaf, Immunsystem) fragen — ich ordne dann die Studienlage ein.`;
}

// Which catalogue items does a reply reference? → tappable source chips.
function referencedSupps(text) {
  return SUPPS.filter(s => text.toLowerCase().includes(s.name.toLowerCase())).slice(0, 3);
}

const SUGGESTED = ["Was hilft beim Schlaf?", "Lohnt sich Kollagen?", "Omega-3 für das Herz?", "Was passt zu mehr Energie?"];

const IcSend = (p) => <EvIcon {...p}><path d="M12 19V5M6 11l6-6 6 6" /></EvIcon>;

function ChatBubble({ role, text, open }) {
  if (role === "user") {
    return (
      <div style={{ alignSelf: "flex-end", maxWidth: "82%", background: "var(--evida-deep-teal)", color: "#fff", borderRadius: "16px 16px 4px 16px", padding: "10px 14px", fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.5 }}>{text}</div>
    );
  }
  const refs = open ? referencedSupps(text) : [];
  return (
    <div style={{ alignSelf: "flex-start", maxWidth: "88%", display: "flex", gap: 9 }}>
      <img src="assets/evida-icon-mark.svg" alt="" style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--evida-soft-mist)", padding: 4, flex: "none", boxSizing: "border-box" }} />
      <div>
        <div style={{ background: "#fff", border: "var(--border-subtle)", boxShadow: "var(--shadow-soft)", borderRadius: "16px 16px 16px 4px", padding: "11px 15px", fontFamily: "var(--font-secondary)", fontSize: 14.5, lineHeight: 1.55, color: "var(--evida-mono-dark)" }}>{text}</div>
        {refs.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {refs.map(s => (
              <span key={s.id} onClick={() => open && open(s.id)} style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer", background: "#fff", border: "var(--border-subtle)", borderRadius: 999, padding: "5px 10px 5px 6px", fontFamily: "var(--font-primary)", fontWeight: 600, fontSize: 12.5, color: "var(--evida-deep-teal)" }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", background: { strong: "var(--evida-positive)", limited: "var(--evida-neutral)", weak: "var(--evida-risk)" }[s.level], color: "#fff", fontFamily: "var(--font-mono)", fontSize: 9.5, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{s.score}</span>
                {s.name}
                <IcArrowUR size={14} />
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ alignSelf: "flex-start", display: "flex", gap: 9, alignItems: "center" }}>
      <img src="assets/evida-icon-mark.svg" alt="" style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--evida-soft-mist)", padding: 4, flex: "none", boxSizing: "border-box" }} />
      <div style={{ background: "#fff", border: "var(--border-subtle)", boxShadow: "var(--shadow-soft)", borderRadius: "16px 16px 16px 4px", padding: "13px 16px", display: "flex", gap: 5 }}>
        {[0, 1, 2].map(i => <span key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--evida-sage)", animation: `evidaBlink 1.2s ${i * 0.18}s infinite ease-in-out` }} />)}
      </div>
    </div>
  );
}

function ChatScreen({ open, seed = [] }) {
  const [msgs, setMsgs] = React.useState(seed);
  const [val, setVal] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const scrollRef = React.useRef(null);
  const started = msgs.length > 0;

  React.useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [msgs, busy]);

  async function send(text) {
    const q = (text || "").trim();
    if (!q || busy) return;
    const next = [...msgs, { role: "user", text: q }];
    setMsgs(next); setVal(""); setBusy(true);
    let reply;
    try {
      // The system prompt + catalog grounding live server-side in /api/chat;
      // the client only sends the conversation. Scripted fallback on any failure.
      const history = next.map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (res.ok) { const data = await res.json(); reply = data.reply; }
    } catch (e) { reply = null; }
    if (!reply || !reply.trim()) reply = evidaFallbackReply(q);
    setBusy(false);
    setMsgs(m => [...m, { role: "assistant", text: reply.trim() }]);
  }

  return (
    <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", background: "var(--evida-off-white)" }}>
      <Header sub="Evida Health Assistant" title="Assistent"
        right={<span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--evida-graphite)", background: "var(--evida-soft-mist)", borderRadius: 8, padding: "4px 8px" }}>Beta</span>} />

      <div ref={scrollRef} style={{ flex: 1, overflow: "auto", padding: "0 18px", paddingBottom: TABBAR_H + 76 }}>
        {!started && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 6 }}>
            <ChatBubble role="assistant" text="Hallo! Ich ordne die Studienlage zu Supplements für dich ein — evidenzbasiert und ohne Verkaufsinteresse. Was möchtest du wissen?" />
            <div style={{ marginTop: 4 }}>
              <div className="eyebrow" style={{ marginBottom: 8, marginLeft: 4 }}>Beliebte Fragen</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {SUGGESTED.map(s => (
                  <span key={s} onClick={() => send(s)} style={{ cursor: "pointer", background: "#fff", border: "var(--border-subtle)", boxShadow: "var(--shadow-soft)", borderRadius: 999, padding: "9px 14px", fontFamily: "var(--font-primary)", fontWeight: 500, fontSize: 13.5, color: "var(--evida-deep-teal)" }}>{s}</span>
                ))}
              </div>
            </div>
          </div>
        )}
        {started && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 6 }}>
            {msgs.map((m, i) => <ChatBubble key={i} role={m.role} text={m.text} open={open} />)}
            {busy && <TypingDots />}
          </div>
        )}
      </div>

      {/* input bar */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: TABBAR_H - 8, padding: "10px 18px 12px", background: "linear-gradient(to top, var(--evida-off-white) 72%, transparent)" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 9, background: "#fff", border: "var(--border-subtle)", borderRadius: 24, padding: "6px 6px 6px 16px", boxShadow: "var(--shadow-soft)" }}>
          <input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === "Enter") send(val); }}
            placeholder="Frag den Evida-Assistenten …"
            style={{ flex: 1, border: "none", outline: "none", background: "transparent", padding: "9px 0", fontFamily: "var(--font-primary)", fontSize: 15, color: "var(--evida-mono-dark)" }} />
          <button onClick={() => send(val)} aria-label="Senden" disabled={!val.trim() || busy}
            style={{ width: 38, height: 38, flex: "none", borderRadius: "50%", border: "none", cursor: val.trim() && !busy ? "pointer" : "default", background: val.trim() && !busy ? "var(--evida-deep-teal)" : "var(--evida-soft-stone)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", transition: "background var(--duration-base) var(--ease-out)" }}>
            <IcSend size={19} />
          </button>
        </div>
        <p style={{ fontFamily: "var(--font-secondary)", fontSize: 11, lineHeight: 1.4, color: "var(--evida-graphite)", textAlign: "center", margin: "8px 8px 0" }}>
          Orientierung auf Basis der Evida-Daten — ersetzt keine ärztliche Beratung.
        </p>
      </div>
    </div>
  );
}

// Pre-filled conversation for the canvas showcase frame (no live calls).
const CHAT_SEED = [
  { role: "user", text: "Was hilft wirklich beim Schlaf?" },
  { role: "assistant", text: "Für Schlaf ist die Lage gemischt: Ashwagandha hat nur einen Evidenz-Score von 48/100 (begrenzte Evidenz) — die Studienlage ist dünn, eine vorsichtige Einordnung ist angebracht. Magnesium (71/100) ist besser belegt für Muskel- und Nervenfunktion und wird oft abends genommen. Für anhaltende Schlafprobleme ist ärztliche Abklärung sinnvoll." },
  { role: "user", text: "Und Omega-3 fürs Herz?" },
  { role: "assistant", text: "Omega-3 ist mit 82/100 gut belegt — konsistente Studienlage für Herz und Entzündungsbalance. Achte auf Qualität und Dosierung. Soll ich es zu deinen Favoriten hinzufügen?" },
];

function ChatShowcase({ open }) {
  return <ChatScreen open={open} seed={CHAT_SEED} />;
}

Object.assign(window, { ChatScreen, ChatShowcase, CHAT_SEED, evidaCatalogContext, evidaFallbackReply });
