import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getUiLanguage } from "@/lib/i18n/getUiLanguage";
import { rateSingleJob } from "@/lib/jobs/rating";

export const maxDuration = 60;

/** Returns the AI rating for one job, generating it on first request (cached afterwards). */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, include: { experiences: true, skills: true } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const { id } = await params;
  const result = await rateSingleJob(profile, id, await getUiLanguage());

  switch (result.status) {
    case "OK":
      return NextResponse.json({ status: "OK", rating: result.rating });
    case "NOT_FOUND":
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    case "LIMIT":
      return NextResponse.json({ status: "LIMIT" }, { status: 429 });
    default:
      return NextResponse.json({ error: "Rating temporarily unavailable" }, { status: 503 });
  }
}
