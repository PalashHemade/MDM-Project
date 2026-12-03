import { prisma } from "@/lib/prisma";
import type { Interview } from "@/generated/prisma/client";
import { FEEDBACK_CATEGORIES, CORRECTION_TYPES, type FeedbackCategory, type FeedbackReport } from "./feedback";

/*
 * Progress (Fortschritt) and weak-area practice data — read-only, derived from saved
 * feedback reports. No AI calls, so these pages always work.
 */

type Lang = Interview["language"];
type CorrectionType = (typeof CORRECTION_TYPES)[number];

/** Recent window vs the one before it, for category trends. */
const WINDOW = 3;
const MAX_RATED = 60;

export interface RatedInterview {
  interviewId: string;
  date: string;
  language: Lang;
  difficulty: Interview["difficulty"];
  type: Interview["type"];
  label: string | null;
  levelScore: number;
  jobReadyScore: number;
  categories: Record<FeedbackCategory, number>;
  deliveryScore: number | null;
}

export interface CategoryTrend {
  category: FeedbackCategory;
  /** Average over the last WINDOW rated interviews. */
  recent: number;
  /** Average over the WINDOW before that; null when there aren't enough interviews yet. */
  previous: number | null;
  delta: number | null;
  latestReason: string;
}

export interface ProgressData {
  language: Lang;
  /** Oldest → newest. */
  rated: RatedInterview[];
  categoryTrends: CategoryTrend[];
  /** Weakest first. */
  weakest: CategoryTrend[];
  mistakeTypes: { type: CorrectionType; count: number }[];
  stats: {
    ratedCount: number;
    recentAverage: number | null;
    firstScore: number | null;
    latestScore: number | null;
    best: number | null;
    spokenMinutes: number;
    drillsDone: number;
  };
}

function asReport(value: unknown): FeedbackReport | null {
  const r = value as FeedbackReport | null;
  return r && r.version === 1 && r.categories ? r : null;
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

/** Rated interviews for one interview language plus everything derived from them. */
export async function getProgress(profileId: string, language: Lang): Promise<ProgressData> {
  const [rows, speech, drillsDone] = await Promise.all([
    prisma.interview.findMany({
      where: { profileId, language, status: "COMPLETE", feedback: { isNot: null } },
      orderBy: { completedAt: "desc" },
      take: MAX_RATED,
      select: {
        id: true,
        language: true,
        difficulty: true,
        type: true,
        completedAt: true,
        plan: true,
        company: { select: { name: true } },
        jobPosting: { select: { title: true } },
        feedback: { select: { report: true } },
      },
    }),
    prisma.speechMetric.aggregate({
      where: { turn: { interview: { profileId, language } } },
      _sum: { durationSec: true },
    }),
    prisma.practiceSession.count({ where: { profileId, completedAt: { not: null } } }),
  ]);

  const withReports = rows
    .map((iv) => ({ iv, report: asReport(iv.feedback?.report) }))
    .filter((x): x is { iv: (typeof rows)[number]; report: FeedbackReport } => x.report !== null);

  const rated: RatedInterview[] = withReports
    .map(({ iv, report }) => ({
      interviewId: iv.id,
      date: (iv.completedAt ?? new Date(0)).toISOString(),
      language: iv.language,
      difficulty: iv.difficulty,
      type: iv.type,
      label: iv.company?.name ?? iv.jobPosting?.title ?? null,
      levelScore: report.levelScore,
      jobReadyScore: report.jobReadyScore,
      categories: Object.fromEntries(FEEDBACK_CATEGORIES.map((c) => [c, report.categories[c].score])) as Record<FeedbackCategory, number>,
      deliveryScore: report.delivery?.score ?? null,
    }))
    .reverse();

  // newest first for the windows
  const newestFirst = withReports.map((x) => x.report);
  const recentReports = newestFirst.slice(0, WINDOW);
  const previousReports = newestFirst.slice(WINDOW, WINDOW * 2);

  const categoryTrends: CategoryTrend[] = recentReports.length
    ? FEEDBACK_CATEGORIES.map((category) => {
        const recent = avg(recentReports.map((r) => r.categories[category].score))!;
        const previous = previousReports.length ? avg(previousReports.map((r) => r.categories[category].score)) : null;
        return {
          category,
          recent,
          previous,
          delta: previous === null ? null : recent - previous,
          latestReason: recentReports[0].categories[category].reason,
        };
      })
    : [];

  const mistakeCounts = new Map<CorrectionType, number>();
  for (const r of newestFirst.slice(0, 5)) for (const c of r.corrections) mistakeCounts.set(c.type, (mistakeCounts.get(c.type) ?? 0) + 1);

  const scores = rated.map((r) => r.jobReadyScore);
  return {
    language,
    rated,
    categoryTrends,
    weakest: [...categoryTrends].sort((a, b) => a.recent - b.recent).slice(0, 2),
    mistakeTypes: [...mistakeCounts].sort((a, b) => b[1] - a[1]).map(([type, count]) => ({ type, count })),
    stats: {
      ratedCount: rated.length,
      recentAverage: avg(recentReports.map((r) => r.jobReadyScore)),
      firstScore: scores[0] ?? null,
      latestScore: scores.at(-1) ?? null,
      best: scores.length ? Math.max(...scores) : null,
      spokenMinutes: Math.round((speech._sum.durationSec ?? 0) / 60),
      drillsDone,
    },
  };
}

/** The language with the most recent rated interview (pages open on it). */
export async function latestRatedLanguage(profileId: string): Promise<Lang> {
  const latest = await prisma.interview.findFirst({
    where: { profileId, status: "COMPLETE", feedback: { isNot: null } },
    orderBy: { completedAt: "desc" },
    select: { language: true },
  });
  return latest?.language ?? "DE";
}

// ---------------------------------------------------------------- correction drill

export interface DrillItem {
  /** What the candidate said (with the mistake). */
  original: string;
  corrected: string;
  explanation: string;
  type: CorrectionType;
  interviewId: string;
}

/**
 * The candidate's own mistakes from their recent rated interviews, most relevant first
 * (types they make most often first), deduplicated.
 */
export async function getDrillItems(profileId: string, language: Lang, limit = 10): Promise<DrillItem[]> {
  const rows = await prisma.interview.findMany({
    where: { profileId, language, status: "COMPLETE", feedback: { isNot: null } },
    orderBy: { completedAt: "desc" },
    take: 8,
    select: { id: true, feedback: { select: { report: true } } },
  });
  const items: DrillItem[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const report = asReport(row.feedback?.report);
    for (const c of report?.corrections ?? []) {
      const key = c.original.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      items.push({ original: c.original, corrected: c.corrected, explanation: c.explanation, type: c.type, interviewId: row.id });
    }
  }
  const freq = new Map<CorrectionType, number>();
  for (const i of items) freq.set(i.type, (freq.get(i.type) ?? 0) + 1);
  // Stable sort: most frequent mistake type first, newest first within a type.
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (freq.get(b.item.type) ?? 0) - (freq.get(a.item.type) ?? 0) || a.index - b.index)
    .slice(0, limit)
    .map((x) => x.item);
}
