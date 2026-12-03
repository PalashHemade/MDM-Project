import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;

  const interview = await prisma.interview.findUnique({
    where: { id },
    include: { turns: { orderBy: { sequence: "asc" } }, profile: true },
  });

  if (!interview || interview.profile.userId !== userId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ interview });
}

/** Deletes an interview with everything attached (questions, answers, feedback, speech data). */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  // deleteMany with the owner in the filter: someone else's id (or an already deleted one) is a 404.
  const deleted = await prisma.interview.deleteMany({ where: { id, profile: { userId } } });
  if (deleted.count === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
