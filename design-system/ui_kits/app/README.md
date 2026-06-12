# Evida App — UI kit

Interactive click-through of the **Evida mobile app**, the brand's core product: an evidence-based supplement-orientation app. Self-contained — loads React + Babel from CDN and the shared primitives in `app-ui.jsx`.

## Run
Open `index.html`. The phone (iOS frame) scales to fit the viewport.

## Flow
- **Start** — greeting, goal chips (Herz, Schlaf, Immunsystem…), "Top Befunde" list with mini score rings. Tap a row → detail.
- **Bibliothek** — search + evidence filters (Alle / Gut belegt / Begrenzt / Nicht empfohlen) over the supplement list.
- **Ziele** — goal grid; selecting one sets the active goal and returns to Start.
- **Profil** — account + settings rows.
- **Detail** — big `ScoreRing`, status verdict, `EvidenceBar` factors, an evidence trend chart, metric stats (n=, p-value, trend), and a sticky "Zur Auswahl hinzufügen" CTA.

## Files
- `index.html` — entry; mounts `<EvidaApp/>` inside the iOS frame, scales to fit.
- `app-ui.jsx` — shared kit primitives + monoline icons (EBtn, EBadge, ETag, EScoreRing, EBar, ECard, Ic*). Mirrors the design-system components using the same tokens so the kit renders standalone.
- `screens.jsx` — screens, supplement data, tab bar, and the `EvidaApp` shell.
- `ios-frame.jsx` — device bezel (starter component).

> The kit's `app-ui.jsx` primitives intentionally mirror the design-system components (`Button`, `Badge`, `ScoreRing`, …). In production code, import the real components from the design system instead; these local copies exist so the kit is verifiable and works as a downloadable artifact.
