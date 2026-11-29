import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { CEFRLevel, TargetLocation, TargetCompanyType } from "@/generated/prisma/enums";
import { JOB_FIELD_KEYS } from "@/lib/jobs/fields";

const cefrValues = Object.values(CEFRLevel) as unknown as [CEFRLevel, ...CEFRLevel[]];
const targetLocationValues = Object.values(TargetLocation) as unknown as [TargetLocation, ...TargetLocation[]];
const targetCompanyTypeValues = Object.values(TargetCompanyType) as unknown as [
  TargetCompanyType,
  ...TargetCompanyType[],
];

const shortText = z.string().trim().max(200).optional().nullable();
const tagList = z.array(z.string().trim().min(1).max(80)).max(30).optional();

const profileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  currentCountry: shortText,
  degree: shortText,
  university: shortText,
  germanLevel: z.enum(cefrValues).optional(),
  englishLevel: z.enum(cefrValues).optional(),
  targetLocation: z.enum(targetLocationValues).optional(),
  targetCompanyType: z.enum(targetCompanyTypeValues).optional(),
  preferredCities: tagList,
  workAuthorizationStatus: shortText,
  careerGoals: z.string().trim().max(2000).optional().nullable(),
  hobbies: tagList,
  interests: tagList,
  jobFields: z.array(z.enum(JOB_FIELD_KEYS)).max(2).optional(),
});

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  return NextResponse.json({ profile });
}

export async function PUT(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const profile = await prisma.candidateProfile.update({
    where: { userId },
    data: parsed.data,
  });

  return NextResponse.json({ profile });
}
