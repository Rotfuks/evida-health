# Evida — Data Model

The Supabase Postgres schema, created by [`supabase/schema.sql`](supabase/schema.sql) — a single
idempotent file that builds the schema, seeds the catalog + rules, sets up the admin workflow
(stages, provenance, the `admins` allowlist + `is_admin()`), and seeds a demo curation state.

## RLS at a glance

Three patterns:

- **Personal data** (`favorites`, `plans`, `plan_checks`) — scoped to the owner:
  `auth.uid() = user_id` for select/insert/update/delete.
- **Curated content** (`supplements`, `plan_rules`, `plan_config`) — the public/customer app
  reads only **published** rows (`stage = 'verified'`, and `variant = 'live'` for config);
  **writes are admins-only** via `is_admin()`. Admins read all stages.
- **Admin allowlist** (`admins`) — readable only by admins; managed from the SQL editor.

`is_admin()` is a `SECURITY DEFINER` helper: `true` when the caller's JWT email is in
`admins`. The browser only ever holds the **anon key** — never the service-role key.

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
| workflow *(admin workflow)* | `stage` (`draft`\|`review`\|`verified`; existing rows backfilled to `verified`, new rows default `draft`), `updated_by`, `verified_by`, `verified_at` |

**`plan_config`** — engine knobs. **Two rows** *(admin workflow)*: `variant = 'live'` (read by the
customer app) and `variant = 'draft'` (the admin workspace); verifying promotes draft→live.
Columns: `excluded_levels` · `max_supplements` · `per_goal_limit` · `multi_goal_bonus` ·
`dedup_by` · `prioritize_by` · `enforce_goal_relevance` · `enforce_diet` ·
`enforce_allergens` · `dosing_personalized` · `activity_high_multiplier` · `stage` ·
`verified_by` · `verified_at`. See [`PLAN-ENGINE.md`](PLAN-ENGINE.md) for meanings/defaults.

**`plan_rules`** — admin-editable content rules
| column | notes |
|---|---|
| `id` | text PK |
| `active` | bool — default `false`; **DB guard:** an `active` rule must be `stage='verified'` |
| `priority` | int |
| `kind` | `include` \| `boost` \| `flag` \| `dose` |
| `cond` | jsonb — flat AND of in-list matches on profile fields, e.g. `{"diet":["Vegan"]}` |
| `target` | jsonb — ids and/or `cat:<category>`, e.g. `["b12","cat:calm"]` |
| `weight` | numeric — boost magnitude (negative deprioritizes) |
| `reason` | text — shown in the plan |
| `dose_mod` | jsonb — e.g. `{"multiplier":1.2,"applies_to":"per_kg"}` |
| workflow *(admin workflow)* | `stage`, `updated_by`, `verified_by`, `verified_at` |

**`admins`** *(admin workflow)* — write-access allowlist
| column | notes |
|---|---|
| `email` | text PK — a curator's login email; `is_admin()` checks the JWT email against this |
| `added_at` | timestamptz |

---

## Setup — `schema.sql`

The whole schema lives in one idempotent file, [`supabase/schema.sql`](supabase/schema.sql)
— run it once in the Supabase SQL editor on a fresh project (no migration sequence to apply
afterwards). It is organised in order (the catalog exists before the FKs and demo state that
reference it):

| Section | What it sets up |
|---|---|
| 1 | `favorites`, `plans`, `plan_checks` + RLS |
| 2 | `supplements` table + RLS + 20-row seed |
| 3 | FKs from `favorites`/`plan_checks` → `supplements(id)` (cascade) |
| 4 | supplement plan-engine attributes (backfilled) + `plan_config` + `plan_rules` (17 seeded rules) |
| 5 | aligns Kreatin's goals to the anamnesis vocabulary so it's selectable |
| 6 | `plan_config.per_goal_limit` |
| 7 | `plan_config.multi_goal_bonus` |
| 8 | admin workflow: `stage`/provenance columns, `plan_config` live+draft split, `admins` + `is_admin()`, admin-write RLS |
| 9 | demo curation state: provenance trail on verified rows, one supplement + one rule in `review`, one draft of each |

> The `admins` seed uses a **placeholder** email. **At deploy time, create the curator login**
> as a Supabase email/password user and add that same address to the `admins` allowlist — see
> [`../DEPLOY.md`](../DEPLOY.md) Part B.

Everything is idempotent (`if not exists` / `on conflict do update` / `add column if not
exists`), so re-running is safe. After running DDL, allow PostgREST ~30s to refresh its
schema cache before the app sees new tables/columns.

> Note: the supplement ids a user marks as "fixed" in the anamnesis are stored inside
> `plans.answers` (JSONB), so they have no foreign key; the engine validates them against
> the loaded catalog at render time.
