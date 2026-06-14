# Evida Admin — Kuratoren-Konsole · Dokumentation

> **Hinweis:** Dies ist der **ursprüngliche Design-Draft** (Prototyp). Er hält die Design- und
> UX-Entscheidungen fest. Die **tatsächlich gebaute** Admin-Konsole — mit echtem Supabase-Backend,
> Login + `is_admin()`-Gate, draft/live-Konfiguration und dem `/api/admin-chat`-Assistenten — ist
> dokumentiert in [`../admin/README.md`](../admin/README.md). Einzelne Punkte unten sind im
> Build überholt (z. B. „Anmeldung simuliert", `window.claude.complete`, `localStorage` — produktiv
> nun Supabase-Auth, der `/api/admin-chat`-Proxy und die Postgres-Tabellen).

> Stand: Juni 2026 · Prototyp / Design-Draft
> Diese Datei dokumentiert **jede Designentscheidung und jedes Prinzip**, das in dieser Session
> für die Evida-Admin-Web-App festgelegt wurde, samt Referenz-Screenshots.

Die Admin-App liegt vollständig im Ordner [`admin/`](./admin). Sie wird mit
`admin/index.html` geöffnet. Screenshots liegen unter
[`admin/docs/screenshots/`](./admin/docs/screenshots).

---

## 1. Was ist die Kuratoren-Konsole?

Die **Evida Kuratoren-Konsole** ist die interne Verwaltungs-Web-App hinter der
kundenseitigen Evida-PWA. Fachkurator:innen pflegen damit:

1. den **Supplement-Katalog** (anlegen, bearbeiten, löschen, veröffentlichen), und
2. die **Plan-Engine** — globale Konfiguration **und** die einzelnen Plan-Regeln.

Sie ist bewusst **keine** PWA / kein Phone-App-Mock wie das Kundenprodukt, sondern eine
klassische **Desktop-first-Web-App, die responsiv auch auf dem Smartphone funktioniert**.

### Grundprinzipien (durchgängig angewandt)

| Prinzip | Umsetzung |
|---|---|
| **Evidenz statt Versprechen** | Die App spiegelt die Markenhaltung: Evidenz-Score, Stufen, p-Werte, neutrale Sprache. Keine werblichen Formulierungen. |
| **Alles hinter dem Login** | Ohne Authentifizierung ist nichts erreichbar. Keine Selbst-Registrierung. |
| **4-Augen-Prinzip** | Jede Änderung durchläuft den Lebenszyklus *Entwurf → In Prüfung → Verifiziert*. Veröffentlichen = fachliche Verifizierung mit protokolliertem Namen. |
| **Du behältst die Entscheidungshoheit** | Der KI-Assistent *schlägt vor*; Kurator:innen prüfen und übernehmen bewusst. |
| **Design-System-treu** | Aufbau ausschließlich mit dem gebundenen Evida-Design-System (Farben, Typo, Komponenten). |

---

## 2. Design-System & visuelle Sprache

Alles basiert auf dem **Evida Design System** (`_ds/…`). Keine selbst erfundenen Farben,
Schriften oder Komponenten.

- **Farben:** Deep Teal `#0F3D37` (Primär, Logo, CTAs, Navigation), Sage `#9CAF9B`
  (unterstützender Akzent, Status-Punkte, aktiver Nav-Balken), Warm Off-White `#F6F5F2`
  (Flächen), Soft Mist `#DDE8E6` (Score-/Info-Flächen). Funktionale Farben:
  Grün `#2F7D5B` (positiv/„gut belegt"), Amber `#D8A94A` (begrenzt/Prüfung),
  Terracotta `#B8564D` (Risiko/nicht empfohlen), Data-Blau `#4F6F8F` (Trends/Boost).
- **Typografie:** Inter (UI, Headlines, Buttons), Source Sans 3 (Fließtext/Begründungen),
  IBM Plex Mono (alle Zahlen — Scores, p-Werte, IDs, Prioritäten, Datumsangaben).
- **Form:** großzügige Rundungen, ruhige Karten mit viel Innenabstand, hauchfeine Linien,
  weiche teal-getönte Schatten (nie neutrales Schwarz).
- **Motion:** dezent, funktional (kurze Eases). Score-Ring darf einmalig einschwingen.
  Keine Dauer-Loops.
- **Ikonografie:** monoline, runde Endkappen, Strichstärke 1,75 — eigenes Icon-Set in
  `lib.jsx`, das die Lucide-Spezifikation des Design-Systems nachbildet.
- **Sprache:** Deutsch, informelles **„du"** — konsistent mit der Kunden-App.
- **Keine Emoji.** Bedeutung wird über Farbe, Icons und den Score getragen.

### Logo auf dunklem Grund
Die Mono-Lockup ist dunkelgrau und liest auf Teal nicht. Auf der teal Sidebar / dem
Login-Brand-Panel wird daher die **Icon-Mark in einem weißen Badge** plus weißem
„Evida"-Schriftzug verwendet.

---

## 3. Informationsarchitektur & Navigation

```
Login  ──►  Admin-Shell
                ├── Übersicht (Dashboard + Prüf-Warteschlange)
                ├── Supplemente
                │      └── Supplement-Editor  (Formular ‖ KI-Assistent)
                ├── Plan-Engine  (globale Konfiguration)
                └── Plan-Regeln
                       └── Regel-Editor  (Formular ‖ KI-Assistent)
```

### Navigations-Entscheidungen
- **Volle Deep-Teal-Sidebar mit Labels** auf dem Desktop (klassisch, scanbar für ein Admin-Tool).
- **Plan-Engine und Plan-Regeln sind zwei getrennte Tabs** (bewusst getrennt: globale
  Konfiguration vs. einzelne Regeln). Die Plan-Engine verlinkt zusätzlich per Karte auf die Regeln.
- Aktiver Tab: zarter **Sage-Balken** links + fettere Schrift + leicht erhellte Fläche.
- Oben eine **Top-Bar** mit Breadcrumb und „Produktiv-Katalog"-Indikator.

---

## 4. Screens & Funktionen (mit Screenshots)

### 4.1 Login
![Login – Desktop](./admin/docs/screenshots/desktop-01-login.png)

- Geteilter Screen: links Marken-Panel (Gradient Teal→Dark-Green, Watermark-Mark,
  Claim „Evidenz statt Versprechen."), rechts das Formular.
- **Zwei Wege:** „Mit Google anmelden" (OIDC) **und** E-Mail/Passwort.
- **Keine Registrierung** — explizit kommuniziert. „Passwort vergessen" verweist auf die Administration.
- Für den Prototyp ist die Anmeldung **simuliert** (Hinweistext erklärt: produktiv via Supabase).

### 4.2 Übersicht (Dashboard)
![Dashboard – Desktop](./admin/docs/screenshots/desktop-02-dashboard.png)

- Begrüßung nach Tageszeit, vier **Kennzahlen-Karten** (Supplemente, Plan-Regeln,
  In Prüfung, Verifiziert-Quote) — klickbar als Sprungmarken.
- **Prüf-Warteschlange** (Herzstück des 4-Augen-Prinzips): alle veröffentlichten Einträge
  mit Status „In Prüfung" warten hier; pro Zeile eine direkte **„Verifizieren"**-Aktion.
- Seitenspalte: Katalog-Status-Balken + Assistent-Teaser.

### 4.3 Supplemente — Liste
![Supplemente-Liste – Desktop](./admin/docs/screenshots/desktop-03-supplements-list.png)

- **Datentabelle** im Evida-Stil mit Score-Ring, Zielen, Evidenz-Verdikt, Trend-Sparkline und Status.
- Toolbar: Suche, **Status-Filter** (Alle / Entwurf / Prüfung / Verifiziert mit Zählern), Sortierung.
- Pro Zeile: Duplizieren (→ neuer Entwurf) und Löschen (mit Bestätigungsdialog).

### 4.4 Supplement-Editor (geteilter Screen)
![Supplement-Editor – Desktop](./admin/docs/screenshots/desktop-04-supplement-editor.png)

Der zentrale Arbeitsbereich, **geteilt**:
- **Links das Formular** mit allen Feldern des Datenmodells, gruppiert in Abschnitte:
  *Grunddaten* (Name, ID/Slug, Kategorie, Ziele, Funktion, Einordnung),
  *Evidenz* (Score-Slider + abgeleitete Stufe, Studienzahl, p-Wert, Score-Faktoren),
  *Dosierung & Einnahme* (Dosis-Text, Zeit, Basis fest/pro-kg, Standard-/Min-/Max-Dosis, Einheit),
  *Eignung & Sicherheit* (min. Ernährungsform, Schwangerschaft, Allergene, Mindestalter, Medikamenten-Wechselwirkung).
- **Rechts der KI-Assistent** (siehe Abschnitt 5).
- Bei verifizierten Einträgen: grüner **Provenance-Streifen** „Verifiziert & veröffentlicht von … · Datum".
- Die **Evidenzstufe folgt automatisch dem Score** (≥66 gut belegt · 40–65 begrenzt · <40 nicht empfohlen).

### 4.5 Verifizieren & veröffentlichen (Dialog)
![Verifizieren-Dialog](./admin/docs/screenshots/desktop-05-verify-dialog.png)

- **„Speichern" ist eine Auswahl** mit zwei expliziten Zuständen:
  *Als Entwurf speichern* (privat) und *Zur Prüfung speichern* (in die Warteschlange).
- **„Verifizieren & veröffentlichen"** öffnet einen Bestätigungsdialog, der **wer verifiziert**
  (Name, Rolle, E-Mail) zeigt und eine Pflicht-Checkbox verlangt („Ich habe die fachlichen
  Angaben geprüft …"). Erst dann ist die Aktion auslösbar.
- Beim Freigeben werden **`verifiedBy` (Name)** und **`verifiedAt` (Zeitstempel)** protokolliert.
- Bereits verifizierte Einträge zeigen „Erneut verifizieren".

### 4.6 Plan-Engine (globale Konfiguration)
![Plan-Engine – Desktop](./admin/docs/screenshots/desktop-06-plan-engine.png)

- Globale, deterministische Logik: *Auswahl & Filter* (ausgeschlossene Evidenzstufen,
  Zielrelevanz/Ernährung/Allergene erzwingen), *Ranking & Limits* (Priorisierung,
  Deduplizierung, max. pro Ziel, Plan-Obergrenze, Multi-Ziel-Bonus),
  *Personalisierte Dosierung* (Pro-kg, Aktivitäts-Multiplikator).
- Eigener Status-Streifen + dieselbe Speichern/Verifizieren-Logik.
- Karte am Ende verlinkt auf **Plan-Regeln**.

### 4.7 Plan-Regeln
![Plan-Regeln – Desktop](./admin/docs/screenshots/desktop-07-plan-rules.png)

- Tabelle aller Wenn-dann-Regeln, sortiert nach Priorität: *Aktiv*, *Art*
  (Include / Boost / Flag / Dose), *Wenn* (Profil-Bedingung), *Dann* (Ziel-Supplemente + Effekt),
  *Prio*, *Status*.
- Suche + Typ-Filter.
- **Wichtige Regel:** Nur **verifizierte** Regeln können **aktiv** sein. Bei Entwürfen und
  Einträgen in Prüfung ist der Aktiv-Schalter **gesperrt** (gedimmt, Tooltip
  „Erst nach Verifizierung aktivierbar"); ein Aktivierungsversuch zeigt einen Warn-Toast.

### 4.8 Regel-Editor (geteilter Screen)
![Regel-Editor – Desktop](./admin/docs/screenshots/desktop-08-rule-editor.png)

- Gleiche geteilte Anordnung wie der Supplement-Editor: links Formular, rechts Assistent.
- Formular: *Regeltyp & Priorität* (Include/Boost/Flag/Dose als Auswahlkarten, Prioritäts-Slider,
  Aktiv-Status), *Bedingung — Wenn* (Profilfeld + Werte), *Wirkung — Dann* (Ziel-Supplemente,
  Boost-Gewicht bzw. Dosis-Multiplikator), *Begründung* (erklärbar für Nutzer:innen und Prüfer:innen).
- Der **Aktiv-Schalter ist im Editor erst nach Verifizierung verfügbar**; davor steht
  „Inaktiv — erst nach Verifizierung aktivierbar". Speichern als Entwurf/Prüfung erzwingt inaktiv.

---

## 5. KI-Assistent (Formular ‖ Chat)

Beide Editoren teilen den Screen mit dem **Evida-Assistenten**.

- **Real angebunden:** Der Assistent ruft das eingebaute LLM (`window.claude.complete`) auf,
  mit deutschem, evidenzorientiertem System-Prompt und dem aktuellen Formular-Kontext.
- **Robuster Fallback:** Ist kein LLM verfügbar, antwortet eine gescriptete Logik —
  die Demo bricht nie ab.
- **Vorschläge → Formular:** Antworten enthalten optional **Feld-Vorschläge** (Feld, Wert),
  die per **„Übernehmen"** mit einem Klick ins Formular geschrieben werden. So bleiben Chat
  und Formular eng gekoppelt, ohne Kurator:innen die Kontrolle zu nehmen.
- **Quick-Prompts** beschleunigen den Einstieg.
- Hinweis im Composer: *„Vorschläge sind Orientierung — du behältst die Entscheidungshoheit."*

---

## 6. Save- & Publish-Workflow (Statusmodell)

```
        Speichern ▾
        ┌─────────────┬───────────────────┐
        ▼             ▼                   ▼
   ┌─────────┐   ┌───────────┐     Verifizieren & veröffentlichen
   │ Entwurf │──►│ In Prüfung │──────────────►  ┌────────────┐
   └─────────┘   └───────────┘  (4-Augen,       │ Verifiziert │ ──► live in der App
        ▲             │          protokolliert)  └────────────┘
        └─────────────┴──────────  erneut prüfen lassen  ◄──────┘
```

- **Entwurf** — privat gespeichert, nicht in der Warteschlange.
- **In Prüfung** — veröffentlicht, wartet in der Prüf-Warteschlange auf Verifizierung.
- **Verifiziert** — fachlich geprüft & live; `verifiedBy` + `verifiedAt` sind protokolliert.
- Regeln sind **nur im Status *Verifiziert* aktivierbar**.

---

## 7. Responsive Design

Die App ist **Desktop-first**, funktioniert aber vollständig auf dem Smartphone.
Gesteuert über einen gemeinsamen `useViewport()`-Hook (Breakpoints **720** und **1024 px**),
da Inline-Styles keine `@media`-Queries können.

| Bereich | Desktop / Tablet | Mobil (< 720 px) |
|---|---|---|
| **Navigation** | volle Sidebar; ab < 1100 px Icon-Rail | **Off-Canvas-Drawer** mit Overlay, geöffnet per Hamburger |
| **Listen** | Datentabellen | **Karten-Layout** (gestapelt) |
| **Toolbars** | in einer Reihe | gestapelt, Filter-Chips horizontal scrollbar |
| **Editor** | Formular ‖ Assistent nebeneinander (ab 1024 px) | einspaltig, Umschalter Formular ⇄ Assistent |
| **Editor-Aktionen** | oben rechts im Header | **klebende Aktionsleiste unten** (Speichern ▾ + Verifizieren), Safe-Area-konform |
| **Dashboard** | 4 Kennzahlen, 2-spaltig | 2 Kennzahlen pro Reihe, gestapelt |
| **Login** | geteilter Screen | kompaktes Marken-Panel über dem Formular |

### Mobile Referenz-Screenshots
| | |
|---|---|
| ![Login](./admin/docs/screenshots/mobile-01-login.png) | ![Dashboard](./admin/docs/screenshots/mobile-02-dashboard.png) |
| **Login** (kompaktes Brand-Panel) | **Dashboard** (2-spaltige Kennzahlen) |
| ![Drawer](./admin/docs/screenshots/mobile-03-drawer-nav.png) | ![Supplemente](./admin/docs/screenshots/mobile-04-supplements-cards.png) |
| **Navigations-Drawer** (Off-Canvas) | **Supplemente als Karten** |
| ![Editor](./admin/docs/screenshots/mobile-05-editor-sticky-bar.png) | ![Assistent](./admin/docs/screenshots/mobile-06-assistant.png) |
| **Editor** mit klebender Aktionsleiste | **Assistent** (Vollbild-Umschalter) |
| ![Regeln](./admin/docs/screenshots/mobile-07-rules-cards.png) | |
| **Plan-Regeln als Karten** | |

---

## 8. Tweaks-Panel

Über die Tweaks-Leiste (Werkzeug in der Toolbar) lassen sich live anpassen:
**Akzentfarbe**, **Flächenfarbe**, **Navigationsbreite** (voll/kompakt) und **Rundungen**
(kantig/normal/weich). Werte werden über CSS-Variablen gesetzt, sodass auch die
Design-System-Komponenten mitziehen.

---

## 9. Technischer Aufbau (Kurzüberblick)

Alles im Ordner `admin/`, geladen über `admin/index.html`:

| Datei | Inhalt |
|---|---|
| `index.html` | Shell: lädt React, Babel, Design-System-Bundle + Tokens, Fonts; mountet `AdminRoot`. |
| `lib.jsx` | Icons, Seed-Daten (Datenmodell-Form), Store (localStorage), Router, Toast, `useViewport`, geteilte Primitive (PageHeader, FormSection, Field, ChipPicker, Modal, …). |
| `auth.jsx` | Login-Screen (Google + E-Mail, simuliert). |
| `chat.jsx` | KI-Assistent (LLM + Fallback, Feld-Vorschläge). |
| `dashboard.jsx` | Übersicht + Prüf-Warteschlange. |
| `supplements.jsx` | Liste (Tabelle/Karten) + Supplement-Editor. |
| `plan.jsx` | Plan-Engine-Konfiguration, Regel-Liste + Regel-Editor. |
| `shell.jsx` | Sidebar, Top-Bar, Drawer, `EditorShell` (geteilte Anordnung + Save-Menü + Verify-Dialog), Routing, Tweaks, `AdminRoot`. |

**Persistenz:** Stand wird in `localStorage` gehalten (Key `evida-admin-v3`), inkl. Seed-Daten,
die das Datenmodell aus der Backend-Doku abbilden. Nicht-verifizierte Regeln werden beim
Laden defensiv auf *inaktiv* gesetzt.

---

## 10. Bewusste Grenzen des Prototyps

- **Anmeldung, Persistenz und LLM-Grounding sind illustrativ** (Prototyp), produktiv via
  Supabase (Google OIDC + privates E-Mail-Konto) und der echten Plan-/Katalog-Datenbank.
- Die UI-Kits des Design-Systems sind markentreue Konstruktionen — bei echten Screens/Figma
  werden Details abgeglichen.
- Screenshots sind aus dem laufenden Prototyp gezogen; das Logo-Icon kann im
  Screenshot-Renderer als Platzhalter erscheinen, wird im Browser aber korrekt dargestellt.
