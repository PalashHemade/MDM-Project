import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUserId } from "@/lib/auth/session";

/** Saves a finished correction drill (the candidate's own mistakes, rewritten). */
const bodySchema = z.object({
  language: z.enum(["DE", "EN"]),
  items: z
    .array(
      z.object({
        original: z.string().trim().min(1).max(300),
        corrected: z.string().trim().min(1).max(300),
        attempt: z.string().trim().max(500),
        correct: z.boolean(),
        interviewId: z.string().max(64).optional(),
      }),
    )
    .min(1)
    .max(20),
});

export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { language, items } = parsed.data;

  const session = await prisma.practiceSession.create({
    data: {
      profileId: profile.id,
      basedOnInterviewId: items[0].interviewId ?? null,
      focusArea: `corrections:${language}`,
      items: items as unknown as Prisma.InputJsonValue,
      completedAt: new Date(),
    },
    select: { id: true },
  });
  return NextResponse.json({ id: session.id, correct: items.filter((i) => i.correct).length, total: items.length }, { status: 201 });
}
