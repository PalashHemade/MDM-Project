import { JOB_FIELDS, JOB_FIELD_KEYS, textHas } from "./fields";

/*
 * Deterministic reading of a job posting — no AI. Used for every listing at
 * fetch time, so it must be cheap. The AI rating (J2) refines this later for
 * the candidate's top matches only.
 */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };

/** Strips HTML (including HTML that arrives entity-escaped) to readable plain text. */
export function htmlToText(input: string): string {
  const decode = (s: string) =>
    s.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, (m, e: string) => {
      if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return ENTITIES[e.toLowerCase()] ?? m;
    });
  // Arbeitnow sends "&lt;p&gt;…" — decode once to real tags, strip, then decode text entities.
  const html = /&lt;\w/.test(input) ? decode(input) : input;
  return decode(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<\s*br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6]|ul|ol|tr)>/gi, "\n")
      .replace(/<li[^>]*>/gi, "• ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n+(?=• )/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ---------------------------------------------------------------- language

export type GermanRequirement = "EXPLICIT" | "PREFERRED" | "NOT_EXPLICIT" | "UNCLEAR";
export type Cefr = "NONE" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export const CEFR_ORDER: Cefr[] = ["NONE", "A1", "A2", "B1", "B2", "C1", "C2"];

const REQUIRED_PATTERNS = [
  /flie(ß|ss)end(e|en)?\s+deutsch/i,
  /deutsch\w*\s+(in wort und schrift|verhandlungssicher|fließend|fliessend)/i,
  /verhandlungssicher\w*\s+deutsch/i,
  /(sehr gute|gute|exzellente|ausgezeichnete)\s+deutschkenntnisse/i,
  /deutsch(kenntnisse)?\s*\(?\s*(mind(\.|estens)?\s*)?(niveau\s*)?(b2|c1|c2)/i,
  /(fluent|native|business[- ]fluent|excellent|strong|proficient)\s+(command of\s+)?german/i,
  /german\s*(\(|:)?\s*(c1|c2|b2)/i,
  /german\s+(language\s+)?(skills\s+)?(is\s+|are\s+)?(required|mandatory|a must|essential)/i,
  /(german-speaking|deutschsprachig)/i,
];
const PREFERRED_PATTERNS = [
  /deutschkenntnisse\s+(sind\s+)?(von vorteil|wünschenswert|ein plus)/i,
  /deutsch(kenntnisse)?\s+(ist|sind|wäre|wären)\s+(ein\s+)?(plus|vorteil|von vorteil|wünschenswert|nice to have)/i,
  /german\s+(language\s+)?(skills\s+)?(is\s+|are\s+)?(a plus|nice to have|beneficial|an advantage|a bonus|preferred)/i,
  /(basic|some)\s+german/i,
];
const NO_GERMAN_PATTERNS = [/no german (required|needed)/i, /german (is )?not required/i, /keine deutschkenntnisse/i];

const GERMAN_STOPWORDS = ["und", "die", "der", "mit", "für", "wir", "sie", "ihre", "eine", "unsere", "bei", "auf", "werden", "sind"];

/** True when the posting itself is written in German. */
export function isGermanText(text: string): boolean {
  const words = text.toLowerCase().split(/[^\p{L}]+/u).slice(0, 400);
  if (words.length < 20) return false;
  const hits = words.filter((w) => GERMAN_STOPWORDS.includes(w)).length;
  return hits / words.length > 0.06;
}

/**
 * Classifies the German requirement and the minimum level implied.
 * A posting written in German without an explicit statement is UNCLEAR, but
 * realistically needs ~B1 to apply, so that's the level used for matching.
 */
export function detectGermanRequirement(text: string): { requirement: GermanRequirement; level: Cefr } {
  if (NO_GERMAN_PATTERNS.some((p) => p.test(text))) return { requirement: "NOT_EXPLICIT", level: "NONE" };
  const explicitLevel = text.match(/(deutsch\w*|german)[^.\n]{0,40}?\b(b2|c1|c2)\b/i)?.[2]?.toUpperCase() as Cefr | undefined;
  if (REQUIRED_PATTERNS.some((p) => p.test(text))) return { requirement: "EXPLICIT", level: explicitLevel ?? "B2" };
  if (PREFERRED_PATTERNS.some((p) => p.test(text))) return { requirement: "PREFERRED", level: "A2" };
  if (isGermanText(text)) return { requirement: "UNCLEAR", level: "B1" };
  return { requirement: "NOT_EXPLICIT", level: "NONE" };
}

// ---------------------------------------------------------------- other signals

/**
 * Fully remote only. Mentions of "Homeoffice", "hybrid" or "mobiles Arbeiten"
 * usually mean a few remote days, which would make the Remote badge misleading.
 */
export function detectRemote(text: string): boolean {
  return /(100\s?%\s*(remote|homeoffice|home-office)|fully remote|full[- ]remote|remote[- ]first|vollständig remote|komplett remote|ausschließlich remote|remote position|remote-stelle|deutschlandweit remote|remote within germany|remote in germany)/i.test(
    text,
  );
}

export function detectVisa(text: string): boolean {
  return /(visa sponsorship|visa support|sponsor (your |a )?visa|relocation (support|package|assistance)|visum|aufenthaltstitel)/i.test(text);
}

export type Seniority = "junior" | "mid" | "senior";
export function detectSeniority(title: string): Seniority {
  if (/\b(senior|sr\.?|lead|principal|head|staff|leiter|leitung|teamleiter|director|manager)\b/i.test(title)) return "senior";
  if (/\b(junior|jr\.?|trainee|graduate|werkstudent|praktikant|praktikum|einsteiger|absolvent|berufseinsteiger|entry)\b/i.test(title))
    return "junior";
  return "mid";
}

/** Known skills mentioned in the posting (from every field's vocabulary, deduplicated). */
export function extractSkills(text: string): string[] {
  const found = new Set<string>();
  for (const key of JOB_FIELD_KEYS) {
    for (const skill of JOB_FIELDS[key].skills) {
      // Single letters ("c", "r") are too ambiguous to detect in free text.
      if (skill.length > 1 && textHas(text, skill)) found.add(skill);
    }
  }
  return [...found];
}

// ---------------------------------------------------------------- location

const GERMAN_PLACES = [
  "germany", "deutschland", "berlin", "münchen", "munich", "hamburg", "köln", "cologne", "frankfurt", "stuttgart", "düsseldorf",
  "dusseldorf", "leipzig", "dortmund", "essen", "bremen", "dresden", "hannover", "hanover", "nürnberg", "nuremberg", "duisburg",
  "bochum", "wuppertal", "bielefeld", "bonn", "münster", "mannheim", "karlsruhe", "augsburg", "wiesbaden", "aachen", "kiel",
  "braunschweig", "chemnitz", "halle", "magdeburg", "freiburg", "krefeld", "mainz", "lübeck", "erfurt", "rostock", "kassel",
  "potsdam", "heidelberg", "darmstadt", "regensburg", "ingolstadt", "würzburg", "wolfsburg", "ulm", "heilbronn", "göttingen",
  "jena", "bavaria", "bayern", "baden-württemberg", "nordrhein-westfalen", "north rhine-westphalia", "hessen", "hesse",
  "niedersachsen", "lower saxony", "sachsen", "saxony", "thüringen", "schleswig-holstein", "brandenburg", "rheinland-pfalz",
];

const FOREIGN_MARKERS =
  /(switzerland|schweiz|zürich|zurich|basel|genf|geneva|austria|österreich|wien|vienna|london|united kingdom|uk|england|oxford|cambridge|manchester|paris|france|amsterdam|netherlands|rotterdam|brussels|belgium|madrid|barcelona|spain|lisbon|portugal|milan|italy|dublin|ireland|warsaw|poland|prague|stockholm|copenhagen|europe|emea|worldwide|usa|united states|new york)/;

/** True for clearly German places (Arbeitnow also lists Paris, London, Zürich …). */
export function isGermanLocation(location: string): boolean {
  const l = location.toLowerCase();
  if (FOREIGN_MARKERS.test(l)) return false;
  return GERMAN_PLACES.some((p) => l.includes(p));
}

/**
 * Germany check for a listing: a known German place, or — for smaller towns
 * not in the list (Hattingen, Erkrath …) — a non-foreign location whose
 * posting is written in German.
 */
export function isLikelyInGermany(location: string, description: string): boolean {
  if (isGermanLocation(location)) return true;
  if (!location.trim() || FOREIGN_MARKERS.test(location.toLowerCase())) return false;
  return isGermanText(description);
}
