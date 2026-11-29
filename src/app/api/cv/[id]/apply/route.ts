import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";

function parseDateSafe(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  text(max)
    .nullish()
    .transform((v) => v || null);
const tagList = z.array(text(80).min(1)).max(50).default([]);

const experienceSchema = z.object({
  company: text(200).min(1, "Every experience entry needs a company"),
  role: text(200).min(1, "Every experience entry needs a role"),
  startDate: z.string().refine((v) => parseDateSafe(v) !== null, "Every experience entry needs a valid start date"),
  endDate: z
    .string()
    .nullable()
    .refine((v) => v === null || v === "" || parseDateSafe(v) !== null, "Invalid end date"),
  description: text(3000).optional().default(""),
  isInternship: z.boolean().default(false),
});
const projectSchema = z.object({
  title: text(200).min(1, "Every project needs a title"),
  description: text(3000).optional().default(""),
  technologies: tagList,
  role: optionalText(200),
});
const skillSchema = z.object({
  name: text(100).min(1, "Skills can't be empty"),
  category: optionalText(100),
  proficiency: optionalText(100),
});

const applySchema = z.object({
  degree: optionalText(200),
  university: optionalText(200),
  experiences: z.array(experienceSchema).max(50).default([]),
  projects: z.array(projectSchema).max(50).default([]),
  skills: z.array(skillSchema).max(100).default([]),
  hobbies: tagList,
  interests: tagList,
});

/**
 * Saves the reviewed background into the profile. The review screen is the
 * full picture of the candidate's background (manual mode is pre-filled with
 * what's already stored), so experiences/projects/skills are REPLACED rather
 * than appended — re-applying no longer piles up duplicates, and removing an
 * entry in the form actually removes it.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { id } = await params;
  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  // "manual" means the candidate filled this in by hand rather than uploading a CV —
  // same apply logic, just no CV record to look up or mark finalized.
  const cv = id === "manual" ? null : await prisma.cV.findUnique({ where: { id } });
  if (id !== "manual" && (!cv || cv.profileId !== profile.id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const data = parsed.data;

  await prisma.$transaction([
    ...(cv ? [prisma.cV.update({ where: { id: cv.id }, data: { status: "FINALIZED" as const } })] : []),
    prisma.candidateProfile.update({
      where: { id: profile.id },
      data: {
        degree: data.degree,
        university: data.university,
        hobbies: data.hobbies,
        interests: data.interests,
      },
    }),
    prisma.experience.deleteMany({ where: { profileId: profile.id } }),
    prisma.projectEntry.deleteMany({ where: { profileId: profile.id } }),
    prisma.skillEntry.deleteMany({ where: { profileId: profile.id } }),
    prisma.experience.createMany({
      data: data.experiences.map((e) => ({
        profileId: profile.id,
        company: e.company,
        role: e.role,
        startDate: parseDateSafe(e.startDate)!,
        endDate: parseDateSafe(e.endDate),
        description: e.description,
        isInternship: e.isInternship,
      })),
    }),
    prisma.projectEntry.createMany({
      data: data.projects.map((p) => ({
        profileId: profile.id,
        title: p.title,
        description: p.description,
        technologies: p.technologies,
        role: p.role,
      })),
    }),
    prisma.skillEntry.createMany({
      data: data.skills.map((s) => ({ profileId: profile.id, name: s.name, category: s.category, proficiency: s.proficiency })),
    }),
  ]);

  return NextResponse.json({ ok: true });
}
