# Evida Web — UI kit

Marketing **landing page** for Evida. Self-contained — loads React + Babel from CDN and reuses the shared primitives in `../app/app-ui.jsx`.

## Run
Open `index.html`. Desktop layout, ~1240px content width.

## Sections
- **Nav** — horizontal lockup, links, "Anmelden" + "Kostenlos starten".
- **Hero** — eyebrow, headline *„Evidenz statt Versprechen."*, sub-copy, dual CTAs, trust line; alongside a live evidence-score card (ScoreRing + factor bars + n= chip).
- **So funktioniert Evida** — three steps (Wähle dein Ziel · Sieh die Evidenz · Entscheide bewusst).
- **Markenprinzip** — the four brand values as cards.
- **CTA band** — deep-teal → dark-green gradient call to action.
- **Footer** — lockup, link columns, legal row.

## Files
- `index.html` — entry; mounts `<EvidaSite/>`.
- `web-sections.jsx` — all page sections + `EvidaSite`.
- Reuses `../app/app-ui.jsx` for EBtn, EScoreRing, EBar, ECard, EBadge, icons.
