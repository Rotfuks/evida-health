---
name: evida-design
description: Use this skill to generate well-branded interfaces and assets for Evida, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.

Evida is the digital orientation layer for the supplement market — evidence-based, clear, independent, everyday-usable. Calm deep-teal + sage palette on warm off-white, monoline icons, ring-based evidence scores, generously rounded card surfaces. Voice is German, informal „du", precise and never over-promising. The brand principle: *Evidenz statt Versprechen. Orientierung statt Überforderung.*

Key files:
- `readme.md` — full design guide: content fundamentals, visual foundations, iconography, and the file index.
- `styles.css` — global entry point; link it to inherit all tokens and fonts. Imports `tokens/*.css`.
- `tokens/` — colors, typography, spacing/radius/shadow, fonts (Inter · Source Sans 3 · IBM Plex Mono via Google Fonts).
- `components/` — React primitives (core, forms, evidence). Each has a `.d.ts` (props) and `.prompt.md` (usage).
- `ui_kits/app` & `ui_kits/web` — full product recreations (mobile app, marketing site).
- `assets/` — logos, marks, app icon (SVG + PNG).
- `guidelines/` — foundation specimen cards.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. Reference `styles.css` and the tokens; pull the real logos from `assets/`. For icons use Lucide (CDN) at stroke 1.75 with round caps. If working on production code, copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.
