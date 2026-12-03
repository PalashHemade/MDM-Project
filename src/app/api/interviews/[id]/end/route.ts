import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { MIN_ANSWERS_FOR_FEEDBACK } from "@/lib/interview/feedback";

/*
 * Ends a running interview early.
 *   mode "finish": keep the answers and get a rating (needs MIN_ANSWERS_FOR_FEEDBACK answers)
 *   mode "cancel": stop without a rating; it stays in the history as "Abgebrochen"
 * The open (unanswered) question is removed either way, so the transcript ends cleanly.
 */
const bodySchema = z.object({ mode: z.enum(["finish", "cancel"]) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { mode } = parsed.data;

  const { id } = await params;
  const interview = await prisma.interview.findFirst({
    where: { id, profile: { userId } },
    select: { id: true, status: true, _count: { select: { turns: { where: { answeredAt: { not: null } } } } } },
  });
  if (!interview) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (interview.status !== "IN_PROGRESS") return NextResponse.json({ error: "Interview is not in progress" }, { status: 409 });

  const answered = interview._count.turns;
  if (mode === "finish" && answered < MIN_ANSWERS_FOR_FEEDBACK) {
    return NextResponse.json({ error: "Too few answers to rate", minAnswers: MIN_ANSWERS_FOR_FEEDBACK }, { status: 422 });
  }

  // Conditional update: if an answer just completed the interview, we don't overwrite it.
  const [ended] = await prisma.$transaction([
    prisma.interview.updateMany({
      where: { id: interview.id, status: "IN_PROGRESS" },
      data: { status: mode === "finish" ? "COMPLETE" : "CANCELLED", completedAt: new Date() },
    }),
    prisma.interviewTurn.deleteMany({ where: { interviewId: interview.id, answeredAt: null } }),
  ]);
  if (ended.count === 0) return NextResponse.json({ error: "Interview is not in progress" }, { status: 409 });

  return NextResponse.json({ status: mode === "finish" ? "COMPLETE" : "CANCELLED", answered });
}
