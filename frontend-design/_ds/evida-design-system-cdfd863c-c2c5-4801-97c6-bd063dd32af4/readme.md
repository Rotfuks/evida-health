# Evida — Design System

*Stand: Mai 2026 · Arbeitsfassung für Prototyp, Design Sprint und digitale Kommunikation*

Evida is the digital orientation layer for the supplement market: **evidence-based, understandable, everyday-usable.** It helps people make sense of scientific information about supplements and turn it into better day-to-day decisions. Its brand principle: **Evidenz statt Versprechen. Orientierung statt Überforderung.** (Evidence over promises. Orientation over overwhelm.)

Evida is **not** a wellness, spa, or diagnostics brand, and not a medical-treatment or blood-analysis product. Blood values, "Prevent" and wearable modules may later be attached as *optional add-ons* — but the visual and verbal core of Evida stays: orientation, evidence, clarity, and digital everyday-usability.

**Tagline:** Evidence. Clarity. Empowerment.

---

## Sources

This system was reconstructed from the official Evida brand kit (German), provided as a read-only mounted codebase under `brand/`:

- `brand/Brandkit.md` — full styleguide (Markenidee, Farben, Typografie, UI-Prinzipien, Tonalität, Tokens)
- `brand/Brandkit.png` — visual brand board (logo system, palette, UI principles, imagery, tone)
- `brand/Stylecard.png` — logo lockups + color palette card
- `brand/Farbcodes.txt` — extended hex list (incl. Dark Green, Mono Dark Grey)
- `brand/SVG Grafiken/*.svg` — vector reconstructions of the logos (wordmark, icon mark, lockups, app icon, palette)
- `brand/evida-app-icon.png` — app icon render

No live product codebase or Figma file was provided — Evida is at prototype / design-sprint stage. The UI kits in this system are **brand-faithful constructions** built from the styleguide's UI principles, microcopy, and the screen mockups visible on the brand board (Supplement library, evidence score, factors, trend). They are clearly the intended product, but they are interpretations of the styleguide rather than recreations of shipped screens. **If/when real screens or a Figma exist, share them and we'll true these up.**

---

## Content fundamentals

**Language:** The product and brand voice are primarily **German**, with English used for high-level claims/taglines ("Evidence. Clarity. Empowerment."). Address the user with the informal **„du"** ("Wähle dein Ziel…", "Für deine Auswahl relevant.").

**Voice:** Clear, friendly, precise. Never lecturing, never dramatizing, never fear-inducing. Evida gives orientation; the user keeps decision authority (*Entscheidungshoheit*).

**Principles & examples:**
- **Klar** — short sentences, concrete statements, little jargon. *„Gut belegt für dieses Ziel."*
- **Vertrauensvoll** — no exaggeration, no cure claims. *„Die Studienlage ist begrenzt."*
- **Präzise** — cleanly separate evidence, risk, and uncertainty. *„Nicht empfohlen, weil die Evidenz aktuell schwach ist."*
- **Unterstützend** — *„Kann sinnvoll sein, wenn …"*, *„Für deine Auswahl relevant."*
- **Modern** — digital and understandable, but not overly casual.

**Casing:** Sentence case for everything readable. UPPERCASE only for the logo, small labels/eyebrows, and rubrics (with generous letter-spacing). Headlines are sentence case, never all-caps.

**Avoid:** „Dieses Supplement brauchst du unbedingt.", „Garantiert bessere Gesundheit.", „Wissenschaftlich bewiesen" without context, „Biohacke dein Leben", „Ärztlich empfohlen" without basis, gamification language, hype.

**Emoji:** Not used. Status and meaning are carried by monoline icons, color, and the evidence score — never emoji.

**Microcopy patterns:**
| Context | Copy |
|---|---|
| Onboarding | „Wähle dein Ziel und erhalte eine erste evidenzbasierte Orientierung." |
| Score | „Dieser Score fasst Studienqualität, Konsistenz und Zielbezug zusammen." |
| Uncertainty | „Die aktuelle Evidenz ist begrenzt. Wir empfehlen eine vorsichtige Einordnung." |
| Not recommended | „Nicht empfohlen, da Nutzen und Studienlage derzeit nicht ausreichend belastbar sind." |
| Library | „Suche Supplements nach Ziel, Evidenz oder Risiko." |

---

## Visual foundations

**Overall vibe:** calm, precise, digital. A modern decision-aid app — *not* a hospital portal, *not* a wellness app, *not* biohacking hype. White space is an active design tool.

**Color.** Deep Teal `#0F3D37` is the primary brand color — used sparingly but consistently (logo, headers, key CTAs, headings). Sage `#9CAF9B` is a *supporting* accent only (pills, status dots, the brand dot), never a flood fill. Backgrounds are Warm Off-White `#F6F5F2`; cards are white or Soft Stone `#E7E4DF`; Soft Mist `#DDE8E6` backs scores and hover/info surfaces. Text is Mono Dark Grey `#3E4043` (body) and Graphite `#61666B` (secondary). Functional colors are reserved and meaning-bearing: **positive** green `#2F7D5B`, **caution/limited** amber `#D8A94A`, **risk/not-recommended** terracotta `#B8564D`, **data** blue `#4F6F8F`. No neon, no fitness/health brights, no sterile hospital blue-white.

**Type.** Inter for all UI, headlines, navigation, buttons. Source Sans 3 for long-form body / articles / methodology. IBM Plex Mono for everything numeric and analytical — scores, p-values, `n=`, trends, IDs — always visually distinct from prose. Generous line-height (~1.55 body) keeps surfaces quiet. No serifs, no thin weights at small sizes, no playful display faces.

**Spacing & layout.** 4 / 8 / 16 / 24 / 32 / 48 / 64 scale. Lots of inner padding in cards (24px+). Quiet, structured layouts; one main statement per card. Fixed elements: app top bar and bottom tab bar; web sticky nav.

**Corners & cards.** Generously rounded: pills 8px, inputs/small cards 14px, standard cards 20px, large modules 28px. **Cards are the central UI element** — rounded corners, lots of padding, clear title, max one main statement, and evidence / risk / goal-relevance shown separately. Card surface is white, hairline border (`--line-subtle`), and only a soft shadow.

**Elevation.** Restrained, teal-tinted shadows (never neutral black): `--shadow-soft` for resting cards, `--shadow-card` for primary cards, `--shadow-lifted` for overlays. Focus uses a 3px sage ring (`--shadow-focus`).

**Borders.** Hairlines: subtle `rgba(97,102,107,.14)` for neutral dividers; strong `rgba(15,61,55,.28)` for emphasis. Lines are fine and quiet.

**Backgrounds.** Flat, warm off-white. No busy patterns, no decorative gradients on content. The *only* gradient in the system is the subtle Deep Teal → Dark Green (`#0F3D37`→`#082D29`) used inside the logo mark and on dark hero/splash surfaces. Imagery sits on calm surfaces, never behind the logo.

**Motion.** Subtle and functional — fades and short eases (`--ease-out`, 120–320ms). No bounces, no playful spring, no infinite decorative loops. Scores may animate their ring sweep once on appear.

**Hover / press.** Hover = slight darken of the surface (primary button → `--brand-primary-hover`) or a Soft-Mist tint on quiet rows; secondary surfaces lift one shadow step. Press = no big shrink; a gentle settle. Focus is always the sage ring.

**Imagery vibe.** Real everyday usage — people using the app at a table, on the sofa, shopping, planning. Natural soft light, calm color temperature, reduced composition. Neutral supplement product shots. **No** spas/candles, **no** doctors/labs/blood tests in the core brand, **no** esoteric or transformation/fitness imagery, **no** stock-photo smiles. Slightly warm, natural, never clinical.

---

## Iconography

**Style:** monoline, precise, matter-of-fact. Consistent stroke weight, **rounded line caps**, no filled 3D icons, no cartoon/emoji aesthetic. Icons explain function — they don't decorate.

**Implementation:** Evida's brand kit ships no icon font, so this system uses **[Lucide](https://lucide.dev)** via CDN as the icon set — it's the closest faithful match to the brand's monoline + rounded-cap spec. Load `https://unpkg.com/lucide@latest` and call `lucide.createIcons()`, or use individual SVGs. Default stroke width **1.75**, `stroke="currentColor"`, color via the text/brand tokens. **If you adopt a different licensed icon set, swap here and flag it.**

Common mappings (from the styleguide's icon groups):
| Theme | Lucide icon |
|---|---|
| Search | `search` |
| Evidence | `check`, `list`, `circle-dot` |
| Risk | `shield`, `shield-alert` |
| Data | `bar-chart-3`, `trending-up`, `line-chart` |
| Supplement | `pill`, `package` |
| Goal | `compass`, `target`, `flag` |
| Profile | `user`, `sliders-horizontal`, `settings` |

The **brand dot** (a sage filled circle) is a recurring brand element drawn from the logo — it can appear in status indicators, scores, and bullets. Use it intentionally, not decoratively.

**Logos & assets** live in `assets/` — see the index below.

---

## Index / manifest

**Root**
- `styles.css` — global entry point (import manifest; consumers link this)
- `readme.md` — this guide
- `SKILL.md` — Agent-Skill front-matter for portable use

**Tokens** (`tokens/`)
- `colors.css` · `typography.css` · `spacing.css` (spacing + radius + shadow + motion) · `fonts.css` · `base.css`

**Assets** (`assets/`)
- `evida-wordmark.svg`, `evida-icon-mark.svg`, `evida-lockup-horizontal.svg`, `evida-lockup-stacked.svg`, `evida-lockup-mono.svg`, `evida-app-icon.svg`, `evida-app-icon.png`
- `source/` — original brand board, stylecard, palette swatch (reference only)

**Foundation specimen cards** (`guidelines/`) — Colors, Type, Spacing, Brand cards rendered in the Design System tab.

**Components** (`components/`) — reusable React primitives (see each directory's `.prompt.md`):
- `core/` — Button, IconButton, Badge, Tag, Card
- `forms/` — Input, SearchField, Select, Switch
- `evidence/` — ScoreRing, EvidenceBar, StatusLabel, MetricStat — Evida's signature evidence components

**UI kits** (`ui_kits/`)
- `app/` — Evida mobile app: Home & goals, Supplement library, Supplement detail (evidence score)
- `web/` — Evida marketing landing page

> Namespace for `@dsCard` HTML: `window.EvidaDesignSystem_cdfd86`.
