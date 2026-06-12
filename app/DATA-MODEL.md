# Evida — Data Model

The Supabase Postgres schema, created by the migrations in
[`supabase/migrations/`](supabase/migrations) (run in order in the SQL editor).

## RLS at a glance

Two protection patterns:

- **Personal data** (`favorites`, `plans`, `plan_checks`) — Row-Level Security scopes
  every row to its owner: `auth.uid() = user_id` for select/insert/update/delete.
- **Shared, read-only data** (`supplements`, `plan_config`, `plan_rules`) — public read
  (`using (true)`); the browser loads it with the anon key. **No write policy** → only
  the SQL editor / service role can change it (until an admin UI adds an admin-only
  write policy).

The browser only ever holds the **anon key** (safe by design) — never the service-role key.

---

## Tables

### Personal layer (per user, RLS-scoped)

**`favorites`** — bookmarked supplements + personal note
| column | type | notes |
|---|---|---|
| `user_id` | uuid | FK → `auth.users`, part of PK |
| `supplement_id` | text | FK → `supplements(id)` ON DELETE CASCADE, part of PK |
| `note` | text | personal note (default `''`) |
| `created_at` | timestamptz | |

**`plans`** — exactly one plan per user
| column | type | notes |
|---|---|---|
| `user_id` | uuid | PK, FK → `auth.users` |
| `answers` | jsonb | the anamnesis answers; the plan is *derived* from these, not stored |
| `generated_at` | timestamptz | |

**`plan_checks`** — per-day "taken" markers
| column | type | notes |
|---|---|---|
| `user_id` | uuid | FK → `auth.users`, part of PK |
| `supplement_id` | text | FK → `supplements(id)` ON DELETE CASCADE, part of PK |
| `day` | date | part of PK; existence of a row = taken that day |

### Shared layer (public read)

**`supplements`** — the catalog (20 seeded rows)
| group | columns |
|---|---|
| identity / display | `id` (PK), `sort`, `name`, `status` |
| evidence | `score`, `level` (`strong`\|`limited`\|`weak`), `factors` (jsonb), `studies`, `p`, `trend` (jsonb) |
| content | `goals` (jsonb), `note`, `func` ("Was es macht"), `recos` (jsonb `[{id,reason}]`) |
| plan-engine attrs | `category` (dedup key), `min_diet` (`vegan`<`vegetarian`<`pescetarian`<`omnivore`), `allergens` (jsonb), `pregnancy` (`safe`\|`caution`\|`avoid`), `med_interaction` (bool), `min_age` |
| dosing | `dose` (legacy text), `time` (`morning`\|`noon`\|`evening`), `dose_value`, `dose_unit`, `dose_basis` (`fixed`\|`per_kg`\|`na`), `dose_per_kg`, `dose_min`, `dose_max` |

**`plan_config`** — engine knobs (singleton, `id = 1`)
`excluded_levels` · `max_supplements` · `per_goal_limit` · `multi_goal_bonus` ·
`dedup_by` · `prioritize_by` · `enforce_goal_relevance` · `enforce_diet` ·
`enforce_allergens` · `dosing_personalized` · `activity_high_multiplier`.
See [`PLAN-ENGINE.md`](PLAN-ENGINE.md) for meanings/defaults.

**`plan_rules`** — admin-editable content rules
| column | notes |
|---|---|
| `id` | text PK |
| `active` | bool |
| `priority` | int |
| `kind` | `include` \| `boost` \| `flag` \| `dose` |
| `cond` | jsonb — flat AND of in-list matches on profile fields, e.g. `{"diet":["Vegan"]}` |
| `target` | jsonb — ids and/or `cat:<category>`, e.g. `["b12","cat:calm"]` |
| `weight` | numeric — boost magnitude (negative deprioritizes) |
| `reason` | text — shown in the plan |
| `dose_mod` | jsonb — e.g. `{"multiplier":1.2,"applies_to":"per_kg"}` |

---

## Setup — `schema.sql`

The whole schema lives in one idempotent file, [`supabase/schema.sql`](supabase/schema.sql)
— run it once in the Supabase SQL editor on a fresh project. It consolidates what were
seven step-by-step migrations, in order:

| Section | What it sets up |
|---|---|
| 1 | `favorites`, `plans`, `plan_checks` + RLS |
| 2 | `supplements` table + RLS + 20-row seed |
| 3 | FKs from `favorites`/`plan_checks` → `supplements(id)` (cascade) |
| 4 | supplement plan-engine attributes (backfilled) + `plan_config` + `plan_rules` (17 seeded rules) |
| 5 | aligns Kreatin's goals to the anamnesis vocabulary so it's selectable |
| 6 | `plan_config.per_goal_limit` |
| 7 | `plan_config.multi_goal_bonus` |

Everything is idempotent (`if not exists` / `on conflict do update` / `add column if not
exists`), so re-running is safe. After running DDL, allow PostgREST ~30s to refresh its
schema cache before the app sees new tables/columns.

> Note: the supplement ids a user marks as "fixed" in the anamnesis are stored inside
> `plans.answers` (JSONB), so they have no foreign key; the engine validates them against
> the loaded catalog at render time.
