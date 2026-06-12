/* Evida — seed data. Supplements with evidence-style metrics (from the DS app kit),
   plus plan-intake and recommendation relations for the personal layer. */

const SUPPS = [
  { id: "omega3", name: "Omega-3", score: 82, level: "strong", goals: ["Herz", "Entzündungsbalance", "Gehirn"], status: "Gut belegt",
    factors: [["Studienqualität", 84], ["Konsistenz", 79], ["Studiendesign", 71], ["Relevanz", 88]],
    studies: 128, p: "0.028", trend: [62, 66, 70, 74, 78, 82], dose: "1000 mg", time: "morning",
    note: "Konsistente Studienlage für Herz und Entzündungsbalance. Auf Qualität und Dosierung achten." },
  { id: "vitd", name: "Vitamin D", score: 76, level: "strong", goals: ["Immunsystem", "Knochen"], status: "Gut belegt",
    factors: [["Studienqualität", 78], ["Konsistenz", 74], ["Studiendesign", 70], ["Relevanz", 80]],
    studies: 211, p: "0.011", trend: [58, 64, 68, 70, 73, 76], dose: "2000 IE", time: "morning",
    note: "Besonders relevant bei nachgewiesenem Mangel." },
  { id: "mag", name: "Magnesium", score: 71, level: "strong", goals: ["Muskeln", "Nerven", "Energie"], status: "Gut belegt",
    factors: [["Studienqualität", 73], ["Konsistenz", 68], ["Studiendesign", 64], ["Relevanz", 78]],
    studies: 96, p: "0.034", trend: [55, 58, 62, 65, 69, 71], dose: "300 mg", time: "evening",
    note: "Teilweise belegt für Muskel- und Nervenfunktion." },
  { id: "krea", name: "Kreatin", score: 84, level: "strong", goals: ["Muskelkraft", "Kognition"], status: "Gut belegt",
    factors: [["Studienqualität", 88], ["Konsistenz", 85], ["Studiendesign", 80], ["Relevanz", 82]],
    studies: 154, p: "0.004", trend: [70, 74, 78, 80, 82, 84], dose: "5 g", time: "morning",
    note: "Eines der am besten untersuchten Supplemente." },
  { id: "zink", name: "Zink", score: 64, level: "limited", goals: ["Immunsystem"], status: "Begrenzte Evidenz",
    factors: [["Studienqualität", 66], ["Konsistenz", 58], ["Studiendesign", 60], ["Relevanz", 70]],
    studies: 74, p: "0.062", trend: [60, 61, 63, 62, 64, 64], dose: "15 mg", time: "evening",
    note: "Kurzfristig sinnvoll, Langzeitnutzen weniger klar." },
  { id: "ashwa", name: "Ashwagandha", score: 48, level: "limited", goals: ["Stress", "Schlaf"], status: "Begrenzte Evidenz",
    factors: [["Studienqualität", 50], ["Konsistenz", 44], ["Studiendesign", 42], ["Relevanz", 56]],
    studies: 38, p: "0.091", trend: [40, 43, 45, 46, 47, 48], dose: "600 mg", time: "evening",
    note: "Die Studienlage ist begrenzt. Vorsichtige Einordnung empfohlen." },
  { id: "koll", name: "Kollagen", score: 31, level: "weak", goals: ["Haut", "Gelenke"], status: "Nicht empfohlen",
    factors: [["Studienqualität", 34], ["Konsistenz", 26], ["Studiendesign", 28], ["Relevanz", 36]],
    studies: 22, p: "0.180", trend: [33, 32, 31, 31, 30, 31], dose: "10 g", time: "morning",
    note: "Nicht empfohlen, da Nutzen und Studienlage derzeit nicht ausreichend belastbar sind." },
];

const GOALS = ["Herz", "Schlaf", "Immunsystem", "Energie", "Stress", "Muskeln", "Gehirn", "Knochen"];

// Recommendation relations: for a set of favorited ids, suggest these (with a reason).
const RECO = {
  omega3: [["vitd", "Ergänzt Herz & Immunsystem"], ["krea", "Wird oft zusammen genommen"]],
  vitd:   [["mag", "Unterstützt die Aufnahme"], ["zink", "Häufig kombiniert fürs Immunsystem"]],
  mag:    [["ashwa", "Gemeinsames Ziel: Stress & Schlaf"], ["vitd", "Sinnvolle Basis-Kombination"]],
  krea:   [["omega3", "Beliebte Kombination für Aktive"], ["mag", "Für Muskel- & Nervenfunktion"]],
  zink:   [["vitd", "Stärkt das Immunsystem-Bündel"]],
};

function getById(id) { return SUPPS.find(s => s.id === id); }

// "Was es macht" — plain-language function of each supplement, for the plan explanation.
const FUNC = {
  omega3: "Mehrfach ungesättigte Fettsäuren (EPA/DHA), die Herz-Kreislauf und die Regulation von Entzündungen unterstützen.",
  vitd: "Reguliert Kalziumhaushalt, Knochen und Immunfunktion. Der Körper bildet es über Sonnenlicht — im Winter oft zu wenig.",
  mag: "Mineralstoff für Muskel- und Nervenfunktion sowie den Energiestoffwechsel. Wird abends gut vertragen.",
  krea: "Versorgt Muskeln und Gehirn mit schnell verfügbarer Energie — besonders bei Kraft- und Ausdauerbelastung.",
  zink: "Spurenelement für Immunsystem, Haut und Zellschutz. Kurzfristig sinnvoll, Langzeitnutzen weniger klar.",
  ashwa: "Adaptogen, das mit Stress- und Schlafregulation in Verbindung gebracht wird — die Studienlage ist begrenzt.",
  koll: "Strukturprotein für Haut, Gelenke und Bindegewebe. Belastbarer Nutzen ist derzeit nicht ausreichend belegt.",
};
function suppFunc(id) { return FUNC[id] || ""; }

// Build a recommendation list (deduped, not already favorited) from a set of favorite ids.
function buildRecos(favIds) {
  const seen = new Set(favIds);
  const out = [];
  favIds.forEach(fid => (RECO[fid] || []).forEach(([rid, reason]) => {
    if (!seen.has(rid)) { seen.add(rid); out.push({ supp: getById(rid), reason }); }
  }));
  if (!out.length) { // fallback: top-scored not yet chosen
    SUPPS.filter(s => !favIds.includes(s.id)).sort((a, b) => b.score - a.score).slice(0, 3)
      .forEach(s => out.push({ supp: s, reason: "Stark belegt für dein Ziel" }));
  }
  return out.slice(0, 3);
}

Object.assign(window, { SUPPS, GOALS, RECO, FUNC, getById, suppFunc, buildRecos });
