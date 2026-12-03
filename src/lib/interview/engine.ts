import { prisma } from "@/lib/prisma";
import { callOrchestrator, type CompanyContext, type JobContext } from "./orchestrator";
import type { Difficulty, Interview, InterviewTurn, Prisma, QuestionCategory } from "@/generated/prisma/client";
import { Prisma as PrismaNs } from "@/generated/prisma/client";
import { analyzeAnswer } from "@/lib/speech/delivery";
import { COMPANY_QUESTION_PREFIX, companyQuestionCode, getCompanyGuide, type CompanyGuide, type L } from "@/lib/companies/guides";
import { conductTurn, createPlan, readPlan, type ConductResult, type InterviewPlan, type PlanJob, type PracticeFocus } from "./planner";

const DbNull = PrismaNs.DbNull;

// Minimum category breadth a session should hit before it's allowed to end
// (PLANNING.md section 5, step 5). Not exhaustive — just the core HR ground.
const CORE_COVERAGE_CATEGORIES: QuestionCategory[] = ["MOTIVATION", "TEAMWORK", "CONFLICT", "STRENGTHS", "WEAKNESSES"];

// Categories a Germany-focused interview alternates in alongside the core ones.
const GERMANY_FOCUS_CATEGORIES: QuestionCategory[] = [
  "WHY_GERMANY",
  "RELOCATION",
  "GERMAN_WORKPLACE_CULTURE",
  "WORK_AUTHORIZATION",
];

// "Why do you want to work for *our company*?" only makes sense once an
// interview is tied to a real company or job posting. Otherwise, skip them.
const NEEDS_COMPANY_CATEGORIES: QuestionCategory[] = ["WHY_COMPANY"];

// Types selectable on the generic setup screen. JOB_FOCUSED is started from a
// job posting, COMPANY_FOCUSED from a company guide (/companies) — both need their target.
export const AVAILABLE_INTERVIEW_TYPES = ["GENERAL", "GERMANY_FOCUSED"] as const;

export const MAX_ANSWER_LENGTH = 5000;

const TARGET_TURNS = 8;
// Job- and company-focused interviews get room for more targeted questions.
const TARGET_TURNS_JOB = 10;
const HARD_CAP_TURNS = 14;
// Follow-up budget per topic chain — without this the claim-chasing logic can
// spiral into interrogating one topic indefinitely (see PLANNING.md section 5).
const MAX_CHAINED_FOLLOWUPS = 2;

/** Number of consecutive generated follow-ups ending at `turn`, walked via parentTurnId. */
function countChainDepth(turn: InterviewTurn, turnsById: Map<string, InterviewTurn>): number {
  let depth = 0;
  let current: InterviewTurn | undefined = turn;
  while (current?.questionSource === "GENERATED_FOLLOWUP") {
    depth++;
    current = current.parentTurnId ? turnsById.get(current.parentTurnId) : undefined;
  }
  return depth;
}

async function pickRandom(where: Prisma.InterviewQuestionBankWhereInput) {
  const candidates = await prisma.interviewQuestionBank.findMany({ where });
  return candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : null;
}

async function pickNextBankQuestion(interview: Interview, answeredTurns: InterviewTurn[]) {
  const usedCodes = answeredTurns.map((t) => t.bankQuestionCode).filter((c): c is string => Boolean(c));
  const covered = new Set(answeredTurns.map((t) => t.category).filter((c): c is QuestionCategory => Boolean(c)));
  const uncoveredCore = CORE_COVERAGE_CATEGORIES.filter((c) => !covered.has(c));

  const base: Prisma.InterviewQuestionBankWhereInput = {
    ...(usedCodes.length ? { code: { notIn: usedCodes } } : {}),
    // Generic "why our company?" bank questions only fit a job posting; company-focused
    // interviews ask their own, company-specific version from the guide instead.
    ...(interview.jobPostingId ? {} : { category: { notIn: NEEDS_COMPANY_CATEGORIES } }),
  };
  const withCategories = (cats: QuestionCategory[]) => ({ AND: [base, { category: { in: cats } }] });
  const { difficulty } = interview;

  const coreAttempts = uncoveredCore.length
    ? [
        { ...withCategories(uncoveredCore), difficulty },
        withCategories(uncoveredCore),
      ]
    : [];
  const focusAttempts =
    interview.type === "GERMANY_FOCUSED"
      ? [{ ...withCategories(GERMANY_FOCUS_CATEGORIES), difficulty }, withCategories(GERMANY_FOCUS_CATEGORIES)]
      : [];

  // Germany-focused: alternate between a Germany-topic question and a core one.
  const lastCategory = [...answeredTurns].reverse().find((t) => t.category)?.category;
  const preferFocus = focusAttempts.length > 0 && !(lastCategory && GERMANY_FOCUS_CATEGORIES.includes(lastCategory));

  const attempts: Prisma.InterviewQuestionBankWhereInput[] = [
    ...(preferFocus ? [...focusAttempts, ...coreAttempts] : [...coreAttempts, ...focusAttempts]),
    { ...base, difficulty },
    base,
  ];

  for (const where of attempts) {
    const q = await pickRandom(where);
    if (q) return q;
  }
  return null;
}

const FALLBACK_OPENER = {
  DE: "Erzählen Sie uns bitte etwas über sich.",
  EN: "Tell us something about yourself.",
} as const;

/** Personal opener for a job-focused interview — built from the posting, no AI call. */
function jobOpener(language: Interview["language"], job: { title: string; companyNameRaw: string | null }) {
  const title = job.title.replace(/\s*\((m|w|d|f|x|div)[/|,][^)]*\)/gi, "").trim();
  if (language === "EN") {
    return `Thank you for taking the time today. You've applied for the position "${title}"${job.companyNameRaw ? ` at ${job.companyNameRaw}` : ""}. Please tell us a little about yourself and why this position interests you.`;
  }
  return `Vielen Dank, dass Sie sich heute Zeit nehmen. Sie haben sich auf die Stelle „${title}“${job.companyNameRaw ? ` bei ${job.companyNameRaw}` : ""} beworben. Erzählen Sie uns bitte kurz etwas über sich und warum Sie sich für diese Stelle interessieren.`;
}

/** Picks the next company-guide question: core categories first, the closing question last. */
function pickCompanyQuestion(guide: CompanyGuide, allTurns: InterviewTurn[], nearEnd: boolean) {
  const used = new Set(allTurns.map((t) => t.bankQuestionCode));
  const covered = new Set(allTurns.map((t) => t.category));
  const open = guide.questions.filter(
    (q) => !used.has(companyQuestionCode(guide.slug, q.id)) && (nearEnd || q.category !== "QUESTIONS_FOR_INTERVIEWER"),
  );
  if (!open.length) return null;
  const preferred =
    open.find((q) => q.category === "WHY_COMPANY") ??
    open.find((q) => CORE_COVERAGE_CATEGORIES.includes(q.category) && !covered.has(q.category)) ??
    open.find((q) => q.category !== "QUESTIONS_FOR_INTERVIEWER") ??
    open[0];
  return preferred;
}

export interface StartJob extends PlanJob {
  id: string;
}

const cleanJobTitle = (title: string) => title.replace(/\s*\((m|w|d|f|x|div)[/|,][^)]*\)/gi, "").trim();

/**
 * Starts a planned interview: one AI call writes the agenda (topics + purpose + starting
 * question) for this candidate, role and target; the first topic becomes the first question.
 */
export async function startInterview(
  profileId: string,
  language: Interview["language"],
  difficulty: Difficulty,
  type: Interview["type"],
  opts: { job?: StartJob; company?: { id: string; guide: CompanyGuide }; targetRole?: string | null; focus?: PracticeFocus | null } = {},
) {
  const { job, company } = opts;
  const [profile, experiences, projects, skills] = await Promise.all([
    prisma.candidateProfile.findUniqueOrThrow({ where: { id: profileId } }),
    prisma.experience.findMany({ where: { profileId } }),
    prisma.projectEntry.findMany({ where: { profileId } }),
    prisma.skillEntry.findMany({ where: { profileId } }),
  ]);
  const role = (job ? cleanJobTitle(job.title) : opts.targetRole?.trim()) || null;

  // Fallbacks if the AI plan fails: company-guide questions first, then the question bank.
  const usedCodes: string[] = [];
  const fallbackQuestion = async (category: QuestionCategory): Promise<L | null> => {
    const guideQ = company?.guide.questions.find((q) => q.category === category);
    if (guideQ) return { de: guideQ.de, en: guideQ.en };
    const notUsed = usedCodes.length ? { code: { notIn: usedCodes } } : {};
    const bankQ = (await pickRandom({ category, difficulty, ...notUsed })) ?? (await pickRandom({ category, ...notUsed }));
    if (!bankQ) return null;
    if (bankQ.code) usedCodes.push(bankQ.code);
    return { de: bankQ.textDe, en: bankQ.textEn };
  };
  const fallbackOpener: L | null = job
    ? { de: jobOpener("DE", job), en: jobOpener("EN", job) }
    : company
      ? company.guide.opener
      : null;

  const plan = await createPlan({
    profile,
    experiences,
    projects,
    skills,
    type,
    language,
    difficulty,
    role,
    company: company?.guide,
    job,
    fallbackQuestion,
    fallbackOpener,
    focus: opts.focus ?? null,
  });
  if (plan.topics.length === 0) {
    plan.topics.push({
      id: "t1",
      title: { de: "Vorstellung", en: "Introduction" },
      purpose: { de: "Erster Eindruck: Kannst du deinen Werdegang kurz zusammenfassen?", en: "First impression: can you sum up your background?" },
      category: "INTRODUCTION",
      question: { de: FALLBACK_OPENER.DE, en: FALLBACK_OPENER.EN },
    });
  }
  const first = plan.topics[0];

  const interview = await prisma.interview.create({
    data: {
      profileId,
      language,
      difficulty,
      type,
      jobPostingId: job?.id ?? null,
      companyId: company?.id ?? null,
      targetRole: role,
      plan: plan as unknown as Prisma.InputJsonValue,
      status: "IN_PROGRESS",
      startedAt: new Date(),
      turns: {
        create: {
          sequence: 1,
          questionText: language === "EN" ? first.question.en : first.question.de,
          questionSource: "GENERATED_PLAN",
          category: first.category,
          topicId: first.id,
          rationale: first.purpose as unknown as Prisma.InputJsonValue,
        },
      },
    },
    include: { turns: true },
  });

  return { interview, turn: interview.turns[0] };
}

export type ProcessAnswerResult =
  | { status: "ALREADY_ANSWERED" }
  /** The interview was ended or cancelled while this answer was being processed. */
  | { status: "STOPPED" }
  | { status: "COMPLETE" }
  | { status: "IN_PROGRESS"; turn: InterviewTurn };

/** Raw speech data for a spoken answer (Deepgram transcript + word timings). */
export interface SpokenAnswer {
  rawTranscript: string;
  durationSec: number;
  words: { word: string; text: string; start: number; end: number; confidence: number }[];
}

export async function processAnswer(
  interview: Interview,
  turn: InterviewTurn,
  answerText: string,
  speech?: SpokenAnswer,
): Promise<ProcessAnswerResult> {
  // Atomically claim the turn so a double-submit can't process it twice.
  const claimed = await prisma.interviewTurn.updateMany({
    where: { id: turn.id, answeredAt: null },
    data: {
      transcript: answerText,
      answeredAt: new Date(),
      ...(speech ? { transcriptWordTimestamps: speech as unknown as Prisma.InputJsonValue } : {}),
    },
  });
  if (claimed.count === 0) return { status: "ALREADY_ANSWERED" };

  try {
    const result = await decideAndAdvance(interview, turn, answerText);
    if (speech) await saveSpeechMetric(turn.id, speech, interview.language);
    return result;
  } catch (err) {
    // Release the claim so the candidate can resubmit instead of being left
    // with an answered turn and no next question (a dead interview).
    await prisma.interviewTurn
      .update({ where: { id: turn.id }, data: { transcript: null, answeredAt: null, transcriptWordTimestamps: DbNull } })
      .catch((releaseErr) => console.error("Failed to release turn claim", releaseErr));
    throw err;
  }
}

/** Per-answer delivery numbers (pace, pauses, fillers). Best effort: never blocks the interview. */
async function saveSpeechMetric(turnId: string, speech: SpokenAnswer, language: "DE" | "EN") {
  const d = analyzeAnswer(speech, language);
  if (!d) return;
  const data = {
    durationSec: speech.durationSec,
    speakingDurationSec: d.speakingSec,
    wordsPerMinute: d.wordsPerMinute,
    pauseCount: d.pauseCount,
    longPauseCount: d.longPauseCount,
    fillerWordCount: d.fillerCount,
    fillerWords: d.fillers,
  };
  await prisma.speechMetric
    .upsert({ where: { turnId }, create: { turnId, ...data }, update: data })
    .catch((err) => console.error("Failed to save speech metric", err));
}

async function decideAndAdvance(interview: Interview, turn: InterviewTurn, answerText: string): Promise<ProcessAnswerResult> {
  const plan = readPlan(interview.plan);
  if (plan) return decidePlanned(interview, turn, plan);
  return decideLegacy(interview, turn, answerText);
}

/** True unless the candidate ended/cancelled (or deleted) the interview during the AI call. */
async function stillInProgress(interviewId: string) {
  const row = await prisma.interview.findUnique({ where: { id: interviewId }, select: { status: true } });
  return row?.status === "IN_PROGRESS";
}

/** Claim upserts for the latest answer (shared by planned and legacy interviews). */
function claimWritesFor(claims: { topic: string; claimText: string }[], existingClaims: { id: string; topic: string }[], interviewId: string, turnId: string) {
  const writes: Prisma.PrismaPromise<unknown>[] = [];
  const topicsSeen = new Map(existingClaims.map((c) => [c.topic, c.id]));
  for (const c of claims) {
    const existingId = topicsSeen.get(c.topic);
    if (existingId) {
      writes.push(prisma.interviewClaim.update({ where: { id: existingId }, data: { revisitedTurnIds: { push: turnId } } }));
    } else if (!topicsSeen.has(c.topic)) {
      topicsSeen.set(c.topic, "");
      writes.push(
        prisma.interviewClaim.create({ data: { interviewId, turnId, topic: c.topic, claimText: c.claimText, firstMentionedTurnId: turnId } }),
      );
    }
  }
  return writes;
}

/**
 * Planned interview: the interviewer sees the whole conversation and the plan's progress,
 * then asks a follow-up or the next open topic. Code enforces the limits (follow-up depth,
 * question cap, closing question last) so a bad AI answer can't derail the interview.
 */
async function decidePlanned(interview: Interview, turn: InterviewTurn, plan: InterviewPlan): Promise<ProcessAnswerResult> {
  const [profile, experiences, projects, skills, allTurns, existingClaims, job, companyRow] = await Promise.all([
    prisma.candidateProfile.findUniqueOrThrow({ where: { id: interview.profileId } }),
    prisma.experience.findMany({ where: { profileId: interview.profileId } }),
    prisma.projectEntry.findMany({ where: { profileId: interview.profileId } }),
    prisma.skillEntry.findMany({ where: { profileId: interview.profileId } }),
    prisma.interviewTurn.findMany({ where: { interviewId: interview.id }, orderBy: { sequence: "asc" } }),
    prisma.interviewClaim.findMany({ where: { interviewId: interview.id } }),
    interview.jobPostingId
      ? prisma.jobPosting.findUnique({
          where: { id: interview.jobPostingId },
          select: { title: true, companyNameRaw: true, location: true, rawDescription: true, requiredSkills: true, germanRequirement: true },
        })
      : Promise.resolve(null),
    interview.companyId ? prisma.company.findUnique({ where: { id: interview.companyId }, select: { slug: true } }) : Promise.resolve(null),
  ]);
  const company = companyRow ? getCompanyGuide(companyRow.slug) : null;

  const asked = new Set(allTurns.map((t) => t.topicId).filter(Boolean));
  const open = plan.topics.filter((t) => !asked.has(t.id));
  const currentTopic = plan.topics.find((t) => t.id === turn.topicId);
  const turnsById = new Map(allTurns.map((t) => [t.id, t]));
  const slotsLeft = HARD_CAP_TURNS - allTurns.length;
  // A follow-up only if it still leaves room for every open topic (the closing question included).
  const allowFollowUp =
    countChainDepth(turn, turnsById) < MAX_CHAINED_FOLLOWUPS &&
    slotsLeft > open.length &&
    currentTopic?.category !== "QUESTIONS_FOR_INTERVIEWER";

  let result: ConductResult | null = null;
  if (slotsLeft > 0 && (open.length > 0 || allowFollowUp)) {
    result = await conductTurn({
      profile,
      experiences,
      projects,
      skills,
      interview,
      plan,
      turns: allTurns,
      claims: existingClaims,
      openTopicIds: open.map((t) => t.id),
      allowFollowUp,
      company,
      job,
    });
  }
  if (!(await stillInProgress(interview.id))) return { status: "STOPPED" };
  const claimWrites = claimWritesFor(result?.claims ?? [], existingClaims, interview.id, turn.id);
  const lang = interview.language === "EN" ? "en" : "de";

  let nextTurnData: Prisma.InterviewTurnUncheckedCreateInput | null = null;
  // The model sometimes puts the learner note ("Hakt nach: Deine Antwort …") where the question belongs;
  // such text is never asked — the interview moves on to the next topic instead.
  const isNote = (s: string) => /^\s*(hakt nach|follow-up)\s*:/i.test(s);
  if (
    slotsLeft > 0 &&
    allowFollowUp &&
    result?.action === "follow_up" &&
    result.followUpDe &&
    result.followUpEn &&
    !isNote(result.followUpDe) &&
    !isNote(result.followUpEn)
  ) {
    nextTurnData = {
      interviewId: interview.id,
      sequence: allTurns.length + 1,
      questionText: lang === "en" ? result.followUpEn : result.followUpDe,
      questionSource: "GENERATED_FOLLOWUP",
      parentTurnId: turn.id,
      topicId: turn.topicId,
      category: turn.category,
      rationale: {
        de: result.followUpWhyDe ?? "Hakt nach: Die Antwort war noch nicht konkret genug.",
        en: result.followUpWhyEn ?? "Follow-up: the answer wasn't concrete enough yet.",
      },
    };
  } else if (slotsLeft > 0 && open.length > 0) {
    // The closing question only once it is the last open topic.
    const closingLast = (t: { category: QuestionCategory }) => t.category !== "QUESTIONS_FOR_INTERVIEWER" || open.length === 1;
    const chosen = open.find((t) => t.id === result?.nextTopicId && closingLast(t)) ?? open.find(closingLast) ?? open[0];
    const fresh = result?.nextTopicId === chosen.id ? (lang === "en" ? result.nextQuestionEn : result.nextQuestionDe) : null;
    nextTurnData = {
      interviewId: interview.id,
      sequence: allTurns.length + 1,
      questionText: fresh || chosen.question[lang],
      questionSource: "GENERATED_PLAN",
      topicId: chosen.id,
      category: chosen.category,
      rationale: chosen.purpose as unknown as Prisma.InputJsonValue,
    };
  }

  if (!nextTurnData) {
    await prisma.$transaction([
      ...claimWrites,
      prisma.interview.update({ where: { id: interview.id }, data: { status: "COMPLETE", completedAt: new Date() } }),
    ]);
    return { status: "COMPLETE" };
  }
  const results = await prisma.$transaction([...claimWrites, prisma.interviewTurn.create({ data: nextTurnData })]);
  return { status: "IN_PROGRESS", turn: results[results.length - 1] as InterviewTurn };
}

/** Interviews started before planning existed (no plan): the original bank/job/company rotation. */
async function decideLegacy(interview: Interview, turn: InterviewTurn, answerText: string): Promise<ProcessAnswerResult> {
  const [profile, experiences, projects, skills, allTurns, existingClaims, job, companyRow] = await Promise.all([
    prisma.candidateProfile.findUniqueOrThrow({ where: { id: interview.profileId } }),
    prisma.experience.findMany({ where: { profileId: interview.profileId } }),
    prisma.projectEntry.findMany({ where: { profileId: interview.profileId } }),
    prisma.skillEntry.findMany({ where: { profileId: interview.profileId } }),
    prisma.interviewTurn.findMany({ where: { interviewId: interview.id }, orderBy: { sequence: "asc" } }),
    prisma.interviewClaim.findMany({ where: { interviewId: interview.id } }),
    interview.jobPostingId
      ? prisma.jobPosting.findUnique({
          where: { id: interview.jobPostingId },
          select: { title: true, companyNameRaw: true, location: true, rawDescription: true, requiredSkills: true, germanRequirement: true },
        })
      : Promise.resolve(null),
    interview.companyId ? prisma.company.findUnique({ where: { id: interview.companyId }, select: { slug: true } }) : Promise.resolve(null),
  ]);

  // Company-focused interview: the guide (official facts) steers follow-ups and supplies questions.
  const guide = interview.type === "COMPANY_FOCUSED" && companyRow ? getCompanyGuide(companyRow.slug) : null;
  const companyContext: CompanyContext | null = guide
    ? {
        name: guide.name,
        about: guide.about.map((f) => f.text.en),
        lookFor: guide.lookFor.filter((f) => f.src !== undefined).map((f) => f.text.en),
      }
    : null;

  // Job-focused interview: give the interviewer the posting and the job questions it already asked.
  const jobContext: JobContext | null = job
    ? {
        ...job,
        askedJobQuestions: allTurns.filter((t) => t.questionSource === "GENERATED_JOB" && t.sequence > 1).map((t) => t.questionText),
      }
    : null;

  const turnsById = new Map(allTurns.map((t) => [t.id, t]));
  const chainDepth = countChainDepth(turn, turnsById);

  const result = await callOrchestrator({
    profile,
    experiences,
    projects,
    skills,
    interview,
    recentTurns: allTurns.slice(-6),
    claims: existingClaims,
    latestQuestion: turn.questionText,
    latestAnswer: answerText,
    job: jobContext,
    company: companyContext,
  });

  if (!(await stillInProgress(interview.id))) return { status: "STOPPED" };

  // --- Decide (no writes yet) ---
  const claimWrites: Prisma.PrismaPromise<unknown>[] = [];
  const topicsSeen = new Map(existingClaims.map((c) => [c.topic, c.id]));
  for (const c of result.claims) {
    const existingId = topicsSeen.get(c.topic);
    if (existingId) {
      claimWrites.push(
        prisma.interviewClaim.update({ where: { id: existingId }, data: { revisitedTurnIds: { push: turn.id } } }),
      );
    } else if (!topicsSeen.has(c.topic)) {
      topicsSeen.set(c.topic, "");
      claimWrites.push(
        prisma.interviewClaim.create({
          data: { interviewId: interview.id, turnId: turn.id, topic: c.topic, claimText: c.claimText, firstMentionedTurnId: turn.id },
        }),
      );
    }
  }

  const covered = new Set(allTurns.map((t) => t.category).filter((c): c is QuestionCategory => Boolean(c)));
  const coreCovered = CORE_COVERAGE_CATEGORIES.every((c) => covered.has(c));
  const wantsFollowUp =
    result.action === "follow_up" &&
    Boolean(result.followUpQuestionDe) &&
    Boolean(result.followUpQuestionEn) &&
    chainDepth < MAX_CHAINED_FOLLOWUPS;

  let nextTurnData: Prisma.InterviewTurnUncheckedCreateInput | null = null;
  const target = jobContext || guide ? TARGET_TURNS_JOB : TARGET_TURNS;
  const reachedEnd = (!wantsFollowUp && allTurns.length >= target && coreCovered) || allTurns.length >= HARD_CAP_TURNS;

  if (!reachedEnd) {
    if (wantsFollowUp) {
      nextTurnData = {
        interviewId: interview.id,
        sequence: allTurns.length + 1,
        questionText: interview.language === "EN" ? result.followUpQuestionEn! : result.followUpQuestionDe!,
        questionSource: "GENERATED_FOLLOWUP",
        parentTurnId: turn.id,
      };
    } else {
      // Job-focused: roughly two AI-written questions about the posting per bank question —
      // a bank question only after two job questions in a row (the bank keeps core HR ground
      // covered; job questions with a core category count toward coverage too).
      const newQuestions = allTurns.filter((t) => t.questionSource !== "GENERATED_FOLLOWUP");
      const lastTwoWereJob = newQuestions.slice(-2).length === 2 && newQuestions.slice(-2).every((t) => t.questionSource === "GENERATED_JOB");
      const jobTurn = !lastTwoWereJob && result.jobQuestionDe && result.jobQuestionEn;
      if (jobContext && jobTurn) {
        nextTurnData = {
          interviewId: interview.id,
          sequence: allTurns.length + 1,
          questionText: interview.language === "EN" ? result.jobQuestionEn! : result.jobQuestionDe!,
          questionSource: "GENERATED_JOB",
          category: result.jobQuestionCategory,
        };
      }
      // Company-focused: alternate a company-guide question with a general bank question.
      const lastNew = newQuestions[newQuestions.length - 1];
      const lastWasCompany = Boolean(lastNew?.bankQuestionCode?.startsWith(COMPANY_QUESTION_PREFIX));
      if (guide && !nextTurnData) {
        // Near the end, the closing "Do you have questions for us?" becomes available.
        const nearEnd = allTurns.length >= target - 1;
        const cq = lastWasCompany ? null : pickCompanyQuestion(guide, allTurns, nearEnd);
        if (cq) {
          nextTurnData = {
            interviewId: interview.id,
            sequence: allTurns.length + 1,
            questionText: interview.language === "EN" ? cq.en : cq.de,
            questionSource: "BANK",
            category: cq.category,
            bankQuestionCode: companyQuestionCode(guide.slug, cq.id),
          };
        }
      }
      const bankQ = nextTurnData ? null : await pickNextBankQuestion(interview, allTurns);
      if (bankQ) {
        nextTurnData = {
          interviewId: interview.id,
          sequence: allTurns.length + 1,
          questionText: interview.language === "EN" ? bankQ.textEn : bankQ.textDe,
          questionSource: "BANK",
          category: bankQ.category,
          bankQuestionCode: bankQ.code,
        };
      }
    }
  }

  // --- Commit all writes together ---
  if (!nextTurnData) {
    await prisma.$transaction([
      ...claimWrites,
      prisma.interview.update({ where: { id: interview.id }, data: { status: "COMPLETE", completedAt: new Date() } }),
    ]);
    return { status: "COMPLETE" };
  }

  const results = await prisma.$transaction([...claimWrites, prisma.interviewTurn.create({ data: nextTurnData })]);
  return { status: "IN_PROGRESS", turn: results[results.length - 1] as InterviewTurn };
}
