import { createHash } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateJson } from "@/lib/llm/gemini";
import type { CandidateProfile, Experience, JobPosting, Prisma, SkillEntry } from "@/generated/prisma/client";
import type { UiLanguage } from "@/lib/i18n/dictionaries";
import { buildMatchContext, instantMatch } from "./match";

/*
 * J2 — AI job rating.
 *
 * Up to BATCH_SIZE jobs are rated per candidate per run (in chunks of 5 per
 * Gemini call, with one retry for jobs the model skipped). The model
 * scores four categories with a short reason each; the overall score is a
 * fixed weighted average computed here (not the model's own number), so it's
 * consistent and explainable:
 *   skills 40% · German 25% · experience 20% · location/visa 15%
 * Ratings are stored per (candidate, job) in JobMatch together with a
 * fingerprint of the profile data they were based on — if the candidate later
 * changes skills, German level, cities … the rating counts as stale and is
 * redone.
 */

export const BATCH_SIZE = 10;
/** Jobs per model call — 10 at once made the model drop some jobs from its answer. */
const CHUNK_SIZE = 5;
export const TOP_N = 10;
/** On-demand ratings (opening a job outside the daily top 10) per user per day — protects the free Gemini quota. */
export const ON_DEMAND_DAILY_LIMIT = 30;
const DESCRIPTION_CHARS = 1800;

export const RATING_CATEGORIES = ["skills", "language", "experience", "location"] as const;
export type RatingCategory = (typeof RATING_CATEGORIES)[number];
const WEIGHTS: Record<RatingCategory, number> = { skills: 0.4, language: 0.25, experience: 0.2, location: 0.15 };

export interface JobRating {
  version: 1;
  lang: UiLanguage;
  profileHash: string;
  overall: number;
  categories: Record<RatingCategory, { score: number; reason: string }>;
  summary: string;
  matchedSkills: string[];
  missingSkills: string[];
}

type ProfileWithBackground = CandidateProfile & { experiences: Experience[]; skills: SkillEntry[] };

// ---------------------------------------------------------------- profile

/** Fingerprint of everything the rating depends on. */
export function profileHash(p: ProfileWithBackground): string {
  const basis = {
    skills: p.skills.map((s) => s.name.toLowerCase()).sort(),
    german: p.germanLevel,
    english: p.englishLevel,
    cities: [...p.preferredCities].map((c) => c.toLowerCase()).sort(),
    country: p.currentCountry ?? "",
    degree: p.degree ?? "",
    experience: p.experiences.map((e) => `${e.role}|${e.company}|${e.startDate.toISOString().slice(0, 7)}|${e.endDate?.toISOString().slice(0, 7) ?? "now"}`).sort(),
  };
  return createHash("sha256").update(JSON.stringify(basis)).digest("hex").slice(0, 16);
}

function profileSummary(p: ProfileWithBackground): string {
  const years = buildMatchContext(p, p.experiences, p.skills).yearsExperience;
  const exp = p.experiences
    .map((e) => `- ${e.role} at ${e.company} (${e.startDate.toISOString().slice(0, 7)} – ${e.endDate?.toISOString().slice(0, 7) ?? "present"}${e.isInternship ? ", internship" : ""})`)
    .join("\n");
  return `Degree: ${p.degree ?? "(not given)"}${p.university ? `, ${p.university}` : ""}
Professional experience (excluding internships): about ${years.toFixed(1)} years
${exp || "- (no experience listed)"}
Skills: ${p.skills.map((s) => s.name).join(", ") || "(none listed)"}
German level: ${p.germanLevel} · English level: ${p.englishLevel}
Currently living in: ${p.currentCountry ?? "(not given)"} — ${/^(germany|deutschland)$/i.test(p.currentCountry ?? "") ? "no visa needed" : "will likely need a work visa / relocation"}
Preferred cities in Germany: ${p.preferredCities.join(", ") || "(none — open to anywhere in Germany)"}
Career goals: ${p.careerGoals ?? "(not given)"}`;
}

// ---------------------------------------------------------------- model call

const reason = z.string().trim().min(1).max(300);
const cat = z.object({ score: z.coerce.number().min(0).max(100).transform(Math.round), reason });
const ratingSchema = z.object({
  ratings: z.array(
    z.object({
      key: z.string(),
      categories: z.object({ skills: cat, language: cat, experience: cat, location: cat }),
      summary: z.string().trim().min(1).max(400),
      matchedSkills: z.array(z.string().trim().min(1).max(60)).transform((a) => a.slice(0, 8)),
      missingSkills: z.array(z.string().trim().min(1).max(60)).transform((a) => a.slice(0, 6)),
    }),
  ),
});

function systemInstruction(uiLang: UiLanguage) {
  const lang = uiLang === "de" ? 'simple German (A2–B1 level), speaking directly to the candidate with "du"' : 'simple English, speaking directly to the candidate as "you"';
  return `You are an experienced recruiter in Germany. You rate how well ONE candidate fits each of several job postings.

For each job, score four categories from 0 to 100 (be honest and use the full range):
- "skills": overlap between the candidate's skills/experience and what the job actually requires. Credit closely related skills, but core requirements that are missing must lower the score clearly.
- "language": the candidate's German level versus what the posting requires (explicitly, or implicitly when the whole posting is in German). If the job needs B2/C1 German and the candidate has B1, score clearly below 60. If no German is needed, score high.
- "experience": the candidate's years and type of experience versus the seniority and experience the job asks for (senior/lead roles usually need 5+ years).
- "location": the job's city/remote option versus the candidate's preferred cities, plus visa/relocation: if the candidate lives abroad, a posting that offers visa sponsorship or relocation help scores higher.

Rules:
- Use ONLY the information given. Never invent requirements or candidate skills.
- "summary": one or two sentences: the main reason this job fits, and the biggest gap — constructive, never discouraging.
- "matchedSkills": skills of the candidate that this job uses. "missingSkills": important requirements of the job the candidate lacks (max 6).
- Write "reason" and "summary" in ${lang}. Keep skill names as they appear.
- Return one entry per job, using the job's key exactly as given (e.g. "J1").

Respond with ONLY a JSON object, no markdown:
{ "ratings": [ { "key": string, "categories": { "skills": { "score": number, "reason": string }, "language": { "score": number, "reason": string }, "experience": { "score": number, "reason": string }, "location": { "score": number, "reason": string } }, "summary": string, "matchedSkills": string[], "missingSkills": string[] } ] }`;
}

type RatableJob = Pick<JobPosting, "id" | "title" | "companyNameRaw" | "location" | "rawDescription" | "remote" | "visaSponsorship" | "germanRequirement">;

function jobBlock(key: string, job: RatableJob): string {
  return `### ${key}
Title: ${job.title}
Company: ${job.companyNameRaw ?? "(unknown)"} · Location: ${job.location ?? "(unknown)"}${job.remote ? " · fully remote possible" : ""}${job.visaSponsorship ? " · offers visa sponsorship/relocation" : ""}
Description (shortened):
${job.rawDescription.slice(0, DESCRIPTION_CHARS)}`;
}

/**
 * Rates up to BATCH_SIZE jobs. Long multi-job answers tend to silently drop
 * items, so jobs go to the model in chunks of CHUNK_SIZE, and any job a chunk
 * skipped gets one retry. Returns ratings keyed by job id (jobs that still
 * failed are absent).
 */
export async function rateJobs(profile: ProfileWithBackground, jobs: RatableJob[], uiLang: UiLanguage): Promise<Map<string, JobRating>> {
  const out = new Map<string, JobRating>();
  const batch = jobs.slice(0, BATCH_SIZE);
  for (let i = 0; i < batch.length; i += CHUNK_SIZE) {
    for (const [id, rating] of await rateChunk(profile, batch.slice(i, i + CHUNK_SIZE), uiLang)) out.set(id, rating);
  }
  const missing = batch.filter((j) => !out.has(j.id));
  for (let i = 0; i < missing.length; i += CHUNK_SIZE) {
    for (const [id, rating] of await rateChunk(profile, missing.slice(i, i + CHUNK_SIZE), uiLang)) out.set(id, rating);
  }
  return out;
}

/** One model call for up to CHUNK_SIZE jobs. */
async function rateChunk(profile: ProfileWithBackground, jobs: RatableJob[], uiLang: UiLanguage): Promise<Map<string, JobRating>> {
  const out = new Map<string, JobRating>();
  if (!jobs.length) return out;
  const keyed = jobs.map((job, i) => ({ key: `J${i + 1}`, job }));

  const result = await generateJson(
    systemInstruction(uiLang),
    `CANDIDATE\n${profileSummary(profile)}\n\nJOBS (${keyed.length})\n\n${keyed.map(({ key, job }) => jobBlock(key, job)).join("\n\n")}`,
    ratingSchema,
  );
  if (!result) return out;

  const hash = profileHash(profile);
  for (const r of result.ratings) {
    const entry = keyed.find((k) => k.key === r.key.trim().toUpperCase());
    if (!entry) continue;
    const overall = Math.round(RATING_CATEGORIES.reduce((sum, c) => sum + r.categories[c].score * WEIGHTS[c], 0));
    out.set(entry.job.id, {
      version: 1,
      lang: uiLang,
      profileHash: hash,
      overall,
      categories: r.categories,
      summary: r.summary,
      matchedSkills: r.matchedSkills,
      missingSkills: r.missingSkills,
    });
  }
  return out;
}

// ---------------------------------------------------------------- storage

export function asRating(value: unknown): JobRating | null {
  const r = value as JobRating | null;
  return r && r.version === 1 && typeof r.overall === "number" && r.categories ? r : null;
}

/** Fresh (non-stale) ratings for the given jobs, keyed by job id. */
export async function getFreshRatings(profile: ProfileWithBackground, jobIds: string[]): Promise<Map<string, JobRating>> {
  if (!jobIds.length) return new Map();
  const hash = profileHash(profile);
  const rows = await prisma.jobMatch.findMany({
    where: { profileId: profile.id, jobPostingId: { in: jobIds }, aiScore: { not: null } },
    select: { jobPostingId: true, aiReport: true },
  });
  const map = new Map<string, JobRating>();
  for (const row of rows) {
    const r = asRating(row.aiReport);
    if (r && r.profileHash === hash) map.set(row.jobPostingId, r);
  }
  return map;
}

async function saveRatings(profile: ProfileWithBackground, jobs: (RatableJob & Pick<JobPosting, "requiredSkills">)[], ratings: Map<string, JobRating>) {
  const ctx = buildMatchContext(profile, profile.experiences, profile.skills);
  const now = new Date();
  await prisma.$transaction(
    [...ratings].map(([jobId, rating]) => {
      const job = jobs.find((j) => j.id === jobId)!;
      const instant = instantMatch(ctx, job).score;
      const data = { instantScore: instant, aiScore: rating.overall, aiReport: rating as unknown as Prisma.InputJsonValue, ratedAt: now };
      return prisma.jobMatch.upsert({
        where: { profileId_jobPostingId: { profileId: profile.id, jobPostingId: jobId } },
        create: { profileId: profile.id, jobPostingId: jobId, ...data },
        update: data,
      });
    }),
  );
}

/** How many on-demand ratings this profile has used today (UTC). */
export async function onDemandUsedToday(profileId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setUTCHours(0, 0, 0, 0);
  return prisma.jobMatch.count({ where: { profileId, ratedAt: { gte: startOfDay } } });
}

// ---------------------------------------------------------------- entry points

/** Rates one job for one candidate (job detail page). Returns the rating, or null if unavailable / over the daily limit. */
export async function rateSingleJob(profile: ProfileWithBackground, jobId: string, uiLang: UiLanguage) {
  const fresh = await getFreshRatings(profile, [jobId]);
  if (fresh.has(jobId)) return { status: "OK" as const, rating: fresh.get(jobId)! };
  if ((await onDemandUsedToday(profile.id)) >= ON_DEMAND_DAILY_LIMIT + TOP_N) return { status: "LIMIT" as const };

  const job = await prisma.jobPosting.findUnique({ where: { id: jobId } });
  if (!job) return { status: "NOT_FOUND" as const };
  const ratings = await rateJobs(profile, [job], uiLang);
  if (!ratings.has(jobId)) return { status: "UNAVAILABLE" as const };
  await saveRatings(profile, [job], ratings);
  return { status: "OK" as const, rating: ratings.get(jobId)! };
}

/**
 * Rates the candidate's current top-N jobs (by instant score) that don't have
 * a fresh rating yet — one model call. Used by the daily cron and lazily when
 * a candidate opens the Jobs page.
 */
export async function rateTopJobsForProfile(profile: ProfileWithBackground, uiLang: UiLanguage, topIds: string[]): Promise<number> {
  const fresh = await getFreshRatings(profile, topIds);
  const todo = topIds.filter((id) => !fresh.has(id)).slice(0, BATCH_SIZE);
  if (!todo.length) return 0;
  const jobs = await prisma.jobPosting.findMany({ where: { id: { in: todo } } });
  const ratings = await rateJobs(profile, jobs, uiLang);
  if (ratings.size) await saveRatings(profile, jobs, ratings);
  return ratings.size;
}
