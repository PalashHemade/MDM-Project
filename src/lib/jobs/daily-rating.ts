import { prisma } from "@/lib/prisma";
import { getRankedJobs } from "./listing";
import { rateTopJobsForProfile } from "./rating";

/*
 * Daily AI rating step (runs after the job sync in the same cron call):
 * for every candidate with a job field, rate their current top 10 that have
 * no fresh rating — one Gemini call per candidate. Stops when the time
 * budget runs out; candidates not reached are rated lazily the next time
 * they open the Jobs page (see app/(protected)/jobs/page.tsx).
 * Ratings made here are written in German (the app's default UI language).
 */

export interface RatingRunResult {
  profilesChecked: number;
  profilesRated: number;
  jobsRated: number;
  stoppedForTime: boolean;
}

export async function rateActiveProfiles(opts: { timeBudgetMs: number }): Promise<RatingRunResult> {
  const started = Date.now();
  const result: RatingRunResult = { profilesChecked: 0, profilesRated: 0, jobsRated: 0, stoppedForTime: false };

  const profiles = await prisma.candidateProfile.findMany({
    where: { NOT: { jobFields: { isEmpty: true } } },
    orderBy: { updatedAt: "desc" },
    include: { experiences: true, skills: true },
  });

  for (const profile of profiles) {
    // One rating call takes ~4–15s; don't start one we can't finish.
    if (Date.now() - started > opts.timeBudgetMs - 15_000) {
      result.stoppedForTime = true;
      break;
    }
    result.profilesChecked++;
    const { unratedTopIds } = await getRankedJobs(profile, {}, 0);
    if (!unratedTopIds.length) continue;
    const n = await rateTopJobsForProfile(profile, "de", unratedTopIds);
    if (n) {
      result.profilesRated++;
      result.jobsRated += n;
    }
  }
  return result;
}
