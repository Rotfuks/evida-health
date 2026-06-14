/* Evida Admin — shared library: icons, seed data, store/router, toast, primitives.
   Everything attaches to window so the other babel scripts can use it. */

const DS = window.EvidaDesignSystem_cdfd86 || {};
const { Button, Card, Badge, Tag, Input, Select, Switch, SearchField, ScoreRing, EvidenceBar, StatusLabel, MetricStat, IconButton } = DS;

/* ------------------------------------------------------------------ *
 * Monoline icons (Lucide spec: 1.75 stroke, round caps)
 * ------------------------------------------------------------------ */
const Icon = ({ size = 20, stroke = 1.75, children, style, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style} className={className}>
    {children}
  </svg>
);
const Ic = {
  grid:   (p) => <Icon {...p}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></Icon>,
  pill:   (p) => <Icon {...p}><path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z"/><path d="m8.5 8.5 7 7"/></Icon>,
  sliders:(p) => <Icon {...p}><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/></Icon>,
  check:  (p) => <Icon {...p}><path d="m5 12 5 5L20 6"/></Icon>,
  checkCheck:(p) => <Icon {...p}><path d="m2 12 4.5 4.5L15 8"/><path d="m13 12 3 3 6-7"/></Icon>,
  clock:  (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></Icon>,
  edit:   (p) => <Icon {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></Icon>,
  trash:  (p) => <Icon {...p}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></Icon>,
  plus:   (p) => <Icon {...p}><path d="M12 5v14M5 12h14"/></Icon>,
  search: (p) => <Icon {...p}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></Icon>,
  chevR:  (p) => <Icon {...p}><path d="m9 6 6 6-6 6"/></Icon>,
  chevL:  (p) => <Icon {...p}><path d="m15 6-6 6 6 6"/></Icon>,
  chevD:  (p) => <Icon {...p}><path d="m6 9 6 6 6-6"/></Icon>,
  logout: (p) => <Icon {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></Icon>,
  user:   (p) => <Icon {...p}><circle cx="12" cy="8" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></Icon>,
  sparkles:(p) => <Icon {...p}><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z"/></Icon>,
  send:   (p) => <Icon {...p}><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></Icon>,
  x:      (p) => <Icon {...p}><path d="M18 6 6 18M6 6l12 12"/></Icon>,
  info:   (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/></Icon>,
  shield: (p) => <Icon {...p}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/></Icon>,
  shieldCheck:(p) => <Icon {...p}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/></Icon>,
  alert:  (p) => <Icon {...p}><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></Icon>,
  save:   (p) => <Icon {...p}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/></Icon>,
  copy:   (p) => <Icon {...p}><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></Icon>,
  sort:   (p) => <Icon {...p}><path d="m7 4 0 16M4 17l3 3 3-3M17 20l0-16M14 7l3-3 3 3"/></Icon>,
  filter: (p) => <Icon {...p}><path d="M3 5h18l-7 8v6l-4-2v-4z"/></Icon>,
  menu:   (p) => <Icon {...p}><path d="M3 6h18M3 12h18M3 18h18"/></Icon>,
  flag:   (p) => <Icon {...p}><path d="M4 21V4h13l-2 4 2 4H4"/></Icon>,
  target: (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></Icon>,
  zap:    (p) => <Icon {...p}><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></Icon>,
  chart:  (p) => <Icon {...p}><path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 4-6"/></Icon>,
  beaker: (p) => <Icon {...p}><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7 16h10"/></Icon>,
  arrowR: (p) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6"/></Icon>,
  arrowL: (p) => <Icon {...p}><path d="M19 12H5M11 18l-6-6 6-6"/></Icon>,
  google: (p) => (
    <svg width={p?.size||18} height={p?.size||18} viewBox="0 0 24 24" style={p?.style}>
      <path fill="#4285F4" d="M22.5 12.2c0-.7-.06-1.4-.18-2.06H12v3.9h5.9a5 5 0 0 1-2.18 3.3v2.74h3.52c2.06-1.9 3.26-4.7 3.26-7.88z"/>
      <path fill="#34A853" d="M12 23c2.94 0 5.42-.97 7.23-2.64l-3.52-2.73c-.98.66-2.23 1.05-3.71 1.05-2.85 0-5.27-1.92-6.13-4.51H2.22v2.83A11 11 0 0 0 12 23z"/>
      <path fill="#FBBC05" d="M5.87 14.17a6.6 6.6 0 0 1 0-4.23V7.1H2.22a11 11 0 0 0 0 9.9z"/>
      <path fill="#EA4335" d="M12 5.2c1.6 0 3.04.55 4.17 1.63l3.12-3.12C17.42 1.98 14.94 1 12 1A11 11 0 0 0 2.22 7.1l3.65 2.84C6.73 7.35 9.15 5.2 12 5.2z"/>
    </svg>
  ),
};

/* ------------------------------------------------------------------ *
 * Vocabulary / option sets
 * ------------------------------------------------------------------ */
const GOALS = ["Herz", "Schlaf", "Immunsystem", "Energie", "Stress", "Muskeln", "Gehirn", "Knochen", "Entzündungsbalance", "Haut", "Gelenke", "Kognition", "Nerven"];
const LEVELS = [{ value: "strong", label: "Gut belegt" }, { value: "limited", label: "Begrenzte Evidenz" }, { value: "weak", label: "Nicht empfohlen" }];
const DIETS = [{ value: "vegan", label: "Vegan" }, { value: "vegetarian", label: "Vegetarisch" }, { value: "pescetarian", label: "Pescetarisch" }, { value: "omnivore", label: "Omnivor" }];
const PREGNANCY = [{ value: "safe", label: "Unbedenklich" }, { value: "caution", label: "Mit Vorsicht" }, { value: "avoid", label: "Meiden" }];
const TIMES = [{ value: "morning", label: "Morgens" }, { value: "noon", label: "Mittags" }, { value: "evening", label: "Abends" }];
const DOSE_BASES = [{ value: "fixed", label: "Fest" }, { value: "per_kg", label: "Pro kg Körpergewicht" }, { value: "na", label: "Nicht anwendbar" }];
const CATEGORIES = [
  { value: "fatty_acids", label: "Fettsäuren" }, { value: "vitamin", label: "Vitamine" },
  { value: "mineral", label: "Mineralstoffe" }, { value: "performance", label: "Leistung" },
  { value: "adaptogen", label: "Adaptogene" }, { value: "protein", label: "Protein" },
  { value: "structural", label: "Struktur / Bindegewebe" },
];
const RULE_KINDS = [
  { value: "include", label: "Include — Kandidat erzwingen" },
  { value: "boost", label: "Boost — Ranking anheben" },
  { value: "flag", label: "Flag — Plan-Hinweis" },
  { value: "dose", label: "Dose — Dosis-Modifikator" },
];
/* Profile fields available to a rule condition (anamnesis vocabulary). */
const COND_FIELDS = [
  { key: "diet", label: "Ernährung", options: ["Vegan", "Vegetarisch", "Pescetarisch", "Omnivor"] },
  { key: "activity", label: "Aktivität", options: ["Niedrig", "Mittel", "Hoch"] },
  { key: "stress", label: "Stress", options: ["Niedrig", "Mittel", "Hoch"] },
  { key: "sleep", label: "Schlaf", options: ["Gut", "Mittel", "Schlecht"] },
  { key: "sun", label: "Sonnenlicht", options: ["Viel", "Mittel", "Wenig"] },
  { key: "fish", label: "Fischkonsum", options: ["Selten", "Manchmal", "Oft"] },
  { key: "alcohol", label: "Alkohol", options: ["Nie", "Gelegentlich", "Regelmäßig"] },
  { key: "smoking", label: "Rauchen", options: ["Nein", "Ja"] },
  { key: "pregnancy", label: "Schwangerschaft", options: ["Nein", "Ja"] },
  { key: "medication", label: "Medikation", options: ["Nein", "Ja"] },
  { key: "age", label: "Altersgruppe", options: ["18–29", "30–44", "45–59", "60+"] },
  { key: "gender", label: "Geschlecht", options: ["Weiblich", "Männlich", "Divers"] },
  { key: "goals", label: "Ziele", options: GOALS },
];

/* ------------------------------------------------------------------ *
 * Seed data — full data-model shape
 * ------------------------------------------------------------------ */
function f(label, value) { return [label, value]; }
function seedSupps() {
  return [
    { id: "omega3", sort: 1, name: "Omega-3", score: 82, level: "strong", studies: 128, p: "0.028",
      trend: [62, 66, 70, 74, 78, 82], factors: [f("Studienqualität", 84), f("Konsistenz", 79), f("Studiendesign", 71), f("Relevanz", 88)],
      goals: ["Herz", "Entzündungsbalance", "Gehirn"], note: "Konsistente Studienlage für Herz und Entzündungsbalance. Auf Qualität und Dosierung achten.",
      func: "Liefert die langkettigen Fettsäuren EPA und DHA, die u. a. zur normalen Herzfunktion beitragen.",
      recos: [{ id: "vitd", reason: "Ergänzt sich bei Herz-Kreislauf-Zielen." }],
      category: "fatty_acids", min_diet: "pescetarian", allergens: ["Fisch"], pregnancy: "safe", med_interaction: true, min_age: 0,
      dose: "1–2 g EPA/DHA täglich", time: "noon", dose_value: 1000, dose_unit: "mg", dose_basis: "fixed", dose_per_kg: null, dose_min: 500, dose_max: 2000,
      stage: "verified", updatedAt: "2026-05-28", updatedBy: "Dr. K. Berg", verifiedBy: "M. Frank" },
    { id: "vitd", sort: 2, name: "Vitamin D", score: 76, level: "strong", studies: 211, p: "0.011",
      trend: [58, 64, 68, 70, 73, 76], factors: [f("Studienqualität", 78), f("Konsistenz", 74), f("Studiendesign", 70), f("Relevanz", 80)],
      goals: ["Immunsystem", "Knochen"], note: "Besonders relevant bei nachgewiesenem Mangel.",
      func: "Reguliert Calcium- und Phosphathaushalt und unterstützt die normale Funktion des Immunsystems.",
      recos: [{ id: "mag", reason: "Magnesium ist Kofaktor im Vitamin-D-Stoffwechsel." }],
      category: "vitamin", min_diet: "vegan", allergens: [], pregnancy: "safe", med_interaction: false, min_age: 0,
      dose: "1000–2000 IE täglich", time: "morning", dose_value: 1000, dose_unit: "IE", dose_basis: "fixed", dose_per_kg: null, dose_min: 800, dose_max: 4000,
      stage: "verified", updatedAt: "2026-05-30", updatedBy: "Dr. K. Berg", verifiedBy: "M. Frank" },
    { id: "mag", sort: 3, name: "Magnesium", score: 71, level: "strong", studies: 96, p: "0.034",
      trend: [55, 58, 62, 65, 69, 71], factors: [f("Studienqualität", 73), f("Konsistenz", 68), f("Studiendesign", 64), f("Relevanz", 78)],
      goals: ["Muskeln", "Nerven", "Energie"], note: "Teilweise belegt für Muskel- und Nervenfunktion.",
      func: "Trägt zur normalen Muskel- und Nervenfunktion sowie zum Energiestoffwechsel bei.",
      recos: [], category: "mineral", min_diet: "vegan", allergens: [], pregnancy: "safe", med_interaction: false, min_age: 0,
      dose: "300–400 mg täglich", time: "evening", dose_value: 350, dose_unit: "mg", dose_basis: "fixed", dose_per_kg: null, dose_min: 200, dose_max: 400,
      stage: "verified", updatedAt: "2026-05-18", updatedBy: "S. Lorenz", verifiedBy: "M. Frank" },
    { id: "krea", sort: 4, name: "Kreatin", score: 84, level: "strong", studies: 154, p: "0.004",
      trend: [70, 74, 78, 80, 82, 84], factors: [f("Studienqualität", 88), f("Konsistenz", 85), f("Studiendesign", 80), f("Relevanz", 82)],
      goals: ["Muskeln", "Kognition"], note: "Eines der am besten untersuchten Supplemente.",
      func: "Erhöht die körperlichen Leistungsreserven bei kurzen, intensiven Belastungen.",
      recos: [], category: "performance", min_diet: "vegan", allergens: [], pregnancy: "caution", med_interaction: false, min_age: 16,
      dose: "3–5 g täglich", time: "morning", dose_value: 0.07, dose_unit: "g", dose_basis: "per_kg", dose_per_kg: 0.07, dose_min: 3, dose_max: 5,
      stage: "review", updatedAt: "2026-06-08", updatedBy: "S. Lorenz", verifiedBy: null },
    { id: "b12", sort: 5, name: "Vitamin B12", score: 79, level: "strong", studies: 142, p: "0.009",
      trend: [60, 65, 69, 73, 76, 79], factors: [f("Studienqualität", 80), f("Konsistenz", 77), f("Studiendesign", 72), f("Relevanz", 84)],
      goals: ["Energie", "Nerven", "Kognition"], note: "Bei veganer Ernährung praktisch immer supplementierungsbedürftig.",
      func: "Trägt zum normalen Energiestoffwechsel und zur Funktion des Nervensystems bei.",
      recos: [], category: "vitamin", min_diet: "vegan", allergens: [], pregnancy: "safe", med_interaction: false, min_age: 0,
      dose: "250 µg täglich", time: "morning", dose_value: 250, dose_unit: "µg", dose_basis: "fixed", dose_per_kg: null, dose_min: 25, dose_max: 1000,
      stage: "verified", updatedAt: "2026-05-22", updatedBy: "Dr. K. Berg", verifiedBy: "M. Frank" },
    { id: "eisen", sort: 6, name: "Eisen", score: 68, level: "limited", studies: 88, p: "0.041",
      trend: [55, 58, 60, 63, 66, 68], factors: [f("Studienqualität", 70), f("Konsistenz", 62), f("Studiendesign", 60), f("Relevanz", 74)],
      goals: ["Energie", "Immunsystem"], note: "Nur bei nachgewiesenem Mangel sinnvoll — Überdosierung vermeiden.",
      func: "Trägt zur normalen Bildung roter Blutkörperchen und zum Sauerstofftransport bei.",
      recos: [], category: "mineral", min_diet: "vegan", allergens: [], pregnancy: "caution", med_interaction: true, min_age: 0,
      dose: "14 mg täglich", time: "morning", dose_value: 14, dose_unit: "mg", dose_basis: "fixed", dose_per_kg: null, dose_min: 10, dose_max: 30,
      stage: "review", updatedAt: "2026-06-10", updatedBy: "S. Lorenz", verifiedBy: null },
    { id: "zink", sort: 7, name: "Zink", score: 64, level: "limited", studies: 74, p: "0.062",
      trend: [60, 61, 63, 62, 64, 64], factors: [f("Studienqualität", 66), f("Konsistenz", 58), f("Studiendesign", 60), f("Relevanz", 70)],
      goals: ["Immunsystem"], note: "Kurzfristig sinnvoll, Langzeitnutzen weniger klar.",
      func: "Trägt zur normalen Funktion des Immunsystems und zum Zellschutz bei.",
      recos: [], category: "mineral", min_diet: "vegan", allergens: [], pregnancy: "safe", med_interaction: false, min_age: 0,
      dose: "10 mg täglich", time: "evening", dose_value: 10, dose_unit: "mg", dose_basis: "fixed", dose_per_kg: null, dose_min: 5, dose_max: 25,
      stage: "draft", updatedAt: "2026-06-11", updatedBy: "S. Lorenz", verifiedBy: null },
    { id: "ashwa", sort: 8, name: "Ashwagandha", score: 48, level: "limited", studies: 38, p: "0.091",
      trend: [40, 43, 45, 46, 47, 48], factors: [f("Studienqualität", 50), f("Konsistenz", 44), f("Studiendesign", 42), f("Relevanz", 56)],
      goals: ["Stress", "Schlaf"], note: "Die Studienlage ist begrenzt. Vorsichtige Einordnung empfohlen.",
      func: "Adaptogen, das in einigen Studien mit reduziertem subjektivem Stresserleben assoziiert ist.",
      recos: [], category: "adaptogen", min_diet: "vegan", allergens: [], pregnancy: "avoid", med_interaction: true, min_age: 18,
      dose: "300–600 mg Extrakt", time: "evening", dose_value: 450, dose_unit: "mg", dose_basis: "fixed", dose_per_kg: null, dose_min: 300, dose_max: 600,
      stage: "draft", updatedAt: "2026-06-09", updatedBy: "S. Lorenz", verifiedBy: null },
    { id: "koll", sort: 9, name: "Kollagen", score: 31, level: "weak", studies: 22, p: "0.180",
      trend: [33, 32, 31, 31, 30, 31], factors: [f("Studienqualität", 34), f("Konsistenz", 26), f("Studiendesign", 28), f("Relevanz", 36)],
      goals: ["Haut", "Gelenke"], note: "Nicht empfohlen, da Nutzen und Studienlage derzeit nicht ausreichend belastbar sind.",
      func: "Strukturprotein; Wirksamkeit oral zugeführten Kollagens ist wissenschaftlich umstritten.",
      recos: [], category: "structural", min_diet: "pescetarian", allergens: ["Fisch"], pregnancy: "safe", med_interaction: false, min_age: 0,
      dose: "—", time: "morning", dose_value: null, dose_unit: "g", dose_basis: "na", dose_per_kg: null, dose_min: null, dose_max: null,
      stage: "draft", updatedAt: "2026-06-02", updatedBy: "S. Lorenz", verifiedBy: null },
  ];
}
function seedRules() {
  const _rules = [
    { id: "r_vegan_b12", active: true, priority: 90, kind: "include", cond: { diet: ["Vegan"] }, target: ["b12"], weight: 0, reason: "Bei veganer Ernährung ist Vitamin B12 nahezu immer supplementierungsbedürftig.", dose_mod: null, stage: "verified", updatedAt: "2026-05-20" },
    { id: "r_vegan_iron", active: true, priority: 80, kind: "include", cond: { diet: ["Vegan"] }, target: ["eisen"], weight: 0, reason: "Pflanzliches Eisen ist schlechter verfügbar — bei veganer Ernährung relevant.", dose_mod: null, stage: "verified", updatedAt: "2026-05-20" },
    { id: "r_lowsun_d", active: true, priority: 85, kind: "include", cond: { sun: ["Wenig"] }, target: ["vitd"], weight: 0, reason: "Bei wenig Sonnenlicht sinkt die körpereigene Vitamin-D-Synthese.", dose_mod: null, stage: "verified", updatedAt: "2026-05-24" },
    { id: "r_lowfish_o3", active: true, priority: 70, kind: "include", cond: { fish: ["Selten"] }, target: ["omega3"], weight: 0, reason: "Bei seltenem Fischkonsum ist die EPA/DHA-Zufuhr meist niedrig.", dose_mod: null, stage: "verified", updatedAt: "2026-05-24" },
    { id: "r_stress_calm", active: false, priority: 60, kind: "boost", cond: { stress: ["Hoch"] }, target: ["ashwa", "mag"], weight: 8, reason: "Bei hohem Stress werden beruhigungsbezogene Optionen höher gewichtet.", dose_mod: null, stage: "review", updatedAt: "2026-06-07" },
    { id: "r_poorsleep_calm", active: false, priority: 55, kind: "boost", cond: { sleep: ["Schlecht"] }, target: ["mag", "ashwa"], weight: 6, reason: "Bei schlechtem Schlaf werden schlafbezogene Optionen angehoben.", dose_mod: null, stage: "review", updatedAt: "2026-06-07" },
    { id: "r_activity_krea", active: true, priority: 65, kind: "include", cond: { activity: ["Hoch"] }, target: ["krea"], weight: 0, reason: "Bei hoher Aktivität ist Kreatin eine gut belegte Leistungsoption.", dose_mod: null, stage: "verified", updatedAt: "2026-05-26" },
    { id: "r_activity_dose", active: true, priority: 40, kind: "dose", cond: { activity: ["Hoch"] }, target: ["krea"], weight: 0, reason: "Höhere Aktivität → leicht erhöhte Pro-kg-Dosierung.", dose_mod: { multiplier: 1.2, applies_to: "per_kg" }, stage: "verified", updatedAt: "2026-05-26" },
    { id: "r_age60_d", active: true, priority: 50, kind: "boost", cond: { age: ["60+"] }, target: ["vitd", "b12"], weight: 5, reason: "Ab 60 Jahren werden D und B12 höher gewichtet.", dose_mod: null, stage: "verified", updatedAt: "2026-05-29" },
    { id: "r_preg_flag", active: true, priority: 95, kind: "flag", cond: { pregnancy: ["Ja"] }, target: [], weight: 0, reason: "In der Schwangerschaft bitte alle Supplemente ärztlich abklären.", dose_mod: null, stage: "verified", updatedAt: "2026-05-15" },
    { id: "r_med_flag", active: true, priority: 92, kind: "flag", cond: { medication: ["Ja"] }, target: [], weight: 0, reason: "Bei regelmäßiger Medikation mögliche Wechselwirkungen ärztlich prüfen.", dose_mod: null, stage: "verified", updatedAt: "2026-05-15" },
    { id: "r_alcohol_mag", active: false, priority: 30, kind: "boost", cond: { alcohol: ["Regelmäßig"] }, target: ["mag"], weight: 4, reason: "Regelmäßiger Alkoholkonsum kann den Magnesiumstatus senken.", dose_mod: null, stage: "draft", updatedAt: "2026-06-11" },
  ];
  return _rules.map((r) => {
    const rule = r.stage === "verified" ? { ...r, verifiedBy: r.verifiedBy || "M. Frank", verifiedAt: r.verifiedAt || r.updatedAt } : { ...r, active: false };
    return rule;
  });
}
function seedConfig() {
  return {
    excluded_levels: ["weak"], max_supplements: null, per_goal_limit: 1, multi_goal_bonus: 10,
    dedup_by: "category", prioritize_by: "score", enforce_goal_relevance: true, enforce_diet: true,
    enforce_allergens: true, dosing_personalized: true, activity_high_multiplier: 1.2,
    stage: "verified", updatedAt: "2026-05-30", updatedBy: "M. Frank",
  };
}

/* ------------------------------------------------------------------ *
 * Store — persisted to localStorage, external-store subscription
 * ------------------------------------------------------------------ */
const Store = (() => {
  const KEY = "evida-admin-v3";
  function fresh() {
    return { auth: null, route: { name: "dashboard", params: {} },
      supps: seedSupps(), rules: seedRules(), config: seedConfig() };
  }
  let state;
  try { const s = JSON.parse(localStorage.getItem(KEY)); state = (s && s.supps) ? s : fresh(); }
  catch (e) { state = fresh(); }
  const subs = new Set();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  return {
    get: () => state,
    sub: (fn) => { subs.add(fn); return () => subs.delete(fn); },
    set(patch) {
      state = typeof patch === "function" ? patch(state) : { ...state, ...patch };
      persist(); subs.forEach((fn) => fn());
    },
    resetData() { const a = state.auth, r = state.route; const fr = fresh(); state = { ...fr, auth: a, route: r }; persist(); subs.forEach((fn) => fn()); },
  };
})();
function useStore() { return React.useSyncExternalStore(Store.sub, Store.get); }
function navigate(name, params = {}) { Store.set((s) => ({ ...s, route: { name, params } })); }

/* Shared viewport hook — drives responsive layout (inline styles can't do @media). */
function useViewport() {
  const get = () => (typeof window !== "undefined" ? window.innerWidth : 1280);
  const [w, setW] = React.useState(get);
  React.useEffect(() => {
    const on = () => setW(get());
    on();
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => { window.removeEventListener("resize", on); window.removeEventListener("orientationchange", on); };
  }, []);
  return { w, isMobile: w < 720, isTablet: w >= 720 && w < 1024, isDesktop: w >= 1024 };
}

/* ------------------------------------------------------------------ *
 * Toast — decoupled event bus
 * ------------------------------------------------------------------ */
function toast(message, tone = "info") { window.dispatchEvent(new CustomEvent("ev-toast", { detail: { message, tone, id: Date.now() + Math.random() } })); }
function ToastHost() {
  const [items, setItems] = React.useState([]);
  React.useEffect(() => {
    const on = (e) => {
      const t = e.detail; setItems((xs) => [...xs, t]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== t.id)), 3400);
    };
    window.addEventListener("ev-toast", on); return () => window.removeEventListener("ev-toast", on);
  }, []);
  const tones = {
    success: { fg: "var(--evida-positive)", bg: "var(--evida-positive-soft)", Ic: Ic.check },
    info: { fg: "var(--evida-deep-teal)", bg: "var(--surface-info)", Ic: Ic.info },
    warn: { fg: "#9A7420", bg: "var(--evida-neutral-soft)", Ic: Ic.alert },
    error: { fg: "var(--evida-risk)", bg: "var(--evida-risk-soft)", Ic: Ic.alert },
  };
  return (
    <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 1000, display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
      {items.map((t) => {
        const tn = tones[t.tone] || tones.info; const I = tn.Ic;
        return (
          <div key={t.id} className="ev-fade-up" style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--surface-card)", border: "var(--border-subtle)", borderLeft: `3px solid ${tn.fg}`, boxShadow: "var(--shadow-lifted)", borderRadius: "var(--radius-md)", padding: "12px 18px 12px 14px", minWidth: 280, maxWidth: 460 }}>
            <span style={{ color: tn.fg, display: "inline-flex" }}><I size={18} /></span>
            <span style={{ fontFamily: "var(--font-primary)", fontSize: 14, color: "var(--text-body)", lineHeight: 1.4 }}>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Shared primitives
 * ------------------------------------------------------------------ */
const STAGE_META = {
  draft: { label: "Entwurf", tone: "neutral", Ic: Ic.edit },
  review: { label: "In Prüfung", tone: "limited", Ic: Ic.clock },
  verified: { label: "Verifiziert", tone: "strong", Ic: Ic.shieldCheck },
};
function StageBadge({ stage, dot = true }) {
  const m = STAGE_META[stage] || STAGE_META.draft;
  return <Badge tone={m.tone} dot={dot}>{m.label}</Badge>;
}

function PageHeader({ eyebrow, title, sub, actions, onBack }) {
  const { isMobile } = window.useViewport();
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: isMobile ? 14 : 20, marginBottom: isMobile ? 20 : 26, flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, minWidth: 0 }}>
        {onBack && (
          <button onClick={onBack} aria-label="Zurück" style={{ width: 42, height: 42, flex: "none", marginTop: 4, borderRadius: "var(--radius-md)", border: "var(--border-subtle)", background: "var(--surface-card)", color: "var(--text-heading)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "var(--shadow-soft)" }}><Ic.chevL size={20} /></button>
        )}
        <div style={{ minWidth: 0 }}>
          {eyebrow && <div className="eyebrow" style={{ marginBottom: 6 }}>{eyebrow}</div>}
          <h1 style={{ fontSize: isMobile ? 25 : 32, letterSpacing: "-0.02em", lineHeight: 1.12, color: "var(--text-heading)" }}>{title}</h1>
          {sub && <p style={{ fontFamily: "var(--font-secondary)", fontSize: isMobile ? 14.5 : 16, color: "var(--text-muted)", marginTop: 8, maxWidth: 640, lineHeight: 1.5 }}>{sub}</p>}
        </div>
      </div>
      {actions && <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>{actions}</div>}
    </div>
  );
}

/* A grouped form section card */
function FormSection({ icon: I, title, desc, children, columns = 2 }) {
  const { isMobile } = window.useViewport();
  const cols = isMobile ? 1 : columns;
  return (
    <section style={{ background: "var(--surface-card)", border: "var(--border-subtle)", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-soft)", padding: isMobile ? "var(--space-md)" : "var(--space-lg)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 20 }}>
        {I && <span style={{ width: 38, height: 38, flex: "none", borderRadius: "var(--radius-md)", background: "var(--surface-info)", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><I size={19} /></span>}
        <div>
          <h3 style={{ fontSize: 17, fontWeight: 600, color: "var(--text-heading)" }}>{title}</h3>
          {desc && <p style={{ fontFamily: "var(--font-secondary)", fontSize: 13.5, color: "var(--text-muted)", marginTop: 3, lineHeight: 1.45 }}>{desc}</p>}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: 16 }}>{children}</div>
    </section>
  );
}
/* full-width child inside a FormSection grid */
function FullRow({ children }) { return <div style={{ gridColumn: "1 / -1" }}>{children}</div>; }

/* A small labeled field wrapper for non-DS inputs (textarea, tag pickers) */
function Field({ label, hint, children, full }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, gridColumn: full ? "1 / -1" : "auto" }}>
      {label && <label style={{ fontFamily: "var(--font-primary)", fontSize: 13, fontWeight: 600, color: "var(--text-heading)" }}>{label}</label>}
      {children}
      {hint && <span style={{ fontFamily: "var(--font-primary)", fontSize: 12.5, color: "var(--text-muted)" }}>{hint}</span>}
    </div>
  );
}

function Textarea({ value, onChange, placeholder, rows = 4 }) {
  const [focus, setFocus] = React.useState(false);
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      style={{ width: "100%", resize: "vertical", border: `1px solid ${focus ? "var(--evida-sage)" : "rgba(97,102,107,0.22)"}`, borderRadius: "var(--radius-md)", padding: "12px 14px", fontFamily: "var(--font-secondary)", fontSize: 15, lineHeight: 1.55, color: "var(--text-body)", background: "var(--surface-card)", outline: "none", boxShadow: focus ? "var(--shadow-focus)" : "none", transition: "border-color var(--duration-base) var(--ease-out), box-shadow var(--duration-base) var(--ease-out)" }} />
  );
}

/* Multi-select chip picker (goals, allergens) */
function ChipPicker({ options, selected, onToggle, allowCustom, onAddCustom }) {
  const [custom, setCustom] = React.useState("");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map((o) => {
        const val = typeof o === "string" ? o : o.value;
        const lab = typeof o === "string" ? o : o.label;
        return <Tag key={val} selected={selected.includes(val)} onClick={() => onToggle(val)}>{lab}</Tag>;
      })}
      {selected.filter((v) => !options.some((o) => (typeof o === "string" ? o : o.value) === v)).map((v) => (
        <Tag key={v} selected onClick={() => onToggle(v)}>{v}</Tag>
      ))}
      {allowCustom && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="+ eigenes"
            onKeyDown={(e) => { if (e.key === "Enter" && custom.trim()) { onAddCustom(custom.trim()); setCustom(""); } }}
            style={{ width: 100, border: "1px dashed rgba(97,102,107,0.35)", borderRadius: "var(--radius-pill)", padding: "7px 13px", fontFamily: "var(--font-primary)", fontSize: 13.5, outline: "none", background: "transparent", color: "var(--text-body)" }} />
        </span>
      )}
    </div>
  );
}

/* Modal + confirm dialog */
function Modal({ open, onClose, children, width = 460 }) {
  if (!open) return null;
  return (
    <div onClick={onClose} className="ev-fade" style={{ position: "fixed", inset: 0, zIndex: 900, background: "rgba(15,61,55,0.32)", backdropFilter: "blur(2px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()} className="ev-fade-up" style={{ width, maxWidth: "100%", background: "var(--surface-card)", borderRadius: "var(--radius-xl)", boxShadow: "var(--shadow-lifted)", padding: "var(--space-xl)" }}>{children}</div>
    </div>
  );
}
function ConfirmDialog({ open, title, body, confirmLabel = "Löschen", tone = "danger", onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} width={420}>
      <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
        <span style={{ width: 44, height: 44, flex: "none", borderRadius: "50%", background: tone === "danger" ? "var(--evida-risk-soft)" : "var(--surface-info)", color: tone === "danger" ? "var(--evida-risk)" : "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Ic.alert size={22} /></span>
        <div>
          <h3 style={{ fontSize: 19, fontWeight: 600, color: "var(--text-heading)" }}>{title}</h3>
          <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14.5, color: "var(--text-muted)", marginTop: 4, lineHeight: 1.5 }}>{body}</p>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <Button variant="secondary" onClick={onCancel}>Abbrechen</Button>
        <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

/* Empty state */
function EmptyState({ icon: I = Ic.search, title, body, action }) {
  return (
    <div style={{ textAlign: "center", padding: "56px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <span style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--surface-info)", color: "var(--evida-deep-teal)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}><I size={26} /></span>
      <h3 style={{ fontSize: 18, fontWeight: 600, color: "var(--text-heading)" }}>{title}</h3>
      <p style={{ fontFamily: "var(--font-secondary)", fontSize: 14.5, color: "var(--text-muted)", maxWidth: 360, lineHeight: 1.5 }}>{body}</p>
      {action && <div style={{ marginTop: 12 }}>{action}</div>}
    </div>
  );
}

/* Mini trend sparkline */
function Sparkline({ data, color = "var(--evida-data-blue)", w = 90, h = 28 }) {
  if (!data || data.length < 2) return <span style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)", fontSize: 12 }}>—</span>;
  const max = Math.max(...data), min = Math.min(...data) - 2;
  const pts = data.map((v, i) => [i / (data.length - 1) * w, h - ((v - min) / (max - min || 1)) * h]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill="var(--evida-data-blue-soft)" opacity="0.55" />
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function levelFromScore(s) { return s >= 66 ? "strong" : s >= 40 ? "limited" : "weak"; }
function verdictFromLevel(l) { return ({ strong: "Gut belegt", limited: "Begrenzte Evidenz", weak: "Nicht empfohlen" })[l] || "Begrenzte Evidenz"; }
function uid(prefix) { return prefix + "_" + Math.random().toString(36).slice(2, 7); }
function today() { return new Date().toISOString().slice(0, 10); }

Object.assign(window, {
  DS, Button, Card, Badge, Tag, Input, Select, Switch, SearchField, ScoreRing, EvidenceBar, StatusLabel, MetricStat, IconButton,
  Ic, GOALS, LEVELS, DIETS, PREGNANCY, TIMES, DOSE_BASES, CATEGORIES, RULE_KINDS, COND_FIELDS,
  Store, useStore, navigate, useViewport, toast, ToastHost,
  STAGE_META, StageBadge, PageHeader, FormSection, FullRow, Field, Textarea, ChipPicker, Modal, ConfirmDialog, EmptyState, Sparkline,
  levelFromScore, verdictFromLevel, uid, today, seedSupps, seedRules, seedConfig,
});
