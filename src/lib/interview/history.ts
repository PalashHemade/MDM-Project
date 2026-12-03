import { prisma } from "@/lib/prisma";
import type { Interview } from "@/generated/prisma/client";
import { FEEDBACK_CATEGORIES, MIN_ANSWERS_FOR_FEEDBACK, type FeedbackCategory, type FeedbackReport } from "./feedback";

/*
 * Read-only queries behind the dashboard progress cards and the History page.
 * Everything here is derived from data the interview + feedback flow already
 * stores — no writes, no AI calls. Dates are returned as ISO strings so the
 * results can be passed straight to client components.
 */

const TREND_LENGTH = 10;
const AVERAGE_OVER = 5;

type Lang = Interview["language"];

export interface TrendPoint {
  interviewId: string;
  date: string;
  jobReadyScore: number;
  levelScore: number;
  difficulty: Interview["difficulty"];
}

export interface LanguageProgress {
  /** Oldest → newest, at most TREND_LENGTH rated interviews. */
  points: TrendPoint[];
  /** Average per category over the last AVERAGE_OVER rated interviews. */
  categoryAverages: Record<FeedbackCategory, number> | null;
  weakest: { category: FeedbackCategory; average: number; latestReason: string } | null;
  ratedCount: number;
}

export interface DashboardStats {
  latest: {
    interviewId: string;
    date: string | null;
    language: Lang;
    difficulty: Interview["difficulty"];
    rated: boolean;
    levelScore: number | null;
    jobReadyScore: number | null;
  } | null;
  unfinished: { interviewId: string; language: Lang; difficulty: Interview["difficulty"]; answered: number } | null;
  progress: Record<Lang, LanguageProgress>;
  /** Language the chart opens on: the one of the most recently rated interview. */
  defaultLanguage: Lang;
  completedCount: number;
}

function asReport(value: unknown): FeedbackReport | null {
  const r = value as FeedbackReport | null;
  return r && r.version === 1 && r.categories ? r : null;
}

async function languageProgress(profileId: string, language: Lang): Promise<LanguageProgress> {
  const rated = await prisma.interview.findMany({
    // Rated interviews only; rows whose report JSON is missing are dropped by asReport() below.
    where: { profileId, language, status: "COMPLETE", feedback: { isNot: null } },
    orderBy: { completedAt: "desc" },
    take: TREND_LENGTH,
    select: {
      id: true,
      difficulty: true,
      completedAt: true,
      feedback: { select: { overallReadiness: true, levelScore: true, report: true } },
    },
  });

  const withReports = rated
    .map((iv) => ({ iv, report: asReport(iv.feedback?.report) }))
    .filter((x): x is { iv: (typeof rated)[number]; report: FeedbackReport } => x.report !== null);

  const points: TrendPoint[] = withReports
    .map(({ iv, report }) => ({
      interviewId: iv.id,
      date: (iv.completedAt ?? new Date(0)).toISOString(),
      jobReadyScore: report.jobReadyScore,
      levelScore: report.levelScore,
      difficulty: iv.difficulty,
    }))
    .reverse();

  const recent = withReports.slice(0, AVERAGE_OVER).map((x) => x.report);
  if (recent.length === 0) return { points, categoryAverages: null, weakest: null, ratedCount: 0 };

  const categoryAverages = Object.fromEntries(
    FEEDBACK_CATEGORIES.map((c) => [c, Math.round(recent.reduce((sum, r) => sum + r.categories[c].score, 0) / recent.length)]),
  ) as Record<FeedbackCategory, number>;

  const weakestCategory = FEEDBACK_CATEGORIES.reduce((a, b) => (categoryAverages[b] < categoryAverages[a] ? b : a));

  return {
    points,
    categoryAverages,
    weakest: {
      category: weakestCategory,
      average: categoryAverages[weakestCategory],
      latestReason: recent[0].categories[weakestCategory].reason,
    },
    ratedCount: withReports.length,
  };
}

export async function getDashboardStats(profileId: string): Promise<DashboardStats> {
  const [latestCompleted, unfinished, completedCount, de, en] = await Promise.all([
    prisma.interview.findFirst({
      where: { profileId, status: "COMPLETE" },
      orderBy: { completedAt: "desc" },
      select: {
        id: true,
        language: true,
        difficulty: true,
        completedAt: true,
        feedback: { select: { overallReadiness: true, levelScore: true } },
      },
    }),
    prisma.interview.findFirst({
      where: { profileId, status: "IN_PROGRESS" },
      orderBy: { startedAt: "desc" },
      select: {
        id: true,
        language: true,
        difficulty: true,
        _count: { select: { turns: { where: { answeredAt: { not: null } } } } },
      },
    }),
    prisma.interview.count({ where: { profileId, status: "COMPLETE" } }),
    languageProgress(profileId, "DE"),
    languageProgress(profileId, "EN"),
  ]);

  const lastDe = de.points.at(-1)?.date ?? "";
  const lastEn = en.points.at(-1)?.date ?? "";

  return {
    latest: latestCompleted
      ? {
          interviewId: latestCompleted.id,
          date: latestCompleted.completedAt?.toISOString() ?? null,
          language: latestCompleted.language,
          difficulty: latestCompleted.difficulty,
          rated: Boolean(latestCompleted.feedback),
          levelScore: latestCompleted.feedback?.levelScore ?? null,
          jobReadyScore: latestCompleted.feedback?.overallReadiness ?? null,
        }
      : null,
    unfinished: unfinished
      ? {
          interviewId: unfinished.id,
          language: unfinished.language,
          difficulty: unfinished.difficulty,
          answered: unfinished._count.turns,
        }
      : null,
    progress: { DE: de, EN: en },
    defaultLanguage: lastEn > lastDe ? "EN" : "DE",
    completedCount,
  };
}

// ---------------------------------------------------------------- history list

export const HISTORY_PAGE_SIZE = 20;
const HISTORY_MAX = 200;

export type HistoryStatus = "rated" | "unrated" | "tooShort" | "unfinished" | "cancelled";

export interface HistoryRow {
  interviewId: string;
  date: string | null;
  language: Lang;
  difficulty: Interview["difficulty"];
  type: Interview["type"];
  /** Title of the job (job-focused) or company name (company-focused) the interview practised for. */
  jobTitle: string | null;
  /** Practice interviews: the weak area they trained. */
  practiceFocus: FeedbackCategory | null;
  answered: number;
  status: HistoryStatus;
  levelScore: number | null;
  jobReadyScore: number | null;
}

/** Newest first. `limit` grows by HISTORY_PAGE_SIZE with each "load more". */
export async function getInterviewHistory(profileId: string, limit: number) {
  const take = Math.min(Math.max(limit, HISTORY_PAGE_SIZE), HISTORY_MAX);
  const rows = await prisma.interview.findMany({
    where: { profileId },
    orderBy: { startedAt: "desc" },
    take: take + 1,
    select: {
      id: true,
      language: true,
      difficulty: true,
      type: true,
      jobPosting: { select: { title: true } },
      company: { select: { name: true } },
      plan: true,
      status: true,
      startedAt: true,
      completedAt: true,
      feedback: { select: { overallReadiness: true, levelScore: true } },
      _count: { select: { turns: { where: { answeredAt: { not: null } } } } },
    },
  });

  const items: HistoryRow[] = rows.slice(0, take).map((iv) => {
    const answered = iv._count.turns;
    let status: HistoryStatus;
    if (iv.status === "CANCELLED") status = "cancelled";
    else if (iv.status !== "COMPLETE") status = "unfinished";
    else if (iv.feedback) status = "rated";
    else if (answered < MIN_ANSWERS_FOR_FEEDBACK) status = "tooShort";
    else status = "unrated";

    return {
      interviewId: iv.id,
      date: (iv.completedAt ?? iv.startedAt)?.toISOString() ?? null,
      language: iv.language,
      difficulty: iv.difficulty,
      type: iv.type,
      jobTitle: iv.jobPosting?.title ?? iv.company?.name ?? null,
      practiceFocus: ((iv.plan as { focus?: FeedbackCategory } | null)?.focus ?? null) as FeedbackCategory | null,
      answered,
      status,
      levelScore: iv.feedback?.levelScore ?? null,
      jobReadyScore: iv.feedback?.overallReadiness ?? null,
    };
  });

  return { items, hasMore: rows.length > take, shown: take };
}
