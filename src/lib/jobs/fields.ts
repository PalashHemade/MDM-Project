/*
 * Job fields ("Berufsfelder"). A candidate picks 1–2; every fetched job is
 * tagged with at most one. Each field carries:
 *   - baQueries: search terms sent to the Bundesagentur für Arbeit API
 *   - titleKeywords: matched against job titles / occupations to tag a job
 *   - skills: vocabulary used to extract skills from descriptions and to
 *     infer a candidate's field from their CV
 * Everything is lowercase; matching is word-boundary based (see textHas()).
 */

export const JOB_FIELD_KEYS = [
  "software_it",
  "data_ai",
  "mechanical",
  "electrical",
  "civil",
  "business_finance",
  "marketing_sales",
  "healthcare",
  "logistics",
] as const;
export type JobFieldKey = (typeof JOB_FIELD_KEYS)[number];

export interface JobFieldDef {
  baQueries: string[];
  titleKeywords: string[];
  skills: string[];
}

export const JOB_FIELDS: Record<JobFieldKey, JobFieldDef> = {
  software_it: {
    baQueries: ["Softwareentwickler", "Fachinformatiker Anwendungsentwicklung", "Backend Entwickler"],
    titleKeywords: [
      "software", "developer", "entwickler", "programmierer", "fachinformatiker", "backend", "frontend", "full stack", "fullstack",
      "devops", "site reliability", "cloud engineer", "web developer", "it-administrator", "systemadministrator", "it consultant",
      "softwareentwickler", "softwareingenieur", "qa engineer", "test automation", "mobile developer", "ios developer", "android",
      "informatik", "informatiker", "computer science", "computer engineering", "security engineer", "product security",
      "platform engineer", "deployment engineer", "solutions engineer", "it security", "cyber security", "cybersecurity", "sre",
    ],
    skills: [
      "java", "python", "javascript", "typescript", "react", "angular", "vue", "node.js", "nodejs", "sql", "postgresql", "mysql",
      "mongodb", "redis", "aws", "azure", "gcp", "docker", "kubernetes", "git", "c#", ".net", "golang", "rust", "kotlin",
      "swift", "php", "linux", "ci/cd", "rest api", "graphql", "microservices", "terraform", "spring", "django", "next.js",
    ],
  },
  data_ai: {
    baQueries: ["Data Scientist", "Data Engineer", "Machine Learning"],
    titleKeywords: [
      "data scientist", "data engineer", "data analyst", "datenanalyst", "machine learning", "ml engineer", "ai engineer",
      "künstliche intelligenz", "business intelligence", "bi analyst", "analytics engineer", "data architect",
    ],
    skills: [
      "python", "sql", "r", "machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn", "pandas", "spark",
      "databricks", "airflow", "power bi", "tableau", "statistik", "statistics", "nlp", "llm", "snowflake", "bigquery", "etl",
    ],
  },
  mechanical: {
    baQueries: ["Maschinenbauingenieur", "Konstrukteur Maschinenbau", "Entwicklungsingenieur Maschinenbau"],
    titleKeywords: [
      "maschinenbau", "mechanical engineer", "konstrukteur", "konstruktionsingenieur", "entwicklungsingenieur", "fertigungsingenieur",
      "produktionsingenieur", "verfahrenstechnik", "maschinenbauingenieur", "technischer zeichner", "versuchsingenieur", "cad",
      "mechanical design", "metrology", "messtechnik", "manufacturing engineer", "process engineer",
      "quality engineer", "qualitätsingenieur",
    ],
    skills: [
      "cad", "solidworks", "catia", "creo", "siemens nx", "autocad", "inventor", "fem", "ansys", "matlab", "simulink",
      "konstruktion", "fertigung", "gd&t", "toleranzen", "werkstoffkunde", "thermodynamik", "pneumatik", "hydraulik", "sap", "plm",
    ],
  },
  electrical: {
    baQueries: ["Elektroingenieur", "Ingenieur Elektrotechnik", "Automatisierungstechniker"],
    titleKeywords: [
      "elektrotechnik", "elektroingenieur", "electrical engineer", "electronics engineer", "elektronik", "automatisierung",
      "automation engineer", "sps-programmierer", "embedded", "hardware engineer", "hardwareentwickler", "leistungselektronik",
      "inbetriebnahme", "steuerungstechnik", "test engineer", "photonic", "optical engineer",
    ],
    skills: [
      "sps", "plc", "siemens s7", "tia portal", "eplan", "schaltplan", "embedded", "c", "c++", "labview", "vhdl", "fpga",
      "leiterplatte", "pcb", "altium", "hochspannung", "niederspannung", "codesys", "can-bus", "matlab",
    ],
  },
  civil: {
    baQueries: ["Bauingenieur", "Bauleiter", "Tragwerksplaner"],
    titleKeywords: [
      "bauingenieur", "civil engineer", "bauleiter", "tragwerksplan", "statiker", "projektleiter bau", "architekt", "bauzeichner",
      "tiefbau", "hochbau", "straßenbau", "vermessung",
    ],
    skills: ["autocad", "revit", "bim", "statik", "tragwerksplanung", "hoai", "vob", "ausschreibung", "ava", "allplan", "rfem", "dlubal"],
  },
  business_finance: {
    baQueries: ["Controller", "Finanzbuchhalter", "Betriebswirt"],
    titleKeywords: [
      "controller", "controlling", "finance", "finanz", "buchhalter", "accountant", "accounting", "steuerberater", "steuerfach", "tax advisor", "tax manager", "auditor",
      "wirtschaftsprüf", "business analyst", "consultant", "unternehmensberater", "kaufmann", "kauffrau", "betriebswirt", "treasury",
    ],
    skills: ["sap", "excel", "controlling", "bilanzierung", "hgb", "ifrs", "datev", "reporting", "budgetierung", "power bi", "kostenrechnung"],
  },
  marketing_sales: {
    baQueries: ["Marketing Manager", "Vertriebsmitarbeiter", "Account Manager"],
    titleKeywords: [
      "marketing", "vertrieb", "sales", "account manager", "account executive", "business development", "key account", "seo",
      "content manager", "content marketing", "social media", "brand manager", "growth manager", "customer success", "kundenberater",
    ],
    skills: [
      "seo", "sem", "google ads", "crm", "salesforce", "hubspot", "content marketing", "social media", "google analytics",
      "kaltakquise", "b2b", "b2c", "copywriting", "e-mail-marketing",
    ],
  },
  healthcare: {
    baQueries: ["Pflegefachkraft", "Gesundheits- und Krankenpfleger", "Altenpfleger"],
    titleKeywords: [
      "pflege", "pfleger", "pflegefachkraft", "nurse", "krankenschwester", "altenpfleg", "arzt", "ärztin", "physician",
      "physiotherap", "medizinische", "mfa", "hebamme", "rettungssanitäter",
    ],
    skills: ["pflege", "intensivpflege", "anerkennung", "examen", "wundversorgung", "dokumentation", "geriatrie", "notfall"],
  },
  logistics: {
    baQueries: ["Logistiker", "Supply Chain Manager", "Disponent"],
    titleKeywords: [
      "logistik", "logistics", "supply chain", "disponent", "lager", "warehouse", "einkauf", "procurement", "purchasing",
      "transport", "spedition", "fachkraft für lagerlogistik",
    ],
    skills: ["sap mm", "sap", "wms", "supply chain", "disposition", "einkauf", "lagerverwaltung", "incoterms", "erp", "excel"],
  },
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Keyword test for titles. Long keywords (≥ 6 chars) may sit inside German
 * compounds ("maschinenbau" in "Maschinenbauingenieur"); short ones must start
 * a word, so "cad" doesn't hit "Academy" and "lager" still hits "Lagerist".
 */
function keywordIn(text: string, kw: string): boolean {
  if (kw.length >= 6) return text.includes(kw);
  return new RegExp(`(^|[^\\p{L}])${escapeRe(kw)}`, "iu").test(text);
}

/** Word-boundary match that also works for terms like "c#", ".net", "node.js", "c++". */
export function textHas(text: string, term: string): boolean {
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(term)}($|[^\\p{L}\\p{N}+#])`, "iu").test(text);
}

/**
 * Tags a job with the best-matching field, or null when nothing fits clearly.
 * Title/occupation hits weigh most; tags next; description only as a tie-breaker.
 */
export function classifyJob(input: { title: string; occupation?: string | null; tags?: string[]; description?: string }): JobFieldKey | null {
  const title = `${input.title} ${input.occupation ?? ""}`.toLowerCase();
  const tags = (input.tags ?? []).join(" ").toLowerCase();
  const desc = (input.description ?? "").toLowerCase().slice(0, 4000);

  let best: JobFieldKey | null = null;
  let bestScore = 0;
  for (const key of JOB_FIELD_KEYS) {
    const def = JOB_FIELDS[key];
    // A field counts its title hit once (so "Arzt/Ärztin" doesn't outvote "Marketing");
    // ties between fields are settled by description evidence.
    let score = 0;
    if (def.titleKeywords.some((kw) => keywordIn(title, kw))) score += 4;
    if (def.titleKeywords.some((kw) => keywordIn(tags, kw))) score += 2;
    let descHits = 0;
    for (const skill of def.skills) if (skill.length > 2 && textHas(desc, skill)) descHits++;
    score += Math.min(descHits, 4) * 0.5;
    if (score > bestScore) {
      bestScore = score;
      best = key;
    }
  }
  // A title/occupation hit (≥4) is required — description keywords alone are too noisy.
  return bestScore >= 4 ? best : null;
}

/** Suggests 1–2 fields from a candidate's CV data (degree, roles, skills). */
export function suggestFields(input: { degree?: string | null; roles: string[]; skills: string[] }): JobFieldKey[] {
  const text = [input.degree ?? "", ...input.roles].join(" ").toLowerCase();
  const skills = input.skills.map((s) => s.toLowerCase());
  const scored = JOB_FIELD_KEYS.map((key) => {
    const def = JOB_FIELDS[key];
    let score = 0;
    for (const kw of def.titleKeywords) if (keywordIn(text, kw)) score += 3;
    for (const s of def.skills) if (skills.includes(s)) score += 1;
    return { key, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  // Second field only when it's reasonably close to the first.
  return scored.filter((x, i) => i === 0 || (i === 1 && x.score >= scored[0].score * 0.6)).map((x) => x.key);
}

export function isJobFieldKey(v: string): v is JobFieldKey {
  return (JOB_FIELD_KEYS as readonly string[]).includes(v);
}
