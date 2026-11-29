import type { CandidateProfile, Experience, JobPosting, SkillEntry } from "@/generated/prisma/client";
import { textHas } from "./fields";
import { CEFR_ORDER, detectGermanRequirement, detectSeniority, type Cefr } from "./parse";

/*
 * Instant match (no AI): how well a job fits a candidate, 0–100.
 *   Skills 45 · German 25 · Location 15 · Experience 15
 * Cheap enough to compute for every listing in the candidate's field on each
 * page view; the AI rating (J2) refines the top matches.
 */

export interface MatchContext {
  skills: string[];
  germanLevel: Cefr;
  preferredCities: string[];
  yearsExperience: number;
}

export interface InstantMatch {
  score: number;
  parts: { skills: number; language: number; location: number; experience: number };
  matchedSkills: string[];
  missingSkills: string[];
  germanNeeded: Cefr;
}

export function buildMatchContext(profile: CandidateProfile, experiences: Experience[], skills: SkillEntry[]): MatchContext {
  const now = Date.now();
  const months = experiences
    .filter((e) => !e.isInternship)
    .reduce((sum, e) => sum + Math.max(0, ((e.endDate?.getTime() ?? now) - e.startDate.getTime()) / (30.44 * 86_400_000)), 0);
  return {
    skills: [...new Set(skills.map((s) => s.name.trim()).filter(Boolean))],
    germanLevel: profile.germanLevel,
    preferredCities: profile.preferredCities.map((c) => c.toLowerCase().trim()).filter(Boolean),
    yearsExperience: months / 12,
  };
}

const levelIndex = (l: Cefr) => CEFR_ORDER.indexOf(l);

export function instantMatch(ctx: MatchContext, job: Pick<JobPosting, "title" | "rawDescription" | "requiredSkills" | "location" | "remote">): InstantMatch {
  const text = `${job.title}\n${job.rawDescription}`;

  // ---- Skills (45): share of the posting's recognised skills the candidate has.
  const matchedSkills = ctx.skills.filter((s) => textHas(text, s.toLowerCase()));
  const matchedLower = new Set(matchedSkills.map((s) => s.toLowerCase()));
  const missingSkills = job.requiredSkills.filter((s) => !matchedLower.has(s)).slice(0, 6);
  const needed = Math.max(3, Math.min(job.requiredSkills.length, 6));
  const skills = ctx.skills.length === 0 ? 15 : Math.round(Math.min(1, matchedSkills.length / needed) * 45);

  // ---- German (25): candidate level vs. what the posting needs.
  const germanNeeded = detectGermanRequirement(text).level;
  const gap = levelIndex(germanNeeded) - levelIndex(ctx.germanLevel);
  const language = gap <= 0 ? 25 : gap === 1 ? 15 : gap === 2 ? 7 : 0;

  // ---- Location (15): remote or a preferred city scores full; elsewhere in Germany still fits.
  const loc = (job.location ?? "").toLowerCase();
  const location = job.remote || ctx.preferredCities.some((c) => c && loc.includes(c)) ? 15 : ctx.preferredCities.length ? 8 : 11;

  // ---- Experience (15): seniority in the title vs. years of (non-internship) experience.
  const seniority = detectSeniority(job.title);
  const y = ctx.yearsExperience;
  const experience =
    seniority === "junior" ? (y <= 3 ? 15 : 10) : seniority === "senior" ? (y >= 5 ? 15 : y >= 3 ? 8 : 3) : y >= 1 ? 13 : 9;

  return {
    score: Math.min(100, skills + language + location + experience),
    parts: { skills, language, location, experience },
    matchedSkills,
    missingSkills,
    germanNeeded,
  };
}
