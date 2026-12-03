import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { transcribeAudio } from "@/lib/speech/deepgram";

export const maxDuration = 60;

// ~3 minutes of compressed speech is well under 2 MB; 5 MB leaves headroom and
// stays below Vercel's request body limit.
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Transcribes a spoken answer for the current question. Nothing is saved here:
 * the candidate reviews (and may correct) the transcript, then submits it via
 * the normal answer route together with the word timings.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  const turnId = form?.get("turnId");
  if (!(audio instanceof File) || typeof turnId !== "string") {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  if (audio.size === 0 || audio.size > MAX_BYTES) {
    return NextResponse.json({ error: "Audio too large or empty" }, { status: 413 });
  }
  const mime = (audio.type || "").split(";")[0].trim().toLowerCase();
  if (mime && !mime.startsWith("audio/") && mime !== "video/webm") {
    return NextResponse.json({ error: "Unsupported audio type" }, { status: 415 });
  }

  // Only the owner, only for the open question of a running interview.
  const interview = await prisma.interview.findFirst({ where: { id, profile: { userId } }, select: { id: true, status: true, language: true } });
  if (!interview) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (interview.status !== "IN_PROGRESS") return NextResponse.json({ error: "Interview is not in progress" }, { status: 409 });
  const turn = await prisma.interviewTurn.findFirst({ where: { id: turnId, interviewId: interview.id }, select: { answeredAt: true } });
  if (!turn) return NextResponse.json({ error: "Turn not found" }, { status: 404 });
  if (turn.answeredAt) return NextResponse.json({ error: "Turn already answered" }, { status: 409 });

  const result = await transcribeAudio(await audio.arrayBuffer(), audio.type, interview.language);
  if (result.status === "EMPTY") return NextResponse.json({ status: "EMPTY" });
  if (result.status === "UNAVAILABLE") return NextResponse.json({ error: "Speech recognition unavailable" }, { status: 503 });
  return NextResponse.json({ status: "OK", ...result.transcription });
}
