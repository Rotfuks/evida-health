# Evida Health — Frontend-Dokumentation

*Entstehung, Prinzipien und Designentscheidungen einer mobilen Web-App (PWA)*

> Diese Dokumentation begleitet den im Projekt entstandenen, klickbaren Frontend-Prototyp von **Evida Health**. Sie hält fest, **was** gebaut wurde, vor allem aber **warum** — also die Prinzipien und Entscheidungen, die schrittweise zum Ergebnis geführt haben.

---

## 1. Projektkontext & Zielbild

**Evida Health** ist eine App, die Menschen helfen soll, **Klarheit über Nahrungsergänzungsmittel (Supplements)** zu gewinnen — sowohl über einzelne Mittel als auch über die eigene Supplement-Basis insgesamt.

In dieser Iteration lag der Fokus ausschließlich auf dem **Frontend**: eine **mobil optimierte Web-App (PWA)** — also eine typische App-Erfahrung, die jedoch im Browser läuft.

**Leitprinzip der Marke (aus dem Evida Design System):**

> **Evidenz statt Versprechen. Orientierung statt Überforderung.**
> *(Tagline: Evidence · Clarity · Empowerment)*

Dieses Prinzip ist die wichtigste Entscheidungsgrundlage des gesamten Projekts. Jede UI- und Produktentscheidung wurde daran gemessen: Schafft sie ehrliche Orientierung — oder erzeugt sie Hype, Druck oder Überforderung?

### Designgrundlage
Es wurde **nicht auf der grünen Wiese** entworfen, sondern konsequent auf dem bestehenden **Evida Design System** aufgebaut (Farben, Typografie, Spacing, Komponenten, Tonalität). Das sichert Markenkonsistenz und verhindert beliebige „AI-Slop"-Gestaltung.

Zentrale visuelle Grundlagen:
- **Farben:** Deep Teal `#0F3D37` (Primär), Sage `#9CAF9B` (unterstützender Akzent), Warm Off-White `#F6F5F2` (Flächen), funktionale Farben für Evidenz/Risiko (Grün/Amber/Terrakotta).
- **Typografie:** Inter (UI/Headlines), Source Sans 3 (Fließtext), IBM Plex Mono (alles Numerische/Analytische — Scores, `n=`, Werte).
- **Sprache & Ton:** durchgehend **Deutsch**, informelles „du", klar, vertrauensvoll, präzise, ohne Heilversprechen, ohne Emoji.
- **Karten** als zentrales UI-Element, großzügige Rundungen, ruhige Flächen, dezente teal-getönte Schatten.

---

## 2. Vorgehen & Methodik

Das Projekt verlief **iterativ und entscheidungsgetrieben**: Statt ein fertiges Konzept vorzulegen, wurde in jeder Runde eine konkrete Frage geklärt, umgesetzt, geprüft und auf Basis des Feedbacks verfeinert.

1. **Scope-Klärung** über strukturierte Fragen (Umfang, Auth-Flow, Tabs, Plan-Modell, gewünschte Varianten).
2. **Exploration in Varianten:** Schlüssel-Screens wurden zunächst in 2–3 Richtungen gebaut und auf einer **Design-Canvas** nebeneinander zum Vergleich gestellt.
3. **Entscheidung pro Dimension:** Der Nutzer wählte je Aspekt eine Richtung; die Gewinner wurden in **einen** finalen Flow verdichtet.
4. **Verfeinerung** einzelner Funktionen (Anamnese, Plan, Favoriten, Startseite) in Folge-Runden.
5. **Verifikation** nach jeder Runde (Render-Checks, Klick-Durchläufe, separater Prüf-Durchlauf).

**Methodische Entscheidung:** Varianten wurden nicht als lose Einzeldateien, sondern als vergleichbare Artboards in einem Dokument gebaut — so konnte direkt nebeneinander bewertet werden.

---

## 3. Informationsarchitektur & Navigation

### 3.1 Öffentlich vs. persönlich — die zentrale Architekturentscheidung
Die wichtigste strukturelle Entscheidung der Session:

- **Der Supplement-Katalog ist öffentliche Information.** Stöbern, Suchen, Detailansicht und der Assistent funktionieren **ohne Konto**.
- **Nur Persönliches erfordert Login:** Favoriten speichern, „Mein Plan" und „Profil".

**Begründung:** Wissen über Supplements soll offen zugänglich sein (passt zu „Orientierung"). Ein Login-Wall vor dem Katalog wäre eine künstliche Hürde. Der Login erscheint deshalb **kontextbezogen und erst bei Bedarf** — und erklärt jeweils, *warum* er nötig ist (z. B. „Melde dich an, um deinen persönlichen Plan zu nutzen").

Konsequenzen im UI:
- Gated Tabs (Plan, Profil) tragen ein kleines **Schloss-Icon**, solange man ausgeloggt ist.
- Klick auf das Lesezeichen, „Plan" oder „Profil" öffnet ein **kontextuelles Login-Overlay**; nach Anmeldung landet man genau dort, wohin man wollte.
- **Login per OIDC** (Google / Apple) — Evida speichert **keine eigenen Passwörter**. „Weiter ohne Konto" bleibt möglich.

### 3.2 Navigation: 5 Tabs
Nach Abwägung (3 Tabs + Segment vs. 4–5 Tabs) fiel die Entscheidung auf **fünf Tabs**, weil das klarer funktioniert:

**Start · Bibliothek · Assistent · Plan · Profil**

---

## 4. Die Funktionen im Einzelnen (mit Begründung)

### 4.1 Start (Home) — ein Navigations-Hub
**Entscheidung & Begründung:** Eine frühe Version zeigte auf der Startseite eine ziel-gefilterte Supplement-Liste. Diese wurde **verworfen**, weil sie faktisch „die Suche, nur schlechter" war (kein echter Suchwert, redundant zur Bibliothek). Die Startseite wurde stattdessen als **Navigations-Hub** neu konzipiert: Sie zeigt, *was man tun kann*, und stellt die wichtigsten Informationen in den Mittelpunkt.

Inhalte:
- Datierte Begrüßung (ausgeloggt „Willkommen bei Evida", eingeloggt „Guten Morgen, …").
- **Katalogsuche** (führt in die Bibliothek — Suche lebt dort, wo sie hingehört).
- **„Frag den Evida-Assistenten"** als prominenter Einstieg.
- **Plan-Status, der sich anpasst:** entweder „Noch kein persönlicher Plan" (→ Anamnese) oder **„Als Nächstes dran"** mit den nächsten fälligen Supplements.
- **„Supplement des Tages"** — täglich wechselnd, direkt merkbar.

**Detail-Entscheidung:** Bereits abgehakte Plan-Einträge verschwinden auf der Startseite aus „Als Nächstes dran"; sind alle genommen, erscheint „Heute erledigt". (Erfordert geteilten Zustand zwischen Plan- und Start-Ansicht.)

### 4.2 Bibliothek — der öffentliche Katalog
Durchsuchbarer Katalog aller Supplements mit **Suchleiste** und **Filtern nach Evidenz und Risiko** (gut belegt / begrenzt / nicht empfohlen). Jeder Eintrag zeigt Score und Verdikt. Öffentlich zugänglich.

### 4.3 Supplement-Detail — Evidenz, die Vertrauen schafft
**Entscheidung & Begründung:** Für die Darstellung des **Evidenz-Scores** wurden drei Varianten exploriert (Ring / Skala-Spektrum / „Verdikt zuerst"). Gewählt wurde **„Verdikt zuerst" (Variante C)**, weil sie *mehr relevante Information auf einen Blick* liefert und den Score besser mit dem verknüpft, worauf es ankommt: **dem Verdikt**. Das schafft mehr Vertrauen als eine isolierte Zahl.

Aufbau: Verdikt zuerst (z. B. „Gut belegt"), Score als **Beleg** (z. B. 82/100, `n=128`), Abschnitt **„Was den Score stützt"** (Studienqualität, Konsistenz, Studiendesign, Relevanz) und ein **Evidenz-Trend** über 12 Monate. Keine Heilversprechen.

### 4.4 Evida Assistent (Chat) — neue Funktion
**Entscheidung & Begründung:** Zusätzlich zur Suche wurde ein **Chat-Assistent** eingeführt, der **aktiv Fragen zu Supplements** auf Basis der internen Evida-Daten beantwortet — nicht nur Profile durchsucht.

Eigenschaften:
- Beantwortet natürliche Fragen („Was hilft beim Schlaf?") **evidenzbasiert**, in der Evida-Tonalität (du, klar, kein Hype).
- Antworten ordnen die Studienlage ein, nennen **Score-Bezug** und zeigen **Quellen-Chips** zu den referenzierten Supplements (zurück zur Detailseite).
- Verweist bei medizinischen/Dosierungsfragen freundlich auf **ärztliche Beratung**.
- Öffentlich nutzbar (kein Login nötig).

### 4.5 Mein Plan — ein anamnesegetriebener Plan
**Entscheidung & Begründung:** „Plan" und „Favoriten" wurden bewusst als **zwei getrennte Funktionen** definiert (ein häufiges Missverständnis aufgelöst).

Der Plan funktioniert so:
- Es gibt **genau einen** persönlichen Plan.
- Er wird zu Beginn über einen **Anamnese-Fragebogen** erzeugt.
- Am Ende der Anamnese können gezielt Supplements **fest aufgenommen** werden.
- Der Plan ist **editierbar** — Bearbeiten führt zurück in die Anamnese; nach Änderung einer Antwort wird der Plan **neu erzeugt**.

**Prinzip-Entscheidung (wichtig):** Der Plan ist **nicht manuell feintunebar**. Man **vertraut der Anamnese** und muss nicht selbst zum Experten werden — genau das ist der Sinn der App. Änderungen laufen ausschließlich über die Anamnese.

**Vertrauens-Entscheidung:** Damit man nicht blind vertraut, enthält der Plan einen Abschnitt **„Warum genau diese Auswahl?"** — er erklärt je Supplement, *was es macht* und *warum es zu einem passt*.

#### Anamnese-Fragebogen
**Entscheidung & Begründung:** Bewusst **knapp gehalten** (max. ~15 Fragen; lieber 10–15 wirklich gut als mehr). Recherche zu üblichen Assessment-Dimensionen (Geschlecht, Alter, Aktivität, Ernährung, Rauchen, BMI/Gesundheit, Schwangerschaft/Stillzeit) floss ein. Umgesetzt als **5 Schritte mit je ~4 Fragen** (keine Scroll-Nötigung, kein „eine Frage pro Slide"-Leerlauf):
1. **Über dich** — Ziele, Geschlecht, Altersgruppe, (bedingt) Schwangerschaft/Stillzeit.
2. **Ernährung** — Ernährungsweise, Fisch-Häufigkeit, Obst/Gemüse, Alkohol.
3. **Lebensstil** — Aktivität, Schlaf, Stress, Sonne.
4. **Gesundheit** — Rauchen, bekannte Nährstoffmängel, dauerhafte Medikamente.
5. **Feste Supplements** — inkl. Schnellauswahl **„Aus deinen Favoriten"**.

**Sicherheits-Entscheidung:** Bedingte Fragen (Schwangerschaft nur bei „Weiblich") und **Sicherheits-Hinweise** im Plan (Wechselwirkungen bei Medikamenten; Schwangerschaft/Stillzeit ärztlich abklären; nicht-katalogisierte Mängel wie Eisen/B12 kennzeichnen).

### 4.6 Favoriten — gemerkte Liste mit Notizen
**Entscheidung & Begründung:** Eine **eigene, vom Plan unabhängige** Liste gemerkter Supplements (per Lesezeichen aus der Detailseite). 

- **„Ähnliche Supplements":** Aus der Favoritenliste werden — analog zu „ähnliche Songs" am Ende einer Spotify-Playlist — passende Empfehlungen zum Stöbern abgeleitet (explizit als Anregung, nicht als Empfehlung markiert).
- **Persönliche Notizen:** Je Favorit kann eine Notiz hinterlegt werden (z. B. Dosis, Marke, Erfahrung) — macht die Liste persönlich.
- **Brücke statt Kopplung:** Favoriten sind nicht an den Plan gekoppelt, lassen sich aber über die Anamnese-Schnellauswahl **„übernehmen"** — die natürlichere Richtung.

### 4.7 Profil
Konto-Bereich: Zugriff auf Favoriten und Plan, Datenschutz & Quellen, Einstellungen — plus dezente, **optionale Partnerangebote** (z. B. Bluttest, Smartwatch) als spätere Add-ons.

### 4.8 Zugang / Login
Kontextuelles OIDC-Login (Google/Apple) wie in Abschnitt 3.1 beschrieben.

---

## 5. Strukturelle & technische Entscheidungen

### 5.1 Prototyp vs. Vergleichs-Canvas (Scroll-Problem)
**Problem:** Der voll klickbare Prototyp ließ sich zunächst nicht scrollen. Ursache: Er lag in einer **Design-Canvas** (Pan/Zoom-Fläche), die Artboards als **statische** Frames behandelt und Scroll-Events abfängt — ungeeignet für eine echte, scrollbare App.

**Entscheidung:** Auftrennung nach Zweck:
- **`Evida App.html`** — der **echte, vollbild- und scrollbare interaktive Prototyp** (Gerät füllt den Viewport; App scrollt intern; Statusleiste oben, Tab-Leiste + Home-Indicator unten).
- **`Evida Overview.html`** — die **Vergleichs-Canvas** der Screen-Varianten als Referenz/Doku; Rahmen 1 ist eine Startkarte, die in den interaktiven Prototyp führt. Beide Dateien sind verlinkt.

### 5.2 Variantenführung als Tweaks/Vergleich
Neue Versionen und Richtungen wurden konsequent **vergleichbar** angelegt (Canvas-Artboards), statt als getrennte Dateien — so blieb Bewertung und Verdichtung zu einem finalen Flow möglich.

---

## 6. Inhaltsdaten
Inhaltlich wurde mit den **7 Supplements** des Design-System-Kits gearbeitet (u. a. Omega-3, Vitamin D, Magnesium, Kreatin, Zink, Ashwagandha, Kollagen) — jeweils mit Evidenz-Score, Status/Verdikt, Zielbezug, Studienzahl und kurzer Einordnung. Zusätzlich wurde je Supplement eine **„Was es macht"-Erklärung** für den Plan ergänzt.

---

## 7. Bewusst NICHT in dieser Iteration
Um den Fokus zu halten, wurden bewusst zurückgestellt:
- Vollständiger **Plan-Kalender** (Wochen-/Monatsansicht, Tagesdetail).
- **Kuratoren-/Admin-Oberfläche** zur Datenpflege (eigene Web-Oberfläche).
- Reale **Datenpersistenz** — Favoriten-Notizen und „genommen"-Status liegen im Prototyp im Sitzungsspeicher (Reset bei Reload). Würde bei echter Anbindung persistiert.

---

## 8. Liste der getroffenen Schlüsselentscheidungen (Kurzfassung)

| # | Entscheidung | Begründung |
|---|---|---|
| 1 | Aufbau strikt auf dem Evida Design System | Markenkonsistenz, kein beliebiges Design |
| 2 | Katalog + Assistent öffentlich, nur Persönliches mit Login | Wissen offen halten; Hürden vermeiden |
| 3 | Kontextuelles OIDC-Login, „warum"-erklärt, keine Passwörter | Vertrauen, geringe Reibung |
| 4 | 5 Tabs (Start · Bibliothek · Assistent · Plan · Profil) | Klarheit vor Verdichtung |
| 5 | Startseite als Navigations-Hub (keine Ziel-Liste) | Liste war „Suche, nur schlechter" |
| 6 | Evidenz-Score „Verdikt zuerst" (Variante C) | mehr Info auf einen Blick, mehr Vertrauen |
| 7 | Neuer Chat-Assistent auf Basis interner Daten | aktives Fragen statt nur Suche |
| 8 | Plan und Favoriten sind getrennte Funktionen | unterschiedliche Zwecke |
| 9 | Genau ein Plan, anamnesegetrieben, editierbar | klare, persönliche Orientierung |
| 10 | Plan nicht manuell feintunebar | man vertraut der Anamnese — Sinn der App |
| 11 | Abschnitt „Warum genau diese Auswahl?" im Plan | informiertes statt blindes Vertrauen |
| 12 | Anamnese knapp: 5 Schritte × ~4 Fragen, mit Sicherheits-Flags | Orientierung statt Überforderung |
| 13 | Favoriten mit persönlichen Notizen + „Ähnliche" | persönliche, nützliche Liste |
| 14 | Interaktiver Prototyp getrennt von der Vergleichs-Canvas | echte Scroll-/App-Erfahrung |

---

## 9. Projektdateien (Überblick)
- **`Evida App.html`** — interaktiver, scrollbarer Prototyp (Hauptdeliverable).
- **`Evida Overview.html`** — Vergleichs-Canvas der Screen-Varianten (Referenz/Doku).
- **`Evida Feature Deck.html`** — Foliendeck, das jede Funktion mit Screenshot erklärt.
- **`Evida Capture.html`** — Hilfs-Harness zum Erzeugen sauberer Screen-Screenshots.
- Komponenten/Logik: `evida-kit.jsx`, `evida-data.jsx`, `evida-screens-main.jsx`, `evida-plan.jsx`, `evida-chat.jsx`.

---

*Stand: Juni 2026 · Erstellt begleitend zum Frontend-Prototyp von Evida Health.*
