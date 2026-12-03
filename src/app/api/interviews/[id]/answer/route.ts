import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { processAnswer, MAX_ANSWER_LENGTH } from "@/lib/interview/engine";
import { Prisma } from "@/generated/prisma/client";

const answerSchema = z.object({
  turnId: z.string().min(1).max(64),
  answerText: z.string().trim().min(1).max(MAX_ANSWER_LENGTH),
  // Present when the answer was spoken: Deepgram's raw transcript + word timings
  // (kept for Phase 5 delivery scoring; the conversation uses answerText).
  speech: z
    .object({
      rawTranscript: z.string().max(MAX_ANSWER_LENGTH * 2),
      durationSec: z.number().min(0).max(600),
      words: z
        .array(
          z.object({
            word: z.string().max(80),
            text: z.string().max(100),
            start: z.number().min(0).max(600),
            end: z.number().min(0).max(600),
            confidence: z.number().min(0).max(1),
          }),
        )
        .max(3000),
    })
    .optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = answerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const interview = await prisma.interview.findFirst({ where: { id, profile: { userId } } });
  if (!interview) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  // Finished, cancelled (or never started): no more answers.
  if (interview.status !== "IN_PROGRESS") {
    return NextResponse.json({ error: "Interview is not in progress" }, { status: 409 });
  }

  const turn = await prisma.interviewTurn.findUnique({ where: { id: parsed.data.turnId } });
  if (!turn || turn.interviewId !== interview.id) {
    return NextResponse.json({ error: "Turn not found" }, { status: 404 });
  }

  let result;
  try {
    result = await processAnswer(interview, turn, parsed.data.answerText, parsed.data.speech);
  } catch (err) {
    // The interview was deleted while this answer was being processed.
    if (err instanceof Prisma.PrismaClientKnownRequestError && (err.code === "P2025" || err.code === "P2003")) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    throw err;
  }
  // Already answered elsewhere, or the interview was ended/cancelled meanwhile: the client reloads.
  if (result.status === "ALREADY_ANSWERED" || result.status === "STOPPED") {
    return NextResponse.json({ error: result.status === "STOPPED" ? "Interview was ended" : "Turn already answered" }, { status: 409 });
  }
  return NextResponse.json(result);
}
