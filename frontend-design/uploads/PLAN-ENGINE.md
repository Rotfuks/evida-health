# Evida — Plan Rule Engine

How the personal plan is generated, and how admins can change it **without touching code**.

## Principle

The plan is **derived deterministically** from the saved anamnesis answers — never stored or hardcoded. Two kinds of rules:

- **Structural invariants** — *how* a plan is always built (filtering, dedup, ranking, dosing). They live in the engine ([`generatePlan`](src/app/evida-plan.jsx)) but are **parameterized** by an admin-editable config row (`plan_config`). Admins *tune* them; they can't break them.
- **Content rules** — *which* condition maps to *which* supplement (vegan→B12, low sun→D, …). These are **data rows** in `plan_rules` that admins add / edit / disable freely.

Config + rules are loaded from Supabase at startup (`loadCatalog`) into `window.PLAN_CONFIG` / `window.PLAN_RULES`, so the client-side engine reads them like the catalog.

## Pipeline

```
candidates  = goal matches ∪ include-rule targets ∪ enforced (user) picks
  → ELIGIBILITY   drop by evidence floor / goal-relevance / diet / allergens / pregnancy
                  (enforced picks bypass filters but are FLAGGED instead)
  → RANK          score + Σ(rule boosts)·5 + multi_goal_bonus·(goals covered − 1)  (+ enforced +1000, +include +50)
  → SELECT        keep top `per_goal_limit` per goal + all include/enforced picks
  → DEDUP         one per `category`, highest rank wins; enforced covers its category
  → CAP           optional max_supplements (null = no cap)
  → DOSE          fixed, or per-kg × weight × activity-multiplier, clamped to min/max
  → FLAG          per-item cautions + plan-level cautions
```

## `plan_config` (singleton, public-read)

| field | default | meaning |
|---|---|---|
| `excluded_levels` | `["weak"]` | evidence tiers never auto-selected (still allowed if enforced) |
| `max_supplements` | `null` | hard cap on plan size; null = no cap (dedup controls size) |
| `per_goal_limit` | `1` | max supplements kept per selected goal (top-ranked); enforced/include picks always kept |
| `multi_goal_bonus` | `10` | rank points per *extra* selected goal a supplement covers. High = prefer one supplement covering many goals (consolidate); 0 = independent per-goal winners (more supplements) |
| `dedup_by` | `category` | grouping key for "one per area" |
| `prioritize_by` | `score` | ranking basis |
| `enforce_goal_relevance` | `true` | drop supplements that don't serve a selected goal |
| `enforce_diet` | `true` | apply the diet filter |
| `enforce_allergens` | `true` | apply the allergen filter |
| `dosing_personalized` | `true` | use weight/activity dosing |
| `activity_high_multiplier` | `1.2` | per-kg dose bump at high activity |

## `plan_rules` (rows, public-read)

`kind`: `include` (force a candidate) · `boost` (nudge ranking, negative deprioritizes) · `flag` (plan-level caution) · `dose` (modifier).
`cond`: flat **AND** of in-list matches on profile fields, e.g. `{"diet":["Vegan"]}`. Array fields (goals, deficiencies, allergies) match on intersection.
`target`: list of supplement ids and/or `cat:<category>` tokens, e.g. `["b12","cat:calm"]`.

Seeded rules: vegan→B12, vegan→iron, low-sun→D, low-fish→omega3, high-fish→deprioritize omega3, high-stress→calm+magnesium, poor-sleep→calm, high-activity→creatine/whey/beta-alanine, regular-alcohol→magnesium, declared-deficiency→that nutrient, age 60+→D/B12/whey, high-activity dose ×1.2, pregnancy flag, medication flag.

## Supplement attributes the engine uses

`category` (dedup key), `min_diet` (vegan<vegetarian<pescetarian<omnivore — eligible if `supp ≤ user`), `allergens`, `pregnancy` (safe/caution/avoid), `med_interaction`, `min_age`, and dosing (`dose_basis` fixed/per_kg/na, `dose_value`/`dose_unit`, `dose_per_kg`, `dose_min`/`dose_max`).

## Profile inputs (anamnesis)

goals, gender, age, **weight** (for per-kg dosing), pregnancy, diet, fish, vegetables, alcohol, activity, sleep, stress, sun, smoking, medication, deficiencies, **allergies**, added (enforced picks).

## How an admin changes the plan logic

- **"Recommend vitamin C when someone smokes"** → add a `plan_rules` row: `kind=include`, `cond={"smoking":["Ja"]}`, `target=["vitc"]`, `reason=…`. (Needs a `vitc` catalog entry.)
- **"Allow limited-evidence supplements too"** → `plan_config.excluded_levels = []`.
- **"Cap plans at 6"** → `plan_config.max_supplements = 6`.
- **"Stop deprioritizing omega-3 for fish eaters"** → set that rule's `active=false`.

All take effect on next load — no deploy.

## Notes / limits

- Numeric dose values are **illustrative seed data**, to be curated; the plan always shows the "ersetzt keine ärztliche Beratung" caution.
- The `cond` matcher is intentionally simple (AND of in-list). Richer logic (OR groups, ranges) would extend the matcher in `profileMatches`.
- Enforced "Feste Supplements" picks live inside `plans.answers` (JSONB), so they have no DB foreign key; the engine validates them against the loaded catalog.
