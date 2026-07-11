-- ============================================================================
-- Evida Health — full database setup (single file)
-- ============================================================================
-- Run ONCE in the Supabase SQL editor on a fresh project. This is the SINGLE
-- source of truth — no migration sequence to apply afterwards. It creates the
-- entire schema and seeds a clean, demo-ready starting state:
--   • the public supplement catalog (20-row seed),
--   • the personal tables (favorites, plans, plan_checks) with FKs to the catalog,
--   • the plan engine's config + 17 rules,
--   • the admin workflow (stages, provenance, the admins allowlist + is_admin()),
--   • a demo curation state (§9): verified rows with a varied provenance trail,
--     one supplement + one rule in "review", and one draft of each.
--
-- Everything is idempotent (create-if-not-exists / on-conflict / add-column-
-- if-not-exists / deterministic), so it is safe to re-run. After running, allow
-- PostgREST ~30s to refresh its schema cache before the app sees new tables/columns.
--
-- This consolidates all step-by-step migrations into one file (kept in the order
-- they must run — the catalog exists before the foreign keys and demo state that
-- reference it). See app/DATA-MODEL.md for a column-level reference.
--
-- RLS summary:
--   • favorites / plans / plan_checks      → private, scoped to auth.uid()
--   • supplements / plan_config / plan_rules → public read (admin-write later)
-- ============================================================================


-- ----------------------------------------------------------------------------

-- Evida Health — Phase 3 schema (run once in Supabase → SQL Editor → New query).
-- Three tables for the personal layer, each protected by Row-Level Security so a
-- user can only ever read/write their own rows (auth.uid() = user_id).

-- ── Favorites (+ personal note) ────────────────────────────────────────────
create table if not exists public.favorites (
  user_id       uuid        not null references auth.users (id) on delete cascade,
  supplement_id text        not null,
  note          text        not null default '',
  created_at    timestamptz not null default now(),
  primary key (user_id, supplement_id)
);

alter table public.favorites enable row level security;

drop policy if exists "own favorites" on public.favorites;
create policy "own favorites" on public.favorites
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Plan (exactly one per user; anamnesis answers as JSON) ──────────────────
create table if not exists public.plans (
  user_id      uuid        primary key references auth.users (id) on delete cascade,
  answers      jsonb       not null default '{}'::jsonb,
  generated_at timestamptz not null default now()
);

alter table public.plans enable row level security;

drop policy if exists "own plan" on public.plans;
create policy "own plan" on public.plans
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Plan checks (per-day "taken" markers) ───────────────────────────────────
create table if not exists public.plan_checks (
  user_id       uuid not null references auth.users (id) on delete cascade,
  supplement_id text not null,
  day           date not null default current_date,
  primary key (user_id, supplement_id, day)
);

alter table public.plan_checks enable row level security;

drop policy if exists "own checks" on public.plan_checks;
create policy "own checks" on public.plan_checks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- ----------------------------------------------------------------------------

-- Evida Health — supplement catalog table + seed (run in Supabase → SQL Editor).
-- The catalog is public (anyone can read, logged in or not). Writes are blocked
-- by RLS for now; a future admin UI will add an admin-only write policy.
--
-- The 20-item starting set spans the three evidence tiers. The relative tiers
-- (strong/limited/weak) and the descriptions follow mainstream scientific
-- consensus; the exact numeric scores / study counts / p-values / trends are
-- illustrative seed data for the prototype, to be curated later via the admin UI.

create table if not exists public.supplements (
  id         text primary key,
  sort       int  not null default 0,        -- preserves catalog display order
  name       text not null,
  score      int  not null,
  level      text not null,                   -- strong | limited | weak
  status     text not null,
  goals      jsonb not null default '[]'::jsonb,    -- ["Herz","Gehirn"]
  factors    jsonb not null default '[]'::jsonb,    -- [["Studienqualität",84],…]
  studies    int,
  p          text,
  trend      jsonb not null default '[]'::jsonb,    -- [62,66,70,…]
  dose       text,
  "time"     text,                            -- morning | noon | evening
  note       text,
  func       text,                            -- "Was es macht" explanation
  recos      jsonb not null default '[]'::jsonb,    -- [{"id":"vitd","reason":"…"}]
  updated_at timestamptz not null default now()
);

alter table public.supplements enable row level security;

drop policy if exists "public read" on public.supplements;
create policy "public read" on public.supplements
  for select
  using (true);

-- ── Seed (idempotent: re-running refreshes the starting set) ────────────────
insert into public.supplements (id, sort, name, score, level, status, goals, factors, studies, p, trend, dose, "time", note, func, recos) values
-- ── Tier: Gut belegt (strong) ───────────────────────────────────────────────
('krea', 1, 'Kreatin', 84, 'strong', 'Gut belegt',
  '["Muskelkraft","Kognition"]', '[["Studienqualität",88],["Konsistenz",85],["Studiendesign",80],["Relevanz",82]]',
  154, '0.004', '[70,74,78,80,82,84]', '5 g', 'morning',
  'Eines der am besten untersuchten Supplemente — sehr gut belegt für Muskelkraft; die Evidenz für kognitive Effekte ist schwächer.',
  'Versorgt Muskeln und Gehirn mit schnell verfügbarer Energie — besonders bei Kraft- und Ausdauerbelastung.',
  '[{"id":"omega3","reason":"Beliebte Kombination für Aktive"},{"id":"whey","reason":"Klassische Kombi für Muskelaufbau"}]'),
('omega3', 2, 'Omega-3', 82, 'strong', 'Gut belegt',
  '["Herz","Entzündungsbalance","Gehirn"]', '[["Studienqualität",84],["Konsistenz",79],["Studiendesign",71],["Relevanz",88]]',
  128, '0.028', '[62,66,70,74,78,82]', '1000 mg', 'morning',
  'Gut belegt vor allem in der Sekundärprävention und zur Senkung der Triglyceride; in der Primärprävention sind die Ergebnisse uneinheitlich. Auf Qualität und Dosierung (EPA/DHA) achten.',
  'Mehrfach ungesättigte Fettsäuren (EPA/DHA), die Herz-Kreislauf und die Regulation von Entzündungen unterstützen.',
  '[{"id":"vitd","reason":"Ergänzt Herz & Immunsystem"},{"id":"krea","reason":"Wird oft zusammen genommen"}]'),
('koffein', 3, 'Koffein', 87, 'strong', 'Gut belegt',
  '["Energie","Gehirn","Ausdauer"]', '[["Studienqualität",90],["Konsistenz",88],["Studiendesign",85],["Relevanz",86]]',
  320, '0.001', '[78,80,82,84,86,87]', '100–200 mg', 'morning',
  'Sehr gut belegt für Wachheit, Konzentration und Ausdauerleistung. Wirkung lässt bei Gewöhnung nach; abends meiden.',
  'Blockiert Adenosin-Rezeptoren im Gehirn und steigert kurzfristig Wachheit, Aufmerksamkeit und körperliche Leistung.',
  '[{"id":"theanin","reason":"Zusammen für ruhigen Fokus"}]'),
('whey', 4, 'Whey Protein', 80, 'strong', 'Gut belegt',
  '["Muskeln","Regeneration"]', '[["Studienqualität",84],["Konsistenz",82],["Studiendesign",78],["Relevanz",80]]',
  240, '0.002', '[70,73,75,77,79,80]', '20–30 g', 'morning',
  'Gut belegt für Muskelaufbau und Regeneration, vor allem bei erhöhtem Proteinbedarf oder Training.',
  'Hochwertiges Molkenprotein liefert alle essenziellen Aminosäuren und unterstützt Muskelaufbau und -erhalt.',
  '[{"id":"krea","reason":"Klassische Kombination für Kraft"},{"id":"betaalanin","reason":"Ergänzt das Training"}]'),
('folsaeure', 5, 'Folsäure', 79, 'strong', 'Gut belegt',
  '["Zellbildung","Schwangerschaft"]', '[["Studienqualität",84],["Konsistenz",82],["Studiendesign",78],["Relevanz",80]]',
  142, '0.005', '[68,71,74,76,78,79]', '400 µg', 'morning',
  'In der Schwangerschaft klar empfohlen (Neuralrohrdefekte). Sonst meist über die Ernährung gedeckt.',
  'B-Vitamin (B9) für Zellteilung und Blutbildung; vor und in der Frühschwangerschaft besonders wichtig.',
  '[{"id":"b12","reason":"Wirken im Stoffwechsel zusammen"}]'),
('b12', 6, 'Vitamin B12', 78, 'strong', 'Gut belegt',
  '["Energie","Nerven","Blutbildung"]', '[["Studienqualität",82],["Konsistenz",80],["Studiendesign",74],["Relevanz",84]]',
  165, '0.006', '[66,70,72,74,76,78]', '10–25 µg', 'morning',
  'Wichtig vor allem bei veganer Ernährung und im höheren Alter; bei Mangel klar belegt.',
  'Wasserlösliches Vitamin für Blutbildung, Nervenfunktion und DNA-Synthese — fast nur in tierischen Lebensmitteln.',
  '[{"id":"folsaeure","reason":"Arbeiten im Stoffwechsel zusammen"},{"id":"eisen","reason":"Häufig zusammen bei Müdigkeit geprüft"}]'),
('vitd', 7, 'Vitamin D', 76, 'strong', 'Gut belegt',
  '["Knochen","Immunsystem"]', '[["Studienqualität",78],["Konsistenz",74],["Studiendesign",70],["Relevanz",80]]',
  211, '0.011', '[58,64,68,70,73,76]', '2000 IE', 'morning',
  'Für die Knochengesundheit gut belegt; die Wirkung aufs Immunsystem ist vor allem bei Mangel relevant und in Studien weniger eindeutig. Besonders relevant bei nachgewiesenem Mangel.',
  'Reguliert Kalziumhaushalt, Knochen und Immunfunktion. Der Körper bildet es über Sonnenlicht — im Winter oft zu wenig.',
  '[{"id":"mag","reason":"Unterstützt die Aufnahme"},{"id":"zink","reason":"Häufig kombiniert fürs Immunsystem"}]'),
('eisen', 8, 'Eisen', 74, 'strong', 'Gut belegt',
  '["Energie","Immunsystem","Blutbildung"]', '[["Studienqualität",80],["Konsistenz",76],["Studiendesign",72],["Relevanz",82]]',
  198, '0.008', '[62,66,69,71,73,74]', 'nach Bedarf', 'morning',
  'Nur bei nachgewiesenem Mangel sinnvoll — nicht blind einnehmen. Bei Eisenmangelanämie klar belegt.',
  'Spurenelement und zentraler Baustein von Hämoglobin für den Sauerstofftransport im Blut.',
  '[{"id":"b12","reason":"Häufig zusammen bei Müdigkeit geprüft"}]'),
('ballast', 9, 'Ballaststoffe (Flohsamen)', 73, 'strong', 'Gut belegt',
  '["Darm","Herz","Stoffwechsel"]', '[["Studienqualität",76],["Konsistenz",75],["Studiendesign",70],["Relevanz",78]]',
  110, '0.009', '[62,65,68,70,72,73]', '5–10 g', 'morning',
  'Gut belegt für Verdauung, Cholesterin und Blutzucker. Ausreichend Wasser dazu trinken.',
  'Lösliche Ballaststoffe (z. B. Flohsamen) binden Wasser, fördern die Verdauung und können Cholesterin senken.',
  '[{"id":"probiotika","reason":"Unterstützen gemeinsam die Darmgesundheit"}]'),
('mag', 10, 'Magnesium', 60, 'limited', 'Begrenzte Evidenz',
  '["Muskeln","Nerven","Energie"]', '[["Studienqualität",62],["Konsistenz",56],["Studiendesign",58],["Relevanz",64]]',
  96, '0.034', '[68,66,64,62,61,60]', '300 mg', 'evening',
  'Für die allgemeine Muskel- und Nervenfunktion ohne nachgewiesenen Mangel nicht ausreichend belegt; am ehesten belegt für Migräneprophylaxe und Muskelkater.',
  'Mineralstoff für Muskel- und Nervenfunktion sowie den Energiestoffwechsel. Wird abends gut vertragen.',
  '[{"id":"ashwa","reason":"Gemeinsames Ziel: Stress & Schlaf"},{"id":"vitd","reason":"Sinnvolle Basis-Kombination"}]'),
('betaalanin', 11, 'Beta-Alanin', 70, 'strong', 'Gut belegt',
  '["Ausdauer","Muskeln"]', '[["Studienqualität",74],["Konsistenz",72],["Studiendesign",70],["Relevanz",68]]',
  88, '0.012', '[60,63,65,67,69,70]', '3–6 g', 'morning',
  'Gut belegt für hochintensive Belastungen von 1–4 Minuten. Kann ein harmloses Hautkribbeln auslösen.',
  'Vorstufe von Carnosin im Muskel, das die Übersäuerung bei intensiver Belastung abpuffert.',
  '[{"id":"krea","reason":"Häufig zusammen für Leistung"},{"id":"whey","reason":"Ergänzt das Training"}]'),
-- ── Tier: Begrenzte Evidenz (limited) ───────────────────────────────────────
('zink', 12, 'Zink', 64, 'limited', 'Begrenzte Evidenz',
  '["Immunsystem"]', '[["Studienqualität",66],["Konsistenz",58],["Studiendesign",60],["Relevanz",70]]',
  74, '0.062', '[60,61,63,62,64,64]', '15 mg', 'evening',
  'Verkürzt die Erkältungsdauer (nicht deren Häufigkeit), wenn früh begonnen; der Langzeitnutzen ist weniger klar.',
  'Spurenelement für Immunsystem, Haut und Zellschutz. Kurzfristig sinnvoll, Langzeitnutzen weniger klar.',
  '[{"id":"vitd","reason":"Stärkt das Immunsystem-Bündel"}]'),
('berberin', 13, 'Berberin', 62, 'limited', 'Begrenzte Evidenz',
  '["Stoffwechsel","Herz"]', '[["Studienqualität",64],["Konsistenz",58],["Studiendesign",60],["Relevanz",66]]',
  70, '0.040', '[54,57,59,60,61,62]', '500 mg', 'evening',
  'Mehrere Meta-Analysen zeigen moderate Effekte auf Blutzucker und Blutfette; Langzeitdaten und Studienqualität sind begrenzt. Mit ärztlicher Begleitung.',
  'Pflanzenstoff, der in den Zuckerstoffwechsel eingreift; wird wegen ähnlicher Effekte oft mit Metformin verglichen.',
  '[{"id":"ballast","reason":"Beide wirken auf den Stoffwechsel"}]'),
('probiotika', 14, 'Probiotika', 60, 'limited', 'Begrenzte Evidenz',
  '["Darm","Immunsystem"]', '[["Studienqualität",62],["Konsistenz",54],["Studiendesign",58],["Relevanz",64]]',
  96, '0.045', '[54,56,58,59,60,60]', '1–10 Mrd. KBE', 'morning',
  'Stark stammabhängig; für Antibiotika-bedingten Durchfall und Reizdarm gibt es hochwertige Evidenz, für andere Anwendungen deutlich weniger.',
  'Lebende Mikroorganismen, die die Darmflora unterstützen können — die Effekte hängen stark vom jeweiligen Stamm ab.',
  '[{"id":"ballast","reason":"Ballaststoffe als Nahrung für die Darmflora"}]'),
('curcumin', 15, 'Curcumin', 56, 'limited', 'Begrenzte Evidenz',
  '["Entzündungsbalance","Gelenke"]', '[["Studienqualität",58],["Konsistenz",52],["Studiendesign",54],["Relevanz",60]]',
  84, '0.052', '[48,50,52,54,55,56]', '500 mg', 'morning',
  'Hinweise auf entzündungshemmende Effekte; die Bioverfügbarkeit ist gering (oft mit Piperin kombiniert).',
  'Aktiver Farbstoff der Kurkuma-Wurzel mit entzündungshemmenden Eigenschaften; wird im Körper nur schlecht aufgenommen.',
  '[{"id":"omega3","reason":"Beide werden mit Entzündungsbalance verbunden"}]'),
('q10', 16, 'Coenzym Q10', 52, 'limited', 'Begrenzte Evidenz',
  '["Herz","Energie"]', '[["Studienqualität",54],["Konsistenz",48],["Studiendesign",50],["Relevanz",56]]',
  66, '0.058', '[46,48,49,50,51,52]', '100 mg', 'morning',
  'Begrenzte Evidenz; am ehesten sinnvoll bei Statin-bedingten Muskelbeschwerden.',
  'Körpereigenes Molekül der Energiegewinnung in den Mitochondrien; die Eigenproduktion nimmt mit dem Alter ab.',
  '[{"id":"omega3","reason":"Häufig zusammen für die Herzgesundheit"}]'),
('theanin', 17, 'L-Theanin', 50, 'limited', 'Begrenzte Evidenz',
  '["Stress","Schlaf"]', '[["Studienqualität",52],["Konsistenz",46],["Studiendesign",48],["Relevanz",54]]',
  42, '0.070', '[44,46,47,48,49,50]', '200 mg', 'evening',
  'Begrenzte und uneinheitliche Hinweise auf ruhigere Konzentration — oft mit Koffein kombiniert; aussagekräftige klinische Studien fehlen.',
  'Aminosäure aus grünem Tee, die mit entspannter Wachheit verbunden wird, ohne müde zu machen.',
  '[{"id":"koffein","reason":"Zusammen für ruhigen Fokus"},{"id":"ashwa","reason":"Beide werden mit Stress verbunden"}]'),
('ashwa', 18, 'Ashwagandha', 48, 'limited', 'Begrenzte Evidenz',
  '["Stress","Schlaf"]', '[["Studienqualität",50],["Konsistenz",44],["Studiendesign",42],["Relevanz",56]]',
  38, '0.091', '[40,43,45,46,47,48]', '600 mg', 'evening',
  'Die Studienlage ist begrenzt. Vorsichtige Einordnung empfohlen.',
  'Adaptogen, das mit Stress- und Schlafregulation in Verbindung gebracht wird — die Studienlage ist begrenzt.',
  '[{"id":"mag","reason":"Gemeinsames Ziel: Stress & Schlaf"},{"id":"theanin","reason":"Beide werden mit Entspannung verbunden"}]'),
-- ── Tier: Nicht empfohlen (weak) ────────────────────────────────────────────
('glucosamin', 19, 'Glucosamin', 38, 'weak', 'Nicht empfohlen',
  '["Gelenke"]', '[["Studienqualität",40],["Konsistenz",32],["Studiendesign",36],["Relevanz",42]]',
  58, '0.140', '[40,39,38,38,37,38]', '1500 mg', 'morning',
  'Insgesamt schwache Evidenz für Gelenkbeschwerden; die Studien sind widersprüchlich.',
  'Baustein des Knorpels; als Ergänzung ist der Nutzen bei Gelenkbeschwerden wissenschaftlich umstritten.',
  '[{"id":"koll","reason":"Wird ähnlich für Gelenke beworben"},{"id":"curcumin","reason":"Alternativer Ansatz bei Gelenken"}]'),
('koll', 20, 'Kollagen', 31, 'weak', 'Nicht empfohlen',
  '["Haut","Gelenke"]', '[["Studienqualität",34],["Konsistenz",26],["Studiendesign",28],["Relevanz",36]]',
  22, '0.180', '[33,32,31,31,30,31]', '10 g', 'morning',
  'Für die Hautelastizität gibt es Hinweise, aber nur aus Studien niedriger Qualität; insgesamt derzeit nicht ausreichend belastbar.',
  'Strukturprotein für Haut, Gelenke und Bindegewebe. Belastbarer Nutzen ist derzeit nicht ausreichend belegt.',
  '[{"id":"glucosamin","reason":"Wird ähnlich für Gelenke beworben"}]')
on conflict (id) do update set
  sort = excluded.sort, name = excluded.name, score = excluded.score, level = excluded.level,
  status = excluded.status, goals = excluded.goals, factors = excluded.factors, studies = excluded.studies,
  p = excluded.p, trend = excluded.trend, dose = excluded.dose, "time" = excluded."time",
  note = excluded.note, func = excluded.func, recos = excluded.recos, updated_at = now();


-- ----------------------------------------------------------------------------

-- Evida Health — link the personal tables to the catalog (run in Supabase → SQL Editor).
-- favorites.supplement_id and plan_checks.supplement_id should reference a real
-- row in supplements(id). Adds foreign keys with ON DELETE CASCADE so removing a
-- supplement (future admin action) also removes its favorites/checks.
--
-- Run AFTER 0001 (personal tables) and 0002 (supplements). Idempotent.

-- Defensive: drop any rows that point at a supplement id not in the catalog,
-- otherwise adding the constraint would fail. (Normally there are none, since
-- the app only writes ids from the loaded catalog.)
delete from public.favorites f
  where not exists (select 1 from public.supplements s where s.id = f.supplement_id);
delete from public.plan_checks pc
  where not exists (select 1 from public.supplements s where s.id = pc.supplement_id);

-- favorites.supplement_id → supplements.id
alter table public.favorites
  drop constraint if exists favorites_supplement_id_fkey;
alter table public.favorites
  add constraint favorites_supplement_id_fkey
  foreign key (supplement_id) references public.supplements (id) on delete cascade;

-- plan_checks.supplement_id → supplements.id
alter table public.plan_checks
  drop constraint if exists plan_checks_supplement_id_fkey;
alter table public.plan_checks
  add constraint plan_checks_supplement_id_fkey
  foreign key (supplement_id) references public.supplements (id) on delete cascade;


-- ----------------------------------------------------------------------------

-- Evida Health — dynamic plan rule engine (run in Supabase → SQL Editor).
-- Adds the supplement attributes the engine filters on, plus two admin-editable
-- tables: plan_config (engine knobs, singleton) and plan_rules (content rules).
-- Both are public-read (the engine runs client-side); admin-write comes later.
-- Run AFTER 0002 (supplements). Idempotent.

-- ── 1. New supplement attributes ────────────────────────────────────────────
alter table public.supplements add column if not exists category        text;
alter table public.supplements add column if not exists min_diet        text;   -- vegan|vegetarian|pescetarian|omnivore
alter table public.supplements add column if not exists allergens       jsonb not null default '[]'::jsonb;
alter table public.supplements add column if not exists pregnancy        text;   -- safe|caution|avoid
alter table public.supplements add column if not exists med_interaction boolean not null default false;
alter table public.supplements add column if not exists min_age         int not null default 18;
alter table public.supplements add column if not exists dose_value      numeric;
alter table public.supplements add column if not exists dose_unit       text;
alter table public.supplements add column if not exists dose_basis      text not null default 'fixed'; -- fixed|per_kg|na
alter table public.supplements add column if not exists dose_per_kg     numeric;
alter table public.supplements add column if not exists dose_min        numeric;
alter table public.supplements add column if not exists dose_max        numeric;

-- ── 2. Backfill the 20 supplements ──────────────────────────────────────────
update public.supplements set category='omega3',            min_diet='pescetarian', allergens='["Fisch"]',        pregnancy='safe',    med_interaction=true,  dose_value=1000, dose_unit='mg', dose_basis='fixed', dose_max=3000 where id='omega3';
update public.supplements set category='vitamin_d',         min_diet='vegan',       pregnancy='safe',    med_interaction=false, dose_value=2000, dose_unit='IE', dose_basis='fixed', dose_max=4000 where id='vitd';
update public.supplements set category='stimulant',         min_diet='vegan',       pregnancy='caution', med_interaction=false, dose_unit='mg', dose_basis='per_kg', dose_per_kg=3,    dose_min=100, dose_max=400 where id='koffein';
update public.supplements set category='protein',           min_diet='vegetarian',  allergens='["Milch"]',        pregnancy='caution', med_interaction=false, dose_unit='g',  dose_basis='per_kg', dose_per_kg=0.3,  dose_min=20,  dose_max=40 where id='whey';
update public.supplements set category='folate',            min_diet='vegan',       pregnancy='safe',    med_interaction=false, dose_value=400,  dose_unit='µg', dose_basis='fixed' where id='folsaeure';
update public.supplements set category='vitamin_b12',       min_diet='vegan',       pregnancy='safe',    med_interaction=false, dose_value=25,   dose_unit='µg', dose_basis='fixed' where id='b12';
update public.supplements set category='iron',              min_diet='vegan',       pregnancy='safe',    med_interaction=true,  dose_basis='na' where id='eisen';
update public.supplements set category='fiber',             min_diet='vegan',       pregnancy='safe',    med_interaction=false, dose_value=7,    dose_unit='g',  dose_basis='fixed' where id='ballast';
update public.supplements set category='magnesium',         min_diet='vegan',       pregnancy='safe',    med_interaction=true,  dose_value=300,  dose_unit='mg', dose_basis='fixed', dose_max=350 where id='mag';
update public.supplements set category='endurance',         min_diet='vegan',       pregnancy='caution', med_interaction=false, dose_unit='g',  dose_basis='per_kg', dose_per_kg=0.05, dose_min=3,   dose_max=6 where id='betaalanin';
update public.supplements set category='creatine',          min_diet='vegan',       pregnancy='caution', med_interaction=false, dose_unit='g',  dose_basis='per_kg', dose_per_kg=0.05, dose_min=3,   dose_max=5 where id='krea';
update public.supplements set category='zinc',              min_diet='vegan',       pregnancy='safe',    med_interaction=true,  dose_value=15,   dose_unit='mg', dose_basis='fixed', dose_max=25 where id='zink';
update public.supplements set category='metabolic',         min_diet='vegan',       pregnancy='avoid',   med_interaction=true,  dose_value=500,  dose_unit='mg', dose_basis='fixed' where id='berberin';
update public.supplements set category='probiotic',         min_diet='vegan',       pregnancy='safe',    med_interaction=false, dose_basis='na' where id='probiotika';
update public.supplements set category='anti_inflammatory', min_diet='vegan',       pregnancy='caution', med_interaction=true,  dose_value=500,  dose_unit='mg', dose_basis='fixed' where id='curcumin';
update public.supplements set category='coq10',             min_diet='vegan',       pregnancy='caution', med_interaction=true,  dose_value=100,  dose_unit='mg', dose_basis='fixed' where id='q10';
update public.supplements set category='calm',              min_diet='vegan',       pregnancy='caution', med_interaction=false, dose_value=200,  dose_unit='mg', dose_basis='fixed' where id='theanin';
update public.supplements set category='calm',              min_diet='vegan',       pregnancy='avoid',   med_interaction=false, dose_value=600,  dose_unit='mg', dose_basis='fixed' where id='ashwa';
update public.supplements set category='joint',             min_diet='omnivore',    allergens='["Schalentiere"]', pregnancy='avoid',   med_interaction=false, dose_value=1500, dose_unit='mg', dose_basis='fixed' where id='glucosamin';
update public.supplements set category='joint',             min_diet='omnivore',    pregnancy='caution', med_interaction=false, dose_value=10,   dose_unit='g',  dose_basis='fixed' where id='koll';

-- ── 3. plan_config (engine knobs — singleton) ───────────────────────────────
create table if not exists public.plan_config (
  id                      int primary key default 1,
  excluded_levels         jsonb   not null default '["weak"]'::jsonb,  -- never auto-selected
  max_supplements         int,                                         -- null = no cap
  dedup_by                text    not null default 'category',
  prioritize_by           text    not null default 'score',
  enforce_goal_relevance  boolean not null default true,
  enforce_diet            boolean not null default true,
  enforce_allergens       boolean not null default true,
  dosing_personalized     boolean not null default true,
  activity_high_multiplier numeric not null default 1.2,
  updated_at              timestamptz not null default now(),
  constraint plan_config_singleton check (id = 1)
);
alter table public.plan_config enable row level security;
drop policy if exists "public read" on public.plan_config;
create policy "public read" on public.plan_config for select using (true);
insert into public.plan_config (id) values (1) on conflict (id) do nothing;

-- ── 4. plan_rules (content rules — admin-editable) ──────────────────────────
-- kind:   include (force a candidate) | boost (nudge ranking) | flag (caution) | dose (modifier)
-- cond:   flat AND of in-list matches on profile fields, e.g. {"diet":["Vegan"]}
-- target: ids and/or "cat:<category>" tokens, e.g. ["b12","cat:calm"]
create table if not exists public.plan_rules (
  id         text primary key,
  active     boolean not null default true,
  priority   int     not null default 100,
  kind       text    not null,
  cond       jsonb   not null default '{}'::jsonb,
  target     jsonb   not null default '[]'::jsonb,
  weight     numeric not null default 1,
  reason     text,
  dose_mod   jsonb,
  updated_at timestamptz not null default now()
);
alter table public.plan_rules enable row level security;
drop policy if exists "public read" on public.plan_rules;
create policy "public read" on public.plan_rules for select using (true);

insert into public.plan_rules (id, kind, priority, cond, target, weight, reason, dose_mod) values
('vegan_b12',        'include', 10, '{"diet":["Vegan","Vegetarisch"]}', '["b12"]',                       5, 'Bei pflanzlicher Ernährung schwer über die Nahrung zu decken', null),
('vegan_eisen',      'boost',   20, '{"diet":["Vegan"]}',               '["eisen"]',                     2, 'Pflanzliche Ernährung: erhöhter Eisenbedarf',                   null),
('low_sun_vitd',     'include', 10, '{"sun":["Wenig"]}',                '["vitd"]',                      5, 'Wenig Sonnenlicht',                                            null),
('low_fish_omega3',  'include', 10, '{"fish":["Selten","Nie"]}',        '["omega3"]',                    5, 'Wenig Fisch in der Ernährung',                                 null),
('high_fish_omega3', 'boost',   30, '{"fish":["Regelmäßig"]}',          '["omega3"]',                   -3, 'Bereits über Fisch gedeckt',                                   null),
('high_stress',      'boost',   20, '{"stress":["Hoch"]}',              '["cat:calm","mag"]',            3, 'Für die Stressbalance',                                        null),
('poor_sleep',       'boost',   20, '{"sleep":["Schlecht"]}',           '["cat:calm"]',                  3, 'Für die Schlafbalance',                                        null),
('high_activity',    'boost',   20, '{"activity":["Hoch"]}',            '["krea","whey","betaalanin"]',  3, 'Hohe körperliche Aktivität',                                   null),
('regular_alcohol',  'boost',   20, '{"alcohol":["Regelmäßig"]}',       '["mag"]',                       2, 'Regelmäßiger Alkohol',                                         null),
('def_eisen',        'include',  5, '{"deficiencies":["Eisen"]}',       '["eisen"]',                     8, 'Angegebener Mangel: Eisen',                                    null),
('def_vitd',         'include',  5, '{"deficiencies":["Vitamin D"]}',   '["vitd"]',                      8, 'Angegebener Mangel: Vitamin D',                                null),
('def_b12',          'include',  5, '{"deficiencies":["Vitamin B12"]}', '["b12"]',                       8, 'Angegebener Mangel: Vitamin B12',                              null),
('def_mag',          'include',  5, '{"deficiencies":["Magnesium"]}',   '["mag"]',                       8, 'Angegebener Mangel: Magnesium',                                null),
('age_60',           'boost',   20, '{"age":["60+"]}',                  '["vitd","b12","whey"]',         2, 'Höherer Bedarf im Alter',                                      null),
('dose_activity',    'dose',    40, '{"activity":["Hoch"]}',            '[]',                            0, null,                       '{"multiplier":1.2,"applies_to":"per_kg"}'),
('flag_pregnancy',   'flag',     1, '{"pregnancy":["Schwanger","Stillend"]}', '[]',                      0, 'Schwangerschaft/Stillzeit: bitte jedes Supplement vorab ärztlich abklären.', null),
('flag_medication',  'flag',     1, '{"medication":["Ja"]}',            '[]',                            0, 'Du nimmst dauerhaft Medikamente — mögliche Wechselwirkungen bitte ärztlich prüfen.', null)
on conflict (id) do update set
  active=excluded.active, priority=excluded.priority, kind=excluded.kind, cond=excluded.cond,
  target=excluded.target, weight=excluded.weight, reason=excluded.reason, dose_mod=excluded.dose_mod, updated_at=now();


-- ----------------------------------------------------------------------------

-- Evida Health — align Kreatin's goals to the anamnesis goal vocabulary so the
-- engine can match it (its goals were "Muskelkraft"/"Kognition", which don't
-- substring-match the anamnesis goals "Muskeln"/"Gehirn"). Run after 0002.
update public.supplements set goals = '["Muskeln","Gehirn"]'::jsonb where id = 'krea';


-- ----------------------------------------------------------------------------

-- Evida Health — per-goal supplement limit for the plan engine.
-- Keeps at most N highest-ranked supplements per selected goal (enforced and
-- include-rule picks are always kept on top). Run after 0004. Idempotent.
alter table public.plan_config add column if not exists per_goal_limit int not null default 1;
update public.plan_config set per_goal_limit = 1 where id = 1;


-- ----------------------------------------------------------------------------

-- Evida Health — multi-goal synergy bonus for the plan engine.
-- Adds rank points per EXTRA selected goal a supplement covers, so a supplement
-- that serves several of the user's goals outranks single-goal options. Tunes
-- the plan's tendency: high = prefer one supplement covering many goals
-- (consolidate); 0 = no synergy (independent per-goal winners → more supplements).
-- Run after 0004. Idempotent.
alter table public.plan_config add column if not exists multi_goal_bonus numeric not null default 10;
update public.plan_config set multi_goal_bonus = 10 where id = 1;


-- ----------------------------------------------------------------------------
-- 8. Admin workflow: status/verification + admins allowlist + write RLS
-- ----------------------------------------------------------------------------

create table if not exists public.admins (
  email    text primary key,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- SECURITY DEFINER so it can read the allowlist regardless of RLS (no recursion).
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  );
$$;

drop policy if exists "admins read" on public.admins;
create policy "admins read" on public.admins for select using (public.is_admin());
-- No write policy → manage the allowlist from the Supabase SQL editor only.

-- Seed the curator allowlist. Replace the placeholder with your real curator email
-- (or run this insert from the Supabase SQL editor at deploy time — see DEPLOY.md Part B).
insert into public.admins (email) values ('curator@example.com')
  on conflict (email) do nothing;

-- ── 2. Workflow columns on supplements ─────────────────────────────────────
-- Add stage defaulting to 'verified' so existing live rows stay published, then
-- switch the default to 'draft' for future (admin-created) rows.
alter table public.supplements add column if not exists stage       text not null default 'verified';
alter table public.supplements alter column stage set default 'draft';
alter table public.supplements add column if not exists updated_by  text;
alter table public.supplements add column if not exists verified_by text;
alter table public.supplements add column if not exists verified_at timestamptz;

-- ── 3. Workflow columns on plan_rules (+ "active ⇒ verified" guard) ─────────
alter table public.plan_rules add column if not exists stage       text not null default 'verified';
alter table public.plan_rules alter column stage set default 'draft';
alter table public.plan_rules alter column active set default false;     -- new rules start inactive
alter table public.plan_rules add column if not exists updated_by  text;
alter table public.plan_rules add column if not exists verified_by text;
alter table public.plan_rules add column if not exists verified_at timestamptz;
alter table public.plan_rules drop constraint if exists plan_rules_active_verified;
alter table public.plan_rules add constraint plan_rules_active_verified
  check (active = false or stage = 'verified');

-- ── 4. plan_config → 'live' + 'draft' variants ─────────────────────────────
alter table public.plan_config drop constraint if exists plan_config_singleton;
alter table public.plan_config add column if not exists variant     text;
alter table public.plan_config add column if not exists stage       text not null default 'verified';
alter table public.plan_config add column if not exists verified_by text;
alter table public.plan_config add column if not exists verified_at timestamptz;
update public.plan_config set variant = 'live' where id = 1 and variant is null;
-- editable draft copy of the live config
insert into public.plan_config (id, excluded_levels, max_supplements, per_goal_limit, multi_goal_bonus,
       dedup_by, prioritize_by, enforce_goal_relevance, enforce_diet, enforce_allergens,
       dosing_personalized, activity_high_multiplier, variant, stage)
  select 2, excluded_levels, max_supplements, per_goal_limit, multi_goal_bonus,
       dedup_by, prioritize_by, enforce_goal_relevance, enforce_diet, enforce_allergens,
       dosing_personalized, activity_high_multiplier, 'draft', 'draft'
  from public.plan_config where id = 1
  on conflict (id) do nothing;
create unique index if not exists plan_config_variant_uidx on public.plan_config (variant);

-- ── 5. RLS: public reads only verified/live; admins read all + write ───────
-- supplements
drop policy if exists "public read"          on public.supplements;
drop policy if exists "read verified or admin" on public.supplements;
create policy "read verified or admin" on public.supplements
  for select using (stage = 'verified' or public.is_admin());
drop policy if exists "admin write" on public.supplements;
create policy "admin write" on public.supplements
  for all using (public.is_admin()) with check (public.is_admin());

-- plan_rules
drop policy if exists "public read"          on public.plan_rules;
drop policy if exists "read verified or admin" on public.plan_rules;
create policy "read verified or admin" on public.plan_rules
  for select using (stage = 'verified' or public.is_admin());
drop policy if exists "admin write" on public.plan_rules;
create policy "admin write" on public.plan_rules
  for all using (public.is_admin()) with check (public.is_admin());

-- plan_config
drop policy if exists "public read"     on public.plan_config;
drop policy if exists "read live or admin" on public.plan_config;
create policy "read live or admin" on public.plan_config
  for select using (variant = 'live' or public.is_admin());
drop policy if exists "admin write" on public.plan_config;
create policy "admin write" on public.plan_config
  for all using (public.is_admin()) with check (public.is_admin());


-- ============================================================================
-- 9. Demo curation state (so the admin console shows a lived-in workflow)
-- ============================================================================
-- Gives the Kuratoren-Konsole a realistic starting point: a varied provenance
-- trail on verified rows, one supplement + one rule "in review", and one draft
-- of each — i.e. all three workflow stages (draft → review → verified) present.
-- Deterministic (hash of the id, not random()) and on-conflict-safe, so re-running
-- this file reproduces the exact same state. Provenance names are illustrative.
--
-- Curators pool: Dr. Katharina Berg · Sophie Lorenz · Dr. Aylin Demir ·
--                Marco Frank · Dr. Jonas Weiß. Dates spread over ~Apr–Jun 2026.

-- 9a. Put one supplement + one rule into "review" (the Prüf-Warteschlange).
--   • berberin: no other supplement references it in recos, so hiding it can't
--     create a dangling recommendation in the customer app.
--   • age_60 rule: also set inactive — the DB guard requires active ⇒ verified.
update public.supplements set stage = 'review', verified_by = null, verified_at = null
where id = 'berberin';
update public.plan_rules set stage = 'review', active = false, verified_by = null, verified_at = null
where id = 'age_60';

-- 9b. Stamp a provenance trail on the verified catalog + rules (curator + date
--     from the id hash), and an editor (no verifier yet) on the review rows.
update public.supplements set
  verified_by = (array['Dr. Katharina Berg','Sophie Lorenz','Dr. Aylin Demir','Marco Frank','Dr. Jonas Weiß'])[1 + (abs(hashtext(id)) % 5)],
  updated_by  = (array['Dr. Katharina Berg','Sophie Lorenz','Dr. Aylin Demir','Marco Frank','Dr. Jonas Weiß'])[1 + (abs(hashtext(id)) % 5)],
  verified_at = date '2026-04-01' + ((abs(hashtext(id)) % 72) * interval '1 day'),
  updated_at  = date '2026-04-01' + ((abs(hashtext(id)) % 72) * interval '1 day')
where stage = 'verified';
update public.supplements set
  updated_by = 'Sophie Lorenz', updated_at = date '2026-06-10', verified_by = null, verified_at = null
where stage = 'review';
update public.plan_rules set
  verified_by = (array['Dr. Katharina Berg','Sophie Lorenz','Dr. Aylin Demir','Marco Frank','Dr. Jonas Weiß'])[1 + (abs(hashtext(id)) % 5)],
  updated_by  = (array['Dr. Katharina Berg','Sophie Lorenz','Dr. Aylin Demir','Marco Frank','Dr. Jonas Weiß'])[1 + (abs(hashtext(id)) % 5)],
  verified_at = date '2026-04-01' + ((abs(hashtext(id)) % 72) * interval '1 day'),
  updated_at  = date '2026-04-01' + ((abs(hashtext(id)) % 72) * interval '1 day')
where stage = 'verified';
update public.plan_rules set
  updated_by = 'Marco Frank', updated_at = date '2026-06-11', verified_by = null, verified_at = null
where stage = 'review';
update public.plan_config set
  verified_by = 'Dr. Katharina Berg', verified_at = date '2026-05-28', updated_at = date '2026-05-28'
where stage = 'verified' and variant = 'live';

-- 9c. One draft supplement + one draft rule (work-in-progress, no verifier).
--     Drafts are private: the customer app never sees them (RLS shows only verified).
insert into public.supplements
  (id, sort, name, score, level, status, goals, factors, studies, p, trend, dose, "time", note, func, recos,
   category, min_diet, allergens, pregnancy, med_interaction, min_age,
   dose_value, dose_unit, dose_basis, dose_per_kg, dose_min, dose_max,
   stage, updated_by, updated_at, verified_by, verified_at)
values
  ('vitc', 21, 'Vitamin C', 58, 'limited', 'Begrenzte Evidenz',
   '["Immunsystem","Haut"]', '[["Studienqualität",60],["Konsistenz",54],["Studiendesign",56],["Relevanz",62]]',
   130, '0.050', '[50,52,54,55,57,58]', '500 mg', 'morning',
   'Hinweise auf eine kürzere Erkältungsdauer; ein breiter Nutzen bei Gesunden ist begrenzt belegt.',
   'Wasserlösliches Antioxidans; unterstützt Immunfunktion, Kollagenbildung und die Eisenaufnahme.',
   '[]',
   'vitamin', 'vegan', '[]', 'safe', false, 0,
   500, 'mg', 'fixed', null, null, 1000,
   'draft', 'Sophie Lorenz', date '2026-06-12', null, null)
on conflict (id) do nothing;

insert into public.plan_rules
  (id, active, priority, kind, cond, target, weight, reason, dose_mod,
   stage, updated_by, updated_at, verified_by, verified_at)
values
  ('smoker_vitc', false, 25, 'include', '{"smoking":["Ja"]}', '["vitc"]', 5,
   'Rauchen erhöht den Vitamin-C-Bedarf — als Kandidat aufnehmen.', null,
   'draft', 'Marco Frank', date '2026-06-12', null, null)
on conflict (id) do nothing;
