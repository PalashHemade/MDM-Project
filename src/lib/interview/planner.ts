import { z } from "zod";
import { generateJson } from "@/lib/llm/gemini";
import type { CandidateProfile, Experience, Interview, InterviewClaim, InterviewTurn, ProjectEntry, SkillEntry } from "@/generated/prisma/client";
import { QuestionCategory } from "@/generated/prisma/enums";
import { areasForField, roleFit, type CompanyGuide, type L, type RoleFit } from "@/lib/companies/guides";
import { classifyJob, isJobFieldKey, suggestFields, type JobFieldKey } from "@/lib/jobs/fields";

/*
 * Planned interviews.
 *
 * 1. At the start, one AI call writes an agenda ("plan") of 8–9 topics for THIS candidate,
 *    role and target (company / job / general): each topic has its purpose ("why this
 *    question") and a starting question. Repeating a theme is ruled out up front.
 * 2. Every turn, one AI call sees the WHOLE conversation plus the plan's progress and decides:
 *    a follow-up on the latest answer, or the next open topic — written fresh, referring back
 *    to what the candidate already said.
 * If the AI is unavailable, a deterministic plan / the topic's starting question keeps the
 * interview going.
 */

export interface PlanTopic {
  id: string;
  title: L;
  /** Why this is asked — shown after the interview ("Warum diese Frage?"). */
  purpose: L;
  category: QuestionCategory;
  /** Starting question; the interviewer may adapt it to the conversation. */
  question: L;
}

/** Feedback categories a practice interview can focus on (mirrors FEEDBACK_CATEGORIES). */
export const PRACTICE_FOCUSES = ["intent", "grammar", "vocabulary", "structure", "register"] as const;
export type PracticeFocus = (typeof PRACTICE_FOCUSES)[number];

const FOCUS_BRIEF: Record<PracticeFocus, string> = {
  intent: "answering exactly the question asked, with clear reasons (no dodging, no empty claims). Ask precise questions that require a specific, reasoned answer.",
  grammar:
    "German grammar in speech, especially verb position (verb-second; verb-final after weil/dass/ob/wenn). Ask questions that naturally call for reasons and conditions (\"Warum …?\", \"Was würden Sie tun, wenn …?\") so the candidate must build subordinate clauses.",
  vocabulary: "varied, precise professional vocabulary instead of repeating basic words. Ask about topics that need specific professional terms (projects, tools, results, teamwork).",
  structure: "structured answers with a concrete example (situation → task → action → result). Ask behavioural questions that need a real example from the candidate's experience.",
  register: "professional register: consistent formal 'Sie', polite phrasing, no casual language. Ask about delicate situations (salary, disagreeing with a manager, declining a request, asking for help).",
};

const FOCUS_SEQUENCE: Record<PracticeFocus, QuestionCategory[]> = {
  intent: ["INTRODUCTION", "MOTIVATION", "WHY_ROLE", "CAREER_GOALS", "STRENGTHS", "QUESTIONS_FOR_INTERVIEWER"],
  grammar: ["INTRODUCTION", "EXPERIENCE", "PROBLEM_SOLVING", "FAILURE", "MOTIVATION", "QUESTIONS_FOR_INTERVIEWER"],
  vocabulary: ["INTRODUCTION", "EXPERIENCE", "STRENGTHS", "TEAMWORK", "SITUATIONAL", "QUESTIONS_FOR_INTERVIEWER"],
  structure: ["INTRODUCTION", "EXPERIENCE", "CONFLICT", "PROBLEM_SOLVING", "PRESSURE", "QUESTIONS_FOR_INTERVIEWER"],
  register: ["INTRODUCTION", "SALARY", "CONFLICT", "SITUATIONAL", "GERMAN_WORKPLACE_CULTURE", "QUESTIONS_FOR_INTERVIEWER"],
};

export interface InterviewPlan {
  version: 1;
  /** Practice interviews: the weak area this short interview trains. */
  focus?: PracticeFocus;
  role: string | null;
  roleField: JobFieldKey | null;
  /** Company interviews: how the role fits the company's business. */
  fit: RoleFit | null;
  topics: PlanTopic[];
  source: "ai" | "fallback";
}

export interface CandidateBackground {
  profile: CandidateProfile;
  experiences: Experience[];
  projects: ProjectEntry[];
  skills: SkillEntry[];
}

export interface PlanJob {
  title: string;
  /** Task bullets parsed from the posting (used by the fallback plan). */
  responsibilities?: string[];
  companyNameRaw: string | null;
  location: string | null;
  rawDescription: string;
  requiredSkills: string[];
  germanRequirement: string;
}

const CATEGORIES = Object.values(QuestionCategory) as [QuestionCategory, ...QuestionCategory[]];

/** Themes that should appear at most once per interview. */
const ONCE_ONLY = new Set<QuestionCategory>([
  "INTRODUCTION", "MOTIVATION", "WHY_COMPANY", "WHY_GERMANY", "WHY_ROLE", "TEAMWORK", "CONFLICT", "STRENGTHS",
  "WEAKNESSES", "PRESSURE", "FAILURE", "LEADERSHIP", "CAREER_GOALS", "SALARY", "RELOCATION", "WORK_AUTHORIZATION",
  "GERMAN_WORKPLACE_CULTURE", "QUESTIONS_FOR_INTERVIEWER",
]);

/** Plain-language purpose per category, for the fallback plan. */
export const CATEGORY_PURPOSE: Record<QuestionCategory, L> = {
  INTRODUCTION: { de: "Erster Eindruck: Kannst du deinen Werdegang kurz und klar zusammenfassen?", en: "First impression: can you sum up your background briefly and clearly?" },
  MOTIVATION: { de: "Prüft, was dich wirklich antreibt – mit konkreten Gründen statt Floskeln.", en: "Checks what really drives you – concrete reasons instead of empty phrases." },
  WHY_GERMANY: { de: "Prüft, ob dein Wunsch, in Deutschland zu arbeiten, durchdacht ist.", en: "Checks whether your wish to work in Germany is well thought through." },
  WHY_COMPANY: { de: "Prüft, ob du dich mit der Firma beschäftigt hast und warum gerade sie zu dir passt.", en: "Checks whether you researched the company and why it fits you in particular." },
  WHY_ROLE: { de: "Prüft, ob du verstehst, was die Stelle verlangt, und warum du sie willst.", en: "Checks whether you understand what the role requires and why you want it." },
  EDUCATION: { de: "Prüft, wie deine Ausbildung zu der Stelle passt.", en: "Checks how your education fits the role." },
  EXPERIENCE: { de: "Prüft deine echte Erfahrung: Was hast du selbst gemacht, und mit welchem Ergebnis?", en: "Checks your real experience: what did you do yourself, and with what result?" },
  INTERNSHIP: { de: "Prüft, was du im Praktikum gelernt und beigetragen hast.", en: "Checks what you learned and contributed during your internship." },
  STRENGTHS: { de: "Prüft Selbsteinschätzung: eine Stärke mit Beleg aus der Praxis.", en: "Checks self-assessment: a strength backed by a real example." },
  WEAKNESSES: { de: "Prüft Selbstreflexion und ob du aktiv an dir arbeitest.", en: "Checks self-reflection and whether you actively work on yourself." },
  TEAMWORK: { de: "Prüft, wie du im Team arbeitest und was dein Beitrag ist.", en: "Checks how you work in a team and what your contribution is." },
  CONFLICT: { de: "Prüft, ob du Konflikte sachlich und respektvoll löst.", en: "Checks whether you resolve conflicts calmly and respectfully." },
  LEADERSHIP: { de: "Prüft, ob du Verantwortung übernimmst und andere mitnimmst.", en: "Checks whether you take responsibility and bring others along." },
  FAILURE: { de: "Prüft, ob du zu Fehlern stehst und daraus lernst.", en: "Checks whether you own mistakes and learn from them." },
  PRESSURE: { de: "Prüft, wie du unter Druck priorisierst und ruhig bleibst.", en: "Checks how you prioritise and stay calm under pressure." },
  PROBLEM_SOLVING: { de: "Prüft dein Vorgehen: Wie zerlegst du ein Problem und findest eine Lösung?", en: "Checks your approach: how you break a problem down and find a solution." },
  CAREER_GOALS: { de: "Prüft, ob deine Ziele zur Stelle passen und realistisch sind.", en: "Checks whether your goals fit the role and are realistic." },
  RELOCATION: { de: "Prüft, ob dein Umzug nach Deutschland praktisch geplant ist.", en: "Checks whether your move to Germany is practically planned." },
  WORK_AUTHORIZATION: { de: "Prüft, ob du deinen Aufenthaltsstatus klar und ehrlich erklären kannst.", en: "Checks whether you can explain your residence status clearly and honestly." },
  SALARY: { de: "Prüft, ob du realistische Vorstellungen sachlich vertreten kannst.", en: "Checks whether you can state realistic expectations calmly." },
  GERMAN_WORKPLACE_CULTURE: { de: "Prüft, ob du die deutsche Arbeitskultur kennst (Pünktlichkeit, Direktheit, Sie/du).", en: "Checks whether you know German workplace culture (punctuality, directness, Sie/du)." },
  QUESTIONS_FOR_INTERVIEWER: { de: "Zeigt Interesse: Gute eigene Fragen hinterlassen einen starken letzten Eindruck.", en: "Shows interest: good questions of your own leave a strong final impression." },
  SITUATIONAL: { de: "Prüft, wie du in einer realistischen Situation aus dem Arbeitsalltag handelst.", en: "Checks how you would act in a realistic everyday work situation." },
};

const CATEGORY_TITLE: Record<QuestionCategory, L> = {
  INTRODUCTION: { de: "Vorstellung", en: "Introduction" },
  MOTIVATION: { de: "Motivation", en: "Motivation" },
  WHY_GERMANY: { de: "Warum Deutschland", en: "Why Germany" },
  WHY_COMPANY: { de: "Warum diese Firma", en: "Why this company" },
  WHY_ROLE: { de: "Warum diese Stelle", en: "Why this role" },
  EDUCATION: { de: "Ausbildung", en: "Education" },
  EXPERIENCE: { de: "Berufserfahrung", en: "Work experience" },
  INTERNSHIP: { de: "Praktikum", en: "Internship" },
  STRENGTHS: { de: "Stärken", en: "Strengths" },
  WEAKNESSES: { de: "Schwächen", en: "Weaknesses" },
  TEAMWORK: { de: "Teamarbeit", en: "Teamwork" },
  CONFLICT: { de: "Konflikte", en: "Conflict" },
  LEADERSHIP: { de: "Führung", en: "Leadership" },
  FAILURE: { de: "Fehler", en: "Failure" },
  PRESSURE: { de: "Druck", en: "Pressure" },
  PROBLEM_SOLVING: { de: "Problemlösung", en: "Problem solving" },
  CAREER_GOALS: { de: "Karriereziele", en: "Career goals" },
  RELOCATION: { de: "Umzug", en: "Relocation" },
  WORK_AUTHORIZATION: { de: "Arbeitserlaubnis", en: "Work permit" },
  SALARY: { de: "Gehalt", en: "Salary" },
  GERMAN_WORKPLACE_CULTURE: { de: "Arbeitskultur", en: "Workplace culture" },
  QUESTIONS_FOR_INTERVIEWER: { de: "Ihre Fragen", en: "Your questions" },
  SITUATIONAL: { de: "Situation", en: "Situation" },
};

const TOPIC_COUNT: Record<Interview["type"], number> = { GENERAL: 8, GERMANY_FOCUSED: 8, COMPANY_FOCUSED: 9, JOB_FOCUSED: 9 };

// ---------------------------------------------------------------- role

/**
 * Job field of the practised role: from the role text; else from the CV (job titles + skills,
 * e.g. "Design Engineer" with CATIA → mechanical); else the profile's first field.
 */
export function roleFieldFor(role: string | null, background: CandidateBackground): JobFieldKey | null {
  const fromRole = role ? classifyJob({ title: role }) : null;
  if (fromRole) return fromRole;
  const fromCv = suggestFields({
    roles: [...(role ? [role] : []), ...background.experiences.map((e) => e.role)],
    skills: background.skills.map((s) => s.name),
  })[0];
  if (fromCv) return fromCv;
  return background.profile.jobFields.find(isJobFieldKey) ?? null;
}

// ---------------------------------------------------------------- shared prompt context

function backgroundText({ profile, experiences, projects, skills }: CandidateBackground): string {
  const exp = experiences.map((e) => `- ${e.role} at ${e.company}${e.isInternship ? " (internship)" : ""}${e.description ? `: ${e.description}` : ""}`).join("\n") || "(none listed)";
  const proj = projects.map((p) => `- ${p.title}${p.technologies.length ? ` (${p.technologies.join(", ")})` : ""}${p.description ? `: ${p.description}` : ""}`).join("\n") || "(none listed)";
  return `Candidate (only reference what is listed here — never invent background):
- German level: ${profile.germanLevel}, English level: ${profile.englishLevel}
- Career goals: ${profile.careerGoals ?? "(not specified)"}
Experience:
${exp}
Projects:
${proj}
Skills: ${skills.map((s) => s.name).join(", ") || "(none listed)"}`;
}

function targetText(args: { type: Interview["type"]; role: string | null; field: JobFieldKey | null; fit: RoleFit | null; company?: CompanyGuide | null; job?: PlanJob | null }): string {
  const { type, role, field, fit, company, job } = args;
  const lines = [`Interview type: ${type}`, `Role the candidate practises for: ${role || "(not specified — infer from the CV)"}${field ? ` (job field: ${field})` : ""}`];
  if (company) {
    const matching = areasForField(company, field);
    lines.push(
      `TARGET COMPANY: ${company.name}. Use ONLY these facts from its official careers pages; never invent anything else about the company:`,
      `About: ${company.about.map((f) => f.text.en).join(" ")}`,
      `Business areas: ${company.areas.map((a) => `${a.name} (${a.about.en})`).join("; ")}`,
      `What they say they look for: ${company.lookFor.filter((f) => f.src !== undefined).map((f) => f.text.en).join("; ")}`,
      `Role fit: ${fit}${fit === "core" ? " — the role is at the heart of this company's business." : fit === "adjacent" ? ` — the role is NOT the company's core business but fits these areas: ${matching.map((a) => a.name).join(", ")}. A real recruiter would ask pointedly why someone with this profile chooses this company and which area they aim for.` : fit === "outside" ? " — the role is outside the company's main business areas. A real recruiter would ask pointedly why this company and where the candidate sees themselves in it." : ""}`,
    );
  }
  if (job) {
    lines.push(
      `TARGET JOB POSTING (base job questions only on this text; never invent facts about the employer):`,
      `Title: ${job.title} · Company: ${job.companyNameRaw ?? "(not stated)"} · Location: ${job.location ?? "(not stated)"} · German: ${job.germanRequirement}`,
      `Key skills: ${job.requiredSkills.join(", ") || "(none detected)"}`,
      `Posting (shortened):\n${job.rawDescription.slice(0, 2500)}`,
    );
  }
  if (type === "GERMANY_FOCUSED") lines.push("Focus: moving to and working in Germany — motivation for Germany, relocation, German workplace culture, language.");
  return lines.join("\n");
}

// ---------------------------------------------------------------- plan

const textField = z.string().trim().min(2).max(600);
const topicSchema = z.object({
  titleDe: z.string().trim().min(2).max(80),
  titleEn: z.string().trim().min(2).max(80),
  purposeDe: z.string().trim().min(5).max(260),
  purposeEn: z.string().trim().min(5).max(260),
  category: z.enum(CATEGORIES).catch("EXPERIENCE"),
  questionDe: textField,
  questionEn: textField,
});
// One malformed topic (e.g. a missing translation) is dropped instead of failing the whole plan.
const planSchema = z.object({
  topics: z
    .array(z.unknown())
    .max(16)
    .transform((arr) => arr.flatMap((t) => {
      const parsed = topicSchema.safeParse(t);
      return parsed.success ? [parsed.data] : [];
    })),
});

const PLAN_SYSTEM = `You are an experienced HR interviewer in Germany preparing a structured job interview with an international candidate. Write the interview PLAN: an agenda of distinct topics, each with the purpose (what the interviewer evaluates with it) and a starting question.

Rules:
- Topic 1 is always the introduction (category INTRODUCTION): a natural, personal opening (greet, mention the company or position if there is one, ask the candidate to introduce themselves).
- The last topic is always "questions for us" (category QUESTIONS_FOR_INTERVIEWER).
- In between, cover: motivation for THIS target (company / position / Germany — whatever the interview is about); at most TWO deep-dives into SPECIFIC, DIFFERENT items of the candidate's CV (name the project or employer; never two topics about the same job or project); exactly one "your skills in our business" question — how the candidate would apply their role's skills in the target's business area or the posting's tasks (category PROBLEM_SOLVING or SITUATIONAL); and core HR ground (teamwork or conflict, strengths or weaknesses, pressure, failure).
- Every topic must be a different theme. Never two topics on overlapping themes (e.g. not "criticism" and "feedback", not "conflict" and "disagreement in the group").
- For a company interview: connect topics to the company's business areas and the candidate's role. If the role is not the company's core business, include the pointed "why us with your profile, and which area?" question. Use ONLY the given company facts.
- For a job interview: at least three topics about concrete, DIFFERENT requirements or tasks from the posting.
- Questions: formal "Sie" in German, natural spoken interview style, one question at a time. Difficulty BEGINNER = short, simple sentences (A2–B1 German); INTERMEDIATE = normal; ADVANCED = more demanding and probing.
- purposeDe/purposeEn: ONE short sentence for a language learner explaining what the interviewer tests and why it matters (German starts with "Prüft", English with "Checks"); written to the candidate ("du"/"you").
- titleDe/titleEn: 2–5 word topic label.
- Never invent facts about the candidate beyond the CV, or about the company beyond the given facts.

Respond with ONLY JSON: {"topics":[{"titleDe":string,"titleEn":string,"purposeDe":string,"purposeEn":string,"category":string,"questionDe":string,"questionEn":string}]}
category is one of: ${CATEGORIES.join(", ")}.`;

export interface PlanArgs extends CandidateBackground {
  type: Interview["type"];
  language: Interview["language"];
  difficulty: Interview["difficulty"];
  role: string | null;
  company?: CompanyGuide | null;
  job?: PlanJob | null;
  /** Fallback question source for a category (question bank / company guide). */
  fallbackQuestion: (category: QuestionCategory) => Promise<L | null>;
  /** Fixed opener to use if the AI plan fails (company greeting / job opener). */
  fallbackOpener: L | null;
  /** Short practice interview that trains one weak feedback category. */
  focus?: PracticeFocus | null;
}

/** Normalises a plan: intro first, one closing last, each once-only theme once, capped length. */
function normalizeTopics(raw: Omit<PlanTopic, "id">[], count: number): Omit<PlanTopic, "id">[] {
  const seen = new Set<QuestionCategory>();
  const middle: Omit<PlanTopic, "id">[] = [];
  let intro: Omit<PlanTopic, "id"> | null = null;
  let closing: Omit<PlanTopic, "id"> | null = null;
  for (const t of raw) {
    if (t.category === "INTRODUCTION") { intro ??= t; continue; }
    if (t.category === "QUESTIONS_FOR_INTERVIEWER") { closing ??= t; continue; }
    if (t.category === "EXPERIENCE" && middle.filter((m) => m.category === "EXPERIENCE").length >= 2) continue;
    if (ONCE_ONLY.has(t.category) && seen.has(t.category)) continue;
    seen.add(t.category);
    middle.push(t);
  }
  return [...(intro ? [intro] : []), ...middle.slice(0, count - (intro ? 1 : 0) - 1), ...(closing ? [closing] : [])];
}

const withIds = (topics: Omit<PlanTopic, "id">[]): PlanTopic[] => topics.map((t, i) => ({ ...t, id: `t${i + 1}` }));

const FALLBACK_SEQUENCE: Record<Interview["type"], QuestionCategory[]> = {
  GENERAL: ["INTRODUCTION", "MOTIVATION", "EXPERIENCE", "STRENGTHS", "TEAMWORK", "PROBLEM_SOLVING", "WEAKNESSES", "QUESTIONS_FOR_INTERVIEWER"],
  GERMANY_FOCUSED: ["INTRODUCTION", "WHY_GERMANY", "EXPERIENCE", "GERMAN_WORKPLACE_CULTURE", "TEAMWORK", "RELOCATION", "WEAKNESSES", "QUESTIONS_FOR_INTERVIEWER"],
  COMPANY_FOCUSED: ["INTRODUCTION", "WHY_COMPANY", "EXPERIENCE", "MOTIVATION", "TEAMWORK", "PROBLEM_SOLVING", "STRENGTHS", "CONFLICT", "QUESTIONS_FOR_INTERVIEWER"],
  JOB_FOCUSED: ["INTRODUCTION", "WHY_ROLE", "EXPERIENCE", "PROBLEM_SOLVING", "TEAMWORK", "STRENGTHS", "PRESSURE", "CAREER_GOALS", "QUESTIONS_FOR_INTERVIEWER"],
};

const shorten = (s: string, n = 140) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, "")} …` : s);

const BULLET = /^\s*(?:[•\-–*·▪]|\d+[.)])\s+/;
const TASK_HEADING = /^\s*(ihre\s+|deine\s+|die\s+)?(aufgaben|tätigkeiten|tasks|responsibilities|your role|what you('|’)ll do|das erwartet)/i;
const NEXT_HEADING = /^\s*(ihr\s+|dein\s+)?(profil|qualifikation|anforderungen|requirements|what you bring|das bringst|benefits|wir bieten|unser angebot)/i;

/** Task bullets from the posting text: the bullets under "Aufgaben"/"Tasks", else the first bullets. */
export function postingTasks(job: PlanJob): string[] {
  if (job.responsibilities?.length) return job.responsibilities;
  const lines = job.rawDescription.split(/\r?\n/);
  const start = lines.findIndex((l) => TASK_HEADING.test(l));
  const section: string[] = [];
  for (const line of start >= 0 ? lines.slice(start + 1) : lines) {
    if (start >= 0 && NEXT_HEADING.test(line)) break;
    if (BULLET.test(line)) section.push(line.replace(BULLET, "").trim());
  }
  return section;
}

/** "cad" → "CAD", "konstruktion" → "Konstruktion". */
const displaySkill = (s: string) => (s.length <= 4 ? s.toUpperCase() : s[0].toUpperCase() + s.slice(1));

/** Questions about the posting's own tasks/skills — without AI, straight from the posting. */
function jobFallbackTopics(job: PlanJob): Omit<PlanTopic, "id">[] {
  const purpose: L = {
    de: "Prüft, ob du eine konkrete Anforderung der Stelle mit eigener Erfahrung belegen kannst.",
    en: "Checks whether you can back up a concrete requirement of the role with your own experience.",
  };
  const tasks = postingTasks(job).filter((r) => r.length > 15).slice(0, 2);
  const fromTasks = tasks.map((task, i): Omit<PlanTopic, "id"> => ({
    title: { de: `Aufgabe ${i + 1} der Stelle`, en: `Task ${i + 1} of the role` },
    purpose,
    category: i === 0 ? "EXPERIENCE" : "PROBLEM_SOLVING",
    question: {
      de: `In der Stellenausschreibung steht: „${shorten(task)}“. Welche Erfahrung haben Sie mit dieser Aufgabe, und wie würden Sie sie angehen?`,
      en: `The job posting says: "${shorten(task)}". What experience do you have with this task, and how would you approach it?`,
    },
  }));
  const fromSkills = job.requiredSkills.slice(0, 2 - fromTasks.length).map(displaySkill).map((skill, i): Omit<PlanTopic, "id"> => ({
    title: { de: `Anforderung: ${skill}`, en: `Requirement: ${skill}` },
    purpose,
    category: fromTasks.length + i === 0 ? "EXPERIENCE" : "PROBLEM_SOLVING",
    question: {
      de: `Die Stelle verlangt Kenntnisse in „${skill}“. Wo haben Sie das bisher eingesetzt, und mit welchem Ergebnis?`,
      en: `The role requires "${skill}". Where have you used it so far, and with what result?`,
    },
  }));
  return [...fromTasks, ...fromSkills];
}

/** CV-specific experience question from the latest job, if there is one. */
function cvExperienceTopic(background: CandidateBackground): Omit<PlanTopic, "id"> | null {
  const latest = [...background.experiences].filter((e) => !e.isInternship).sort((a, b) => +new Date(b.startDate) - +new Date(a.startDate))[0];
  if (!latest) return null;
  return {
    title: { de: `Erfahrung bei ${latest.company}`, en: `Experience at ${latest.company}` },
    purpose: CATEGORY_PURPOSE.EXPERIENCE,
    category: "EXPERIENCE",
    question: {
      de: `Sie haben als ${latest.role} bei ${latest.company} gearbeitet. Was waren dort Ihre wichtigsten Aufgaben, und auf welches Ergebnis sind Sie besonders stolz?`,
      en: `You worked as ${latest.role} at ${latest.company}. What were your main tasks there, and which result are you most proud of?`,
    },
  };
}

async function fallbackPlan(args: PlanArgs): Promise<Omit<PlanTopic, "id">[]> {
  const topics: Omit<PlanTopic, "id">[] = [];
  const jobTopics = args.job ? jobFallbackTopics(args.job) : [];
  for (const category of args.focus ? FOCUS_SEQUENCE[args.focus] : FALLBACK_SEQUENCE[args.type]) {
    // Job interview: the posting's own tasks replace generic experience/problem-solving questions.
    const fromJob = jobTopics.find((t) => t.category === category);
    if (fromJob) {
      topics.push(fromJob);
      continue;
    }
    const cvTopic = category === "EXPERIENCE" ? cvExperienceTopic(args) : null;
    if (cvTopic) {
      topics.push(cvTopic);
      continue;
    }
    const question = category === "INTRODUCTION" && args.fallbackOpener ? args.fallbackOpener : await args.fallbackQuestion(category);
    if (!question) continue;
    topics.push({ title: CATEGORY_TITLE[category], purpose: CATEGORY_PURPOSE[category], category, question });
  }
  return topics;
}

export async function createPlan(args: PlanArgs): Promise<InterviewPlan> {
  const field = roleFieldFor(args.role, args);
  const fit = args.company ? roleFit(args.company, field) : null;
  const count = args.focus ? 6 : TOPIC_COUNT[args.type];
  const focusLine = args.focus
    ? `\nPRACTICE FOCUS: this is a short practice interview to train the candidate's weakest skill: ${FOCUS_BRIEF[args.focus]} At least 3 of the middle topics must directly train this skill; each purpose should say how the question trains it.`
    : "";

  const prompt = `${targetText({ type: args.type, role: args.role, field, fit, company: args.company, job: args.job })}
Interview language: ${args.language === "EN" ? "English" : "German"} · Difficulty: ${args.difficulty}${focusLine}

${backgroundText(args)}

Write exactly ${count} topics.`;

  // The plan is long and made once per interview: more time and one extra attempt.
  const result = await generateJson(PLAN_SYSTEM, prompt, planSchema, { timeoutMs: 30_000, attempts: 3 });
  let topics: Omit<PlanTopic, "id">[] | null = null;
  if (result) {
    const normalized = normalizeTopics(
      result.topics.map((t) => ({
        title: { de: t.titleDe, en: t.titleEn },
        purpose: { de: t.purposeDe, en: t.purposeEn },
        category: t.category,
        question: { de: t.questionDe, en: t.questionEn },
      })),
      count,
    );
    const hasIntro = normalized[0]?.category === "INTRODUCTION";
    const hasClosing = normalized[normalized.length - 1]?.category === "QUESTIONS_FOR_INTERVIEWER";
    if (normalized.length >= 6 && hasIntro && hasClosing) topics = normalized;
  }
  const source = topics ? "ai" : "fallback";
  topics ??= await fallbackPlan(args);

  return { version: 1, ...(args.focus ? { focus: args.focus } : {}), role: args.role, roleField: field, fit, topics: withIds(topics), source };
}

export function readPlan(value: unknown): InterviewPlan | null {
  if (!value || typeof value !== "object") return null;
  const p = value as InterviewPlan;
  return p.version === 1 && Array.isArray(p.topics) && p.topics.length > 0 ? p : null;
}

// ---------------------------------------------------------------- each turn

const conductSchema = z.object({
  claims: z
    .array(
      z.object({
        topic: z.string().trim().min(1).max(80).transform((t) => t.toLowerCase()),
        claimText: z.string().trim().min(1).max(1000),
        isVague: z.boolean().nullish().transform((v) => v ?? false),
      }),
    )
    .catch([])
    .transform((c) => c.slice(0, 10)),
  action: z.enum(["follow_up", "next_topic"]).catch("next_topic"),
  followUpDe: z.string().trim().max(600).nullish().transform((v) => v || null),
  followUpEn: z.string().trim().max(600).nullish().transform((v) => v || null),
  followUpWhyDe: z.string().trim().max(220).nullish().transform((v) => v || null),
  followUpWhyEn: z.string().trim().max(220).nullish().transform((v) => v || null),
  // Models sometimes write "t5 · Teamwork" — keep just the id.
  nextTopicId: z
    .string()
    .nullish()
    .transform((v) => v?.match(/t\d{1,2}/i)?.[0].toLowerCase() ?? null),
  nextQuestionDe: z.string().trim().max(600).nullish().transform((v) => v || null),
  nextQuestionEn: z.string().trim().max(600).nullish().transform((v) => v || null),
});
export type ConductResult = z.infer<typeof conductSchema>;

const CONDUCT_SYSTEM = `You are an experienced HR interviewer in Germany conducting a structured interview with an international candidate. You follow your interview PLAN, but you listen: you know every question you already asked, why you asked it, and everything the candidate answered.

Each turn, decide:
- "follow_up": ONLY if follow-ups are allowed AND the latest answer was vague, lacked a concrete example/result, or raised something genuinely worth probing. Ask about what the candidate actually said. Never re-ask something already answered.
- "next_topic": otherwise. Pick the best next topic from the OPEN topics (the closing "questions for us" topic only when it is the last open one) and write its question FRESH for this conversation: keep the topic's purpose, but connect naturally to what the candidate said earlier where it fits (e.g. "Sie hatten vorhin … erwähnt"). Never ask about a theme that was already covered.

ALWAYS fill nextTopicId + nextQuestionDe/En (even when you choose a follow-up — it is used if the follow-up isn't possible). When you choose a follow-up, fill followUpDe/En with the follow-up QUESTION itself, spoken by you to the candidate (formal "Sie" in German, no prefix, no explanation). Separately fill followUpWhyDe/En: one short sentence for a language learner on what the follow-up checks (German starts with "Hakt nach:", English with "Follow-up:"), written to the candidate ("du"/"you"); it is shown only after the interview, never as the question.
"claims": concrete facts the latest answer reveals; "topic" short, lowercase, reusable.
Questions: formal "Sie" in German, natural spoken style, one question at a time, match the difficulty. Use ONLY the given company/job facts and the candidate's CV; never invent anything.

Respond with ONLY JSON: {"claims":[{"topic":string,"claimText":string,"isVague":boolean}],"action":"follow_up"|"next_topic","followUpDe":string|null,"followUpEn":string|null,"followUpWhyDe":string|null,"followUpWhyEn":string|null,"nextTopicId":string,"nextQuestionDe":string,"nextQuestionEn":string}`;

export interface ConductArgs extends CandidateBackground {
  interview: Interview;
  plan: InterviewPlan;
  turns: InterviewTurn[];
  claims: InterviewClaim[];
  openTopicIds: string[];
  allowFollowUp: boolean;
  company?: CompanyGuide | null;
  job?: PlanJob | null;
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)} …` : s);

export async function conductTurn(args: ConductArgs): Promise<ConductResult | null> {
  const { interview, plan, turns } = args;
  const titleOf = new Map(plan.topics.map((t) => [t.id, t.title.en]));
  const transcript = turns
    .filter((t) => t.answeredAt)
    .map((t) => `[${t.topicId ?? "?"} · ${titleOf.get(t.topicId ?? "") ?? ""}${t.questionSource === "GENERATED_FOLLOWUP" ? " · follow-up" : ""}] Q: ${t.questionText}\nA: ${clip(t.transcript ?? "", 700)}`)
    .join("\n\n");
  const planLines = plan.topics
    .map((t) => `${t.id} [${args.openTopicIds.includes(t.id) ? "OPEN" : "done"}] ${t.title.en} (${t.category}) — purpose: ${t.purpose.en} — starting question: "${interview.language === "EN" ? t.question.en : t.question.de}"`)
    .join("\n");
  const latest = turns[turns.length - 1];

  const prompt = `${targetText({ type: interview.type, role: plan.role, field: plan.roleField, fit: plan.fit, company: args.company, job: args.job })}
Interview language: ${interview.language === "EN" ? "English" : "German (formal Sie)"} · Difficulty: ${interview.difficulty}

${backgroundText(args)}

INTERVIEW PLAN (status):
${planLines}

Follow-ups allowed now: ${args.allowFollowUp ? "yes" : "NO — choose next_topic"}
Known claims: ${args.claims.map((c) => `[${c.topic}] ${c.claimText}`).join("; ") || "(none yet)"}

FULL CONVERSATION SO FAR:
${transcript}

Latest question: "${latest?.questionText ?? ""}"
Latest answer: "${latest?.transcript ?? ""}"`;

  return generateJson(CONDUCT_SYSTEM, prompt, conductSchema);
}
