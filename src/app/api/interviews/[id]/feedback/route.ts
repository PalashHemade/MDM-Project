import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUserId } from "@/lib/auth/session";
import { getUiLanguage } from "@/lib/i18n/getUiLanguage";
import { generateFeedback, weakestReason } from "@/lib/interview/feedback";
import { getCompanyGuide } from "@/lib/companies/guides";

/**
 * Generates (once) and returns the end-of-interview feedback report.
 * Idempotent: if a report already exists it's returned without another AI call.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const interview = await prisma.interview.findFirst({
    where: { id, profile: { userId } },
    include: {
      profile: true,
      feedback: true,
      turns: { orderBy: { sequence: "asc" } },
      jobPosting: { select: { title: true, companyNameRaw: true, requiredSkills: true } },
      company: { select: { slug: true } },
    },
  });
  if (!interview) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (interview.feedback?.report) {
    return NextResponse.json({ status: "OK", report: interview.feedback.report });
  }
  if (interview.status !== "COMPLETE") {
    return NextResponse.json({ error: "Interview is not complete yet" }, { status: 409 });
  }

  const guide = interview.company ? getCompanyGuide(interview.company.slug) : null;
  const company = guide ? { name: guide.name, lookFor: guide.lookFor.filter((f) => f.src !== undefined).map((f) => f.text.en) } : null;
  const result = await generateFeedback(interview, interview.profile, interview.turns, await getUiLanguage(), interview.jobPosting, company);

  if (result.status === "TOO_SHORT") return NextResponse.json({ status: "TOO_SHORT" });
  if (result.status === "UNAVAILABLE") {
    return NextResponse.json({ error: "Feedback is temporarily unavailable" }, { status: 503 });
  }

  const { report } = result;
  try {
    await prisma.interviewFeedback.create({
      data: {
        interviewId: interview.id,
        overallReadiness: report.jobReadyScore,
        levelScore: report.levelScore,
        mainStrength: report.strengths[0] ?? "",
        mainWeakness: weakestReason(report),
        recommendations: report.recommendations,
        report: report as unknown as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    // Two simultaneous requests: the other one already saved a report — return that one.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const saved = await prisma.interviewFeedback.findUnique({ where: { interviewId: interview.id } });
      if (saved?.report) return NextResponse.json({ status: "OK", report: saved.report });
    }
    throw err;
  }

  return NextResponse.json({ status: "OK", report });
}
