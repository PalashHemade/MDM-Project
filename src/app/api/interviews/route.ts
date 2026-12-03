import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { startInterview, AVAILABLE_INTERVIEW_TYPES, type StartJob } from "@/lib/interview/engine";
import { Difficulty, InterviewLanguage } from "@/generated/prisma/enums";
import { getCompanyGuide, type CompanyGuide } from "@/lib/companies/guides";
import { PRACTICE_FOCUSES } from "@/lib/interview/planner";

// GENERAL / GERMANY_FOCUSED come from the setup screen; JOB_FOCUSED is started
// from a job posting (needs its id), COMPANY_FOCUSED from a company guide (needs its slug).
// Starting writes the interview plan with one AI call (up to 3 attempts when Gemini is busy).
export const maxDuration = 120;

/** The role the candidate practises for (prefilled on the start screens, editable). */
const targetRole = z.string().trim().max(80).optional();

const setupSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.enum(AVAILABLE_INTERVIEW_TYPES),
    targetRole,
    /** Short practice interview for one weak feedback category (from /practice). */
    practiceFocus: z.enum(PRACTICE_FOCUSES).optional(),
    language: z.enum(InterviewLanguage).default("DE"),
    difficulty: z.enum(Difficulty).default("INTERMEDIATE"),
  }),
  z.object({
    type: z.literal("JOB_FOCUSED"),
    jobPostingId: z.string().min(1).max(64),
    language: z.enum(InterviewLanguage).default("DE"),
    difficulty: z.enum(Difficulty).default("INTERMEDIATE"),
  }),
  z.object({
    type: z.literal("COMPANY_FOCUSED"),
    companySlug: z.string().min(1).max(64),
    targetRole,
    language: z.enum(InterviewLanguage).default("DE"),
    difficulty: z.enum(Difficulty).default("INTERMEDIATE"),
  }),
]);

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const parsed = setupSchema.safeParse({ type: "GENERAL", ...body });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  let job: StartJob | undefined;
  if (data.type === "JOB_FOCUSED") {
    const found = await prisma.jobPosting.findFirst({
      where: { id: data.jobPostingId, source: { not: null } },
      select: {
        id: true,
        title: true,
        companyNameRaw: true,
        location: true,
        rawDescription: true,
        requiredSkills: true,
        responsibilities: true,
        germanRequirement: true,
      },
    });
    if (!found) return NextResponse.json({ error: "Job not found" }, { status: 404 });
    job = found;
  }

  let company: { id: string; guide: CompanyGuide } | undefined;
  if (data.type === "COMPANY_FOCUSED") {
    const guide = getCompanyGuide(data.companySlug);
    if (!guide) return NextResponse.json({ error: "Company not found" }, { status: 404 });
    // The guide lives in code; the Company row just anchors interviews to it.
    const row = await prisma.company.upsert({
      where: { slug: guide.slug },
      create: { slug: guide.slug, name: guide.name, overview: guide.about[0]?.text.en, industries: [guide.industry], lastVerifiedAt: new Date(guide.checkedAt) },
      update: { name: guide.name, lastVerifiedAt: new Date(guide.checkedAt) },
      select: { id: true },
    });
    company = { id: row.id, guide };
  }

  const { interview, turn } = await startInterview(profile.id, data.language, data.difficulty, data.type, {
    job,
    company,
    targetRole: "targetRole" in data ? data.targetRole : null,
    focus: "practiceFocus" in data ? data.practiceFocus : null,
  });
  return NextResponse.json({ interviewId: interview.id, turn }, { status: 201 });
}
