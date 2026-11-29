import { prisma } from "@/lib/prisma";
import { callOrchestrator } from "./orchestrator";
import type { Difficulty, Interview, InterviewTurn, Prisma, QuestionCategory } from "@/generated/prisma/client";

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
// interview is tied to a real company (Phase 7). Until then, skip them.
const NEEDS_COMPANY_CATEGORIES: QuestionCategory[] = ["WHY_COMPANY"];

// COMPANY_FOCUSED / JOB_FOCUSED exist in the schema but need a company or job
// posting to focus on, which can't be selected yet (Phases 6–7). Until then
// they'd silently behave like GENERAL, so they're not offered or accepted.
export const AVAILABLE_INTERVIEW_TYPES = ["GENERAL", "GERMANY_FOCUSED"] as const;

export const MAX_ANSWER_LENGTH = 5000;

const TARGET_TURNS = 8;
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
    ...(interview.companyId ? {} : { category: { notIn: NEEDS_COMPANY_CATEGORIES } }),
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

export async function startInterview(
  profileId: string,
  language: Interview["language"],
  difficulty: Difficulty,
  type: Interview["type"],
) {
  const opener =
    (await pickRandom({ category: "INTRODUCTION", difficulty })) ?? (await pickRandom({ category: "INTRODUCTION" }));

  const interview = await prisma.interview.create({
    data: {
      profileId,
      language,
      difficulty,
      type,
      status: "IN_PROGRESS",
      startedAt: new Date(),
      turns: {
        create: {
          sequence: 1,
          questionText: opener ? (language === "EN" ? opener.textEn : opener.textDe) : FALLBACK_OPENER[language],
          questionSource: "BANK",
          category: opener?.category ?? "INTRODUCTION",
          bankQuestionCode: opener?.code ?? null,
        },
      },
    },
    include: { turns: true },
  });

  return { interview, turn: interview.turns[0] };
}

export type ProcessAnswerResult =
  | { status: "ALREADY_ANSWERED" }
  | { status: "COMPLETE" }
  | { status: "IN_PROGRESS"; turn: InterviewTurn };

export async function processAnswer(
  interview: Interview,
  turn: InterviewTurn,
  answerText: string,
): Promise<ProcessAnswerResult> {
  // Atomically claim the turn so a double-submit can't process it twice.
  const claimed = await prisma.interviewTurn.updateMany({
    where: { id: turn.id, answeredAt: null },
    data: { transcript: answerText, answeredAt: new Date() },
  });
  if (claimed.count === 0) return { status: "ALREADY_ANSWERED" };

  try {
    return await decideAndAdvance(interview, turn, answerText);
  } catch (err) {
    // Release the claim so the candidate can resubmit instead of being left
    // with an answered turn and no next question (a dead interview).
    await prisma.interviewTurn
      .update({ where: { id: turn.id }, data: { transcript: null, answeredAt: null } })
      .catch((releaseErr) => console.error("Failed to release turn claim", releaseErr));
    throw err;
  }
}

async function decideAndAdvance(interview: Interview, turn: InterviewTurn, answerText: string): Promise<ProcessAnswerResult> {
  const [profile, experiences, projects, skills, allTurns, existingClaims] = await Promise.all([
    prisma.candidateProfile.findUniqueOrThrow({ where: { id: interview.profileId } }),
    prisma.experience.findMany({ where: { profileId: interview.profileId } }),
    prisma.projectEntry.findMany({ where: { profileId: interview.profileId } }),
    prisma.skillEntry.findMany({ where: { profileId: interview.profileId } }),
    prisma.interviewTurn.findMany({ where: { interviewId: interview.id }, orderBy: { sequence: "asc" } }),
    prisma.interviewClaim.findMany({ where: { interviewId: interview.id } }),
  ]);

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
  });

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
  const reachedEnd =
    (!wantsFollowUp && allTurns.length >= TARGET_TURNS && coreCovered) || allTurns.length >= HARD_CAP_TURNS;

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
      const bankQ = await pickNextBankQuestion(interview, allTurns);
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
