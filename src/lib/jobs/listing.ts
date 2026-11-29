import { prisma } from "@/lib/prisma";
import type { CandidateProfile, Experience, SkillEntry } from "@/generated/prisma/client";
import { isJobFieldKey, type JobFieldKey } from "./fields";
import { buildMatchContext, instantMatch, type InstantMatch } from "./match";
import { CEFR_ORDER } from "./parse";
import { getFreshRatings, TOP_N } from "./rating";

/*
 * Ranked job list for one candidate: listings in their field(s), scored with
 * the instant match, filtered, sorted best match first (newest first on ties).
 * Read-only.
 */

const CANDIDATE_POOL = 500;

export interface JobFilters {
  field?: string;
  city?: string;
  remote?: boolean;
  visa?: boolean;
  germanFit?: boolean;
}

export interface RankedJob {
  id: string;
  title: string;
  company: string | null;
  location: string | null;
  remote: boolean;
  visaSponsorship: boolean;
  postedAt: string | null;
  source: string | null;
  field: string | null;
  germanRequirement: string;
  salaryMin: number | null;
  salaryMax: number | null;
  match: InstantMatch;
  /** Score shown and sorted by: the AI rating when available, else the instant score. */
  score: number;
  aiRated: boolean;
  aiSummary: string | null;
}

type ProfileWithBackground = CandidateProfile & { experiences: Experience[]; skills: SkillEntry[] };

export async function getRankedJobs(profile: ProfileWithBackground, filters: JobFilters, limit: number) {
  const myFields = profile.jobFields.filter(isJobFieldKey);
  const fields: JobFieldKey[] = filters.field && isJobFieldKey(filters.field) && myFields.includes(filters.field) ? [filters.field] : myFields;
  if (!fields.length) return { items: [] as RankedJob[], total: 0, lastSync: null as string | null, unratedTopIds: [] as string[] };

  const city = filters.city?.trim().toLowerCase();
  const [rows, lastSeen] = await Promise.all([
    prisma.jobPosting.findMany({
      where: {
        source: { not: null },
        field: { in: fields },
        ...(filters.remote ? { remote: true } : {}),
        ...(filters.visa ? { visaSponsorship: true } : {}),
        ...(city ? { location: { contains: city, mode: "insensitive" as const } } : {}),
      },
      orderBy: { postedAt: "desc" },
      take: CANDIDATE_POOL,
    }),
    prisma.jobPosting.aggregate({ where: { source: { not: null } }, _max: { lastSeenAt: true } }),
  ]);

  const ctx = buildMatchContext(profile, profile.experiences, profile.skills);
  const myLevel = CEFR_ORDER.indexOf(profile.germanLevel);

  const scored = rows
    .map((job) => ({ job, match: instantMatch(ctx, job) }))
    .filter(({ match }) => !filters.germanFit || CEFR_ORDER.indexOf(match.germanNeeded) <= myLevel);

  // Merge stored AI ratings (fresh ones only — stale ratings from an older profile are ignored).
  const ratings = await getFreshRatings(profile, scored.map((x) => x.job.id));
  const byInstant = [...scored].sort((a, b) => b.match.score - a.match.score);
  const unratedTopIds = byInstant.slice(0, TOP_N).map((x) => x.job.id).filter((id) => !ratings.has(id));

  const ranked = scored
    .map((x) => {
      const rating = ratings.get(x.job.id);
      return { ...x, score: rating?.overall ?? x.match.score, rating };
    })
    .sort((a, b) => b.score - a.score || (b.job.postedAt?.getTime() ?? 0) - (a.job.postedAt?.getTime() ?? 0));

  return {
    total: ranked.length,
    lastSync: lastSeen._max.lastSeenAt?.toISOString() ?? null,
    unratedTopIds,
    items: ranked.slice(0, limit).map(
      ({ job, match, score, rating }): RankedJob => ({
        id: job.id,
        title: job.title,
        company: job.companyNameRaw,
        location: job.location,
        remote: job.remote,
        visaSponsorship: job.visaSponsorship,
        postedAt: job.postedAt?.toISOString() ?? null,
        source: job.source,
        field: job.field,
        germanRequirement: job.germanRequirement,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        match,
        score,
        aiRated: Boolean(rating),
        aiSummary: rating?.summary ?? null,
      }),
    ),
  };
}

export const SOURCE_INFO: Record<string, { name: string; home: string }> = {
  arbeitnow: { name: "Arbeitnow", home: "https://www.arbeitnow.com" },
  bundesagentur: { name: "Bundesagentur für Arbeit", home: "https://www.arbeitsagentur.de/jobsuche/" },
};

/** Only plain https links from the sources are ever rendered. */
export function safeUrl(url: string | null | undefined): string | null {
  return url && /^https:\/\/[^\s"<>]+$/i.test(url) ? url : null;
}
