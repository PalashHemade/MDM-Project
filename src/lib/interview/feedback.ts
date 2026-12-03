import { z } from "zod";
import { generateJson } from "@/lib/llm/gemini";
import type { CandidateProfile, Interview, InterviewTurn } from "@/generated/prisma/client";
import type { UiLanguage } from "@/lib/i18n/dictionaries";
import { buildDeliveryReport, readSpeech, type DeliveryReport } from "@/lib/speech/delivery";
import { readPlan, type InterviewPlan } from "./planner";

/*
 * End-of-interview feedback.
 *
 * The model scores each category ONCE, on an absolute "job-ready" scale.
 * Everything numeric after that is deterministic code:
 *   - the overall job-ready score is the plain average of the categories;
 *   - the headline "level score" lifts each score toward 100 by a fixed
 *     share depending on the difficulty the candidate chose:
 *       adjusted = score + (100 − score) × bonus
 *     (Beginner 0.4, Intermediate 0.2, Advanced 0 — so 50 → 70 / 60 / 50).
 * Vocabulary repetition is counted in code and handed to the model as
 * evidence, and every quoted mistake is checked against the real answers.
 */

export const FEEDBACK_CATEGORIES = ["intent", "grammar", "vocabulary", "structure", "register"] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const DIFFICULTY_BONUS: Record<Interview["difficulty"], number> = {
  BEGINNER: 0.4,
  INTERMEDIATE: 0.2,
  ADVANCED: 0,
};

/** Interviews with fewer answers than this are too short to rate fairly. */
export const MIN_ANSWERS_FOR_FEEDBACK = 3;

export function levelAdjust(score: number, difficulty: Interview["difficulty"]): number {
  return Math.round(score + (100 - score) * DIFFICULTY_BONUS[difficulty]);
}

// ---------------------------------------------------------------- report shape

export const CORRECTION_TYPES = ["grammar", "word_order", "wording", "register"] as const;

export interface FeedbackReport {
  version: 1;
  /** Language the explanations were written in (the UI language at generation time). */
  lang: UiLanguage;
  difficulty: Interview["difficulty"];
  jobReadyScore: number;
  levelScore: number;
  categories: Record<FeedbackCategory, { score: number; levelScore: number; reason: string }>;
  summary: string;
  strengths: string[];
  recommendations: string[];
  corrections: { type: (typeof CORRECTION_TYPES)[number]; original: string; corrected: string; explanation: string }[];
  /** basedOn: the candidate's own words the tip responds to (verified verbatim). */
  tips: { title: string; detail: string; basedOn: string }[];
  repeatedWords: { word: string; count: number }[];
  answeredCount: number;
  /** How the candidate spoke (spoken answers only). Not part of the job-ready average. */
  delivery?: DeliveryReport | null;
  /** Some answers were spoken, but too few words to score delivery fairly. */
  deliveryTooShort?: boolean;
  /** Planned interviews: how well each plan topic's purpose was met (shown with "Warum diese Frage?"). */
  topicNotes?: { topicId: string; note: string }[];
}

// ---------------------------------------------------------------- repetition stats

const STOPWORDS = new Set(
  `
  der die das den dem des ein eine einer einen einem eines und oder aber auch
  ich du er sie es wir ihr mich mir mein meine meinen meiner meinem dich dir sich uns euch ihnen ihm ihn
  ist bin bist sind war waren habe hat haben hatte hatten wird werden wurde kann konnte möchte würde
  nicht kein keine sehr so wie was wer wo wann warum weil dass wenn als ob da dann denn noch schon nur
  mit von zu zum zur bei aus auf für über unter nach vor in im an am um bis durch gegen ohne also
  diese dieser dieses diesen hier dort man mehr viel viele
  the a an and or but also i you he she it we they me my mine your his her our their them us
  is am are was were be been have has had will would can could should do does did
  not no very so as what who where when why because that if than then there here
  with of to for on in at by from about into over after before this these those
  just more much many some any all
  `
    .split(/\s+/)
    .filter(Boolean),
);

/** Content words the candidate used 3+ times, most frequent first. */
export function findRepeatedWords(answers: string[]): { word: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const answer of answers) {
    for (const raw of answer.toLowerCase().split(/[^\p{L}\p{N}-]+/u)) {
      const word = raw.replace(/^-+|-+$/g, "");
      if (word.length < 3 || STOPWORDS.has(word) || /^\d+$/.test(word)) continue;
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }
  return [...counts]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));
}

// ---------------------------------------------------------------- model call

const reasonText = z.string().trim().min(1).max(400);
const categorySchema = z.object({
  score: z.coerce.number().min(0).max(100).transform((n) => Math.round(n)),
  reason: reasonText,
});

const modelSchema = z.object({
  categories: z.object({
    intent: categorySchema,
    grammar: categorySchema,
    vocabulary: categorySchema,
    structure: categorySchema,
    register: categorySchema,
  }),
  summary: z.string().trim().min(1).max(400),
  strengths: z.array(z.string().trim().min(1).max(300)).min(1).transform((a) => a.slice(0, 2)),
  recommendations: z.array(z.string().trim().min(1).max(300)).transform((a) => a.slice(0, 4)),
  corrections: z
    .array(
      z.object({
        type: z.enum(CORRECTION_TYPES).catch("grammar"),
        original: z.string().trim().min(1).max(300),
        corrected: z.string().trim().min(1).max(300),
        explanation: z.string().trim().min(1).max(300),
      }),
    )
    .transform((a) => a.slice(0, 10)),
  tips: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        detail: z.string().trim().min(1).max(400),
        basedOn: z.string().trim().min(1).max(300),
      }),
    )
    .transform((a) => a.slice(0, 4)),
  topicNotes: z
    .array(z.object({ topicId: z.string().trim().max(10), note: z.string().trim().min(1).max(300) }))
    .nullish()
    .catch(null)
    .transform((a) => (a ?? []).slice(0, 14)),
});

function systemInstruction(interviewLanguage: "DE" | "EN", uiLang: UiLanguage) {
  const target = interviewLanguage === "DE" ? "German" : "English";
  // Feedback speaks TO the candidate ("you"/"du"), never about them ("the candidate").
  const explainIn =
    uiLang === "de"
      ? 'simple German (CEFR A2–B1 level, short sentences), speaking directly to the candidate with "du" — never "der Kandidat"'
      : 'simple English, speaking directly to the candidate as "you" — never "the candidate"';

  return `You are an experienced HR interview coach and ${target} language teacher. You evaluate a completed practice job interview held in ${target} by an international candidate preparing for jobs in Germany.

Score every category from 0 to 100 against ONE fixed standard: what a hiring manager in Germany expects from a job-ready candidate in a real interview. Do NOT adjust for the candidate's level or the interview difficulty — that is handled separately.

Scoring anchors (use the full range, be honest, never inflate):
- 90–100: polished, professional, essentially no issues.
- 75–89: good; minor issues that would not hurt the candidate.
- 60–74: understandable and acceptable, but noticeable issues.
- 40–59: frequent issues that would weaken the candidate's impression.
- 0–39: major problems; answers hard to follow or largely off-target.

Categories:
- "intent": Does each answer address the question asked and give a clear reason or motivation? Penalise dodging, off-topic answers, and empty claims like "I am very motivated" with no reason.
- "grammar": Correctness of ${target} grammar for a professional setting${interviewLanguage === "DE" ? " (verb-second position, verb-final in subordinate clauses with weil/dass/ob, articles and cases, separable verbs, tense)" : ""}.
- "vocabulary": Range and fitting word choice. Penalise repeating the same words, overly basic words, and wrong word choices (false friends). Use the repetition data provided — it is counted exactly.
- "structure": Are answers organised and concrete — a concrete example (situation → what I did → result) instead of vague statements?
- "register": Professional tone${interviewLanguage === "DE" ? ': consistent formal "Sie", polite forms (e.g. "Ich würde gern …", "Könnten Sie …"), no slang or overly casual phrasing' : ": polite, professional phrasing, no slang or overly casual phrasing"}.

Rules:
- Base everything ONLY on what the candidate actually wrote. Never invent facts or mistakes.
- "corrections": the most important individual mistakes (max 7), most harmful first. "original" MUST be copied EXACTLY, character for character, from one of the candidate's answers (a short phrase or sentence, not a whole paragraph). "corrected" is the improved version in ${target}. Only include real mistakes — if an answer has none, include nothing for it.
- "type": use "word_order" for every error about the position of the verb or subject${interviewLanguage === "DE" ? ' (verb-second, verb-final after weil/dass/ob, inverted questions like "Wann bekomme ich …")' : ""}; "register" for tone/formality; "wording" only for a wrong or unidiomatic word choice; "grammar" for everything else.
- "explanation": name the specific rule that was broken, correctly, in one sentence. Never explain a different rule than the one the correction fixes.
- "tips": 3 practical tips targeting the patterns behind THIS candidate's mistakes. Every tip MUST address a mistake the candidate actually made: "basedOn" MUST be copied EXACTLY, character for character, from the candidate's answers and show that mistake. Never give a tip about a mistake that does not appear in the answers.${interviewLanguage === "DE" ? ' Common German-learner traps to look for — only if they really occur: verb position, word order after weil/dass, articles and cases, Sie/du, false friends, "Ich bin 25 Jahre" without "alt".' : ""}
- "strengths": 1–2 genuine, specific things the candidate did well.
- "recommendations": 2–4 short, actionable next steps for the next practice session.
- "summary": one or two sentences: first something the candidate genuinely did well, then the single most important thing to improve next.
- "topicNotes": ONLY when an INTERVIEW PLAN is given: one entry per plan topic that was asked, with its id and ONE short sentence on how well the answer(s) met that topic's purpose and what would make it stronger. Otherwise an empty array.
- Tone: the SCORES stay honest, but all text is constructive coaching that builds confidence. Phrase weaknesses as next steps ("Try to …", "Next time, …"), never as verdicts. Do not use words like "failed", "poor", "urgent", "significant gap" or "struggled".
- Write "reason", "summary", "strengths", "recommendations", "explanation", "tips" and "topicNotes" in ${explainIn}. Keep "original" and "corrected" in ${target}.

Respond with ONLY a JSON object, no markdown, exactly this shape:
{
  "categories": {
    "intent": { "score": number, "reason": string },
    "grammar": { "score": number, "reason": string },
    "vocabulary": { "score": number, "reason": string },
    "structure": { "score": number, "reason": string },
    "register": { "score": number, "reason": string }
  },
  "summary": string,
  "strengths": string[],
  "recommendations": string[],
  "corrections": [{ "type": "grammar" | "word_order" | "wording" | "register", "original": string, "corrected": string, "explanation": string }],
  "tips": [{ "title": string, "detail": string, "basedOn": string }],
  "topicNotes": [{ "topicId": string, "note": string }]
}`;
}

export interface FeedbackCompany {
  name: string;
  lookFor: string[];
}

export interface FeedbackJob {
  title: string;
  companyNameRaw: string | null;
  requiredSkills: string[];
}

function buildPrompt(
  interview: Interview,
  profile: CandidateProfile,
  answered: InterviewTurn[],
  repeated: { word: string; count: number }[],
  job?: FeedbackJob | null,
  company?: FeedbackCompany | null,
  plan?: InterviewPlan | null,
) {
  const transcript = answered
    .map((t, i) => `Q${i + 1}${t.topicId ? ` [${t.topicId}]` : ""}: ${t.questionText}\nA${i + 1}: ${t.transcript}`)
    .join("\n\n");
  const planLine = plan
    ? `${plan.focus ? `\nThis was a short PRACTICE interview to train "${plan.focus}". In "summary" and "recommendations", say specifically how the candidate did on that skill and what to practise next.\n` : ""}
INTERVIEW PLAN (topic id · purpose):${plan.role ? ` Role practised: ${plan.role}.` : ""}
${plan.topics.map((t) => `${t.id} · ${t.title.en}: ${t.purpose.en}`).join("\n")}
`
    : "";
  const repetition = repeated.length ? repeated.map((r) => `"${r.word}" ×${r.count}`).join(", ") : "(no content word repeated 3+ times)";

  const jobLine = job
    ? `
Target job practised for: "${job.title}"${job.companyNameRaw ? ` at ${job.companyNameRaw}` : ""}. Key skills in the posting: ${job.requiredSkills.join(", ") || "(none detected)"}.
For "intent" and "structure", also judge how well the answers connect the candidate's background to THIS job; mention the job in "summary" and "recommendations" where useful.
`
    : "";

  const companyLine = company
    ? `
Company practised for: ${company.name}. What the company says it looks for (official careers pages): ${company.lookFor.join("; ") || "(not stated)"}.
For "intent" and "structure", also judge how well the answers show motivation for ${company.name} and connect the candidate's background to it; mention the company in "summary" and "recommendations" where useful.
`
    : "";

  return `${jobLine}${companyLine}${planLine}Candidate's self-reported levels: German ${profile.germanLevel}, English ${profile.englishLevel}
Interview difficulty chosen: ${interview.difficulty}

Repeated content words across all answers (exact counts): ${repetition}

Interview transcript:
${transcript}`;
}

// ---------------------------------------------------------------- quote check

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[„“”"'’‘«»]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,!?;:])/g, "$1")
    .trim();

/** True when `quote` appears (case/quote/whitespace-insensitive) in the candidate's answers. */
function isVerbatim(quote: string, haystack: string): boolean {
  const q = normalize(quote).replace(/[.!?]+$/, "");
  return q.length > 0 && haystack.includes(q);
}

/** Keeps only tips grounded in something the candidate actually wrote. */
function verifyTips(tips: FeedbackReport["tips"], answers: string[]) {
  const haystack = normalize(answers.join(" \n "));
  return tips.filter((tip) => isVerbatim(tip.basedOn, haystack)).slice(0, 3);
}

/** Keeps only corrections whose "original" really appears in the candidate's answers. */
function verifyCorrections(corrections: FeedbackReport["corrections"], answers: string[]) {
  const haystack = normalize(answers.join(" \n "));
  const seen = new Set<string>();
  return corrections.filter((c) => {
    const original = normalize(c.original).replace(/[.!?]+$/, "");
    if (!original || original === normalize(c.corrected).replace(/[.!?]+$/, "")) return false;
    if (seen.has(original) || !haystack.includes(original)) return false;
    seen.add(original);
    return true;
  });
}

// ---------------------------------------------------------------- entry point

export type GenerateFeedbackResult =
  | { status: "OK"; report: FeedbackReport }
  | { status: "TOO_SHORT" }
  | { status: "UNAVAILABLE" };

export async function generateFeedback(
  interview: Interview,
  profile: CandidateProfile,
  turns: InterviewTurn[],
  uiLang: UiLanguage,
  job?: FeedbackJob | null,
  company?: FeedbackCompany | null,
): Promise<GenerateFeedbackResult> {
  const answered = turns.filter((t) => t.answeredAt && t.transcript?.trim());
  if (answered.length < MIN_ANSWERS_FOR_FEEDBACK) return { status: "TOO_SHORT" };

  const answers = answered.map((t) => t.transcript!);
  const plan = readPlan(interview.plan);
  const repeatedWords = findRepeatedWords(answers);

  const result = await generateJson(
    systemInstruction(interview.language, uiLang),
    buildPrompt(interview, profile, answered, repeatedWords, job, company, plan),
    modelSchema,
  );
  if (!result) return { status: "UNAVAILABLE" };

  const spoken = answered.flatMap((t) => {
    const speech = readSpeech(t.transcriptWordTimestamps);
    return speech ? [{ sequence: t.sequence, speech }] : [];
  });
  const delivery = buildDeliveryReport(spoken, interview.language, (score) => levelAdjust(score, interview.difficulty));

  const categories = Object.fromEntries(
    FEEDBACK_CATEGORIES.map((key) => {
      const { score, reason } = result.categories[key];
      return [key, { score, levelScore: levelAdjust(score, interview.difficulty), reason }];
    }),
  ) as FeedbackReport["categories"];

  const jobReadyScore = Math.round(
    FEEDBACK_CATEGORIES.reduce((sum, key) => sum + categories[key].score, 0) / FEEDBACK_CATEGORIES.length,
  );

  return {
    status: "OK",
    report: {
      version: 1,
      lang: uiLang,
      difficulty: interview.difficulty,
      jobReadyScore,
      levelScore: levelAdjust(jobReadyScore, interview.difficulty),
      categories,
      summary: result.summary,
      strengths: result.strengths,
      recommendations: result.recommendations,
      corrections: verifyCorrections(result.corrections, answers).slice(0, 7),
      tips: verifyTips(result.tips, answers),
      repeatedWords,
      answeredCount: answered.length,
      delivery,
      deliveryTooShort: spoken.length > 0 && !delivery,
      topicNotes: plan
        ? result.topicNotes.filter((n, i, all) => answered.some((t) => t.topicId === n.topicId) && all.findIndex((m) => m.topicId === n.topicId) === i)
        : undefined,
    },
  };
}

/** The weakest category's reason — stored in the legacy mainWeakness column. */
export function weakestReason(report: FeedbackReport): string {
  const weakest = FEEDBACK_CATEGORIES.reduce((a, b) => (report.categories[b].score < report.categories[a].score ? b : a));
  return report.categories[weakest].reason;
}
