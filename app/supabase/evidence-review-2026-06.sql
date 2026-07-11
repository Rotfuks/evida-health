-- ============================================================================
-- Evida Health — evidence review (Open Prometheus), 2026-06
-- ============================================================================
-- ONE-OFF patch for the LIVE database. NOT part of schema.sql (the seed file
-- already carries these same values for fresh setups). Run once in the Supabase
-- SQL editor, then this file can be deleted.
--
-- Source: each supplement was cross-checked against a cited evidence synthesis
-- from the Open Prometheus medical-evidence service (search_medical_evidence,
-- 35M+ publications). These edits correct over-/understated confidence; the
-- supplements stay 'verified' (live). Idempotent (UPDATE by id; re-runnable).
--
-- Key corrections:
--   • Magnesium: strong → limited (general muscle/nerve benefit without a
--     deficiency is not well established; real support is migraine & DOMS).
--   • Vitamin D: bone-first goals; the immune claim is softened (RCTs unclear).
--   • Omega-3, L-Theanin, Kreatin, Zink, Berberin, Probiotika, Kollagen: note
--     wording aligned with the evidence.
-- ============================================================================

-- Magnesium — downgrade to limited; correct the rating + note.
update public.supplements set
  score = 60, level = 'limited', status = 'Begrenzte Evidenz',
  factors = '[["Studienqualität",62],["Konsistenz",56],["Studiendesign",58],["Relevanz",64]]'::jsonb,
  trend   = '[68,66,64,62,61,60]'::jsonb,
  note = 'Für die allgemeine Muskel- und Nervenfunktion ohne nachgewiesenen Mangel nicht ausreichend belegt; am ehesten belegt für Migräneprophylaxe und Muskelkater.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'mag';

-- Vitamin D — bone-first goals; soften the immune claim (keeps 'strong' for bone).
update public.supplements set
  goals = '["Knochen","Immunsystem"]'::jsonb,
  note = 'Für die Knochengesundheit gut belegt; die Wirkung aufs Immunsystem ist vor allem bei Mangel relevant und in Studien weniger eindeutig. Besonders relevant bei nachgewiesenem Mangel.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'vitd';

-- Omega-3 — secondary prevention is the solid part; primary prevention is mixed.
update public.supplements set
  note = 'Gut belegt vor allem in der Sekundärprävention und zur Senkung der Triglyceride; in der Primärprävention sind die Ergebnisse uneinheitlich. Auf Qualität und Dosierung (EPA/DHA) achten.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'omega3';

-- L-Theanin — evidence is inconsistent, not "konsistent".
update public.supplements set
  note = 'Begrenzte und uneinheitliche Hinweise auf ruhigere Konzentration — oft mit Koffein kombiniert; aussagekräftige klinische Studien fehlen.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'theanin';

-- Kreatin — strong for muscle, weaker for cognition.
update public.supplements set
  note = 'Eines der am besten untersuchten Supplemente — sehr gut belegt für Muskelkraft; die Evidenz für kognitive Effekte ist schwächer.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'krea';

-- Zink — shortens cold duration, not frequency.
update public.supplements set
  note = 'Verkürzt die Erkältungsdauer (nicht deren Häufigkeit), wenn früh begonnen; der Langzeitnutzen ist weniger klar.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'zink';

-- Berberin — meta-analytic support exists (moderate); quality/long-term limited.
update public.supplements set
  note = 'Mehrere Meta-Analysen zeigen moderate Effekte auf Blutzucker und Blutfette; Langzeitdaten und Studienqualität sind begrenzt. Mit ärztlicher Begleitung.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'berberin';

-- Probiotika — high-quality evidence specifically for AAD & IBS (strain-specific).
update public.supplements set
  note = 'Stark stammabhängig; für Antibiotika-bedingten Durchfall und Reizdarm gibt es hochwertige Evidenz, für andere Anwendungen deutlich weniger.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'probiotika';

-- Kollagen — some low-quality skin signal; overall still not robust.
update public.supplements set
  note = 'Für die Hautelastizität gibt es Hinweise, aber nur aus Studien niedriger Qualität; insgesamt derzeit nicht ausreichend belastbar.',
  updated_by = 'Evidenz-Review (Open Prometheus)', updated_at = now()
where id = 'koll';
