import { prisma } from "@/lib/prisma";
import { isJobFieldKey, type JobFieldKey } from "@/lib/jobs/fields";

/**
 * Prefill for "Deine Rolle": the candidate's current/latest job title from the CV,
 * otherwise their first job field from the profile. Empty when nothing is known.
 */
export async function defaultRoleFor(profileId: string, fieldLabels: Record<JobFieldKey, string>): Promise<string> {
  const [latest, profile] = await Promise.all([
    prisma.experience.findFirst({
      where: { profileId, isInternship: false },
      orderBy: [{ endDate: { sort: "desc", nulls: "first" } }, { startDate: "desc" }],
      select: { role: true },
    }),
    prisma.candidateProfile.findUnique({ where: { id: profileId }, select: { jobFields: true } }),
  ]);
  if (latest?.role.trim()) return latest.role.trim().slice(0, 80);
  const field = profile?.jobFields.find(isJobFieldKey);
  return field ? fieldLabels[field] : "";
}
