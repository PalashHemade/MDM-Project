import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { JOB_FIELD_KEYS, suggestFields } from "@/lib/jobs/fields";
import { AppShell, PageHeader } from "@/components/AppShell";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    include: { experiences: { select: { role: true } }, skills: { select: { name: true } } },
  });
  if (!profile) redirect("/login");

  const { t } = await getDictionary();
  const { experiences, skills, ...profileRow } = profile;
  const suggested = suggestFields({ degree: profile.degree, roles: experiences.map((e) => e.role), skills: skills.map((s) => s.name) });

  return (
    <AppShell active="profile">
      <div className="fade-up">
        <PageHeader eyebrow={`02 — ${t.nav.sectionMain}`} title={t.profile.title} subtitle={t.profile.subtitle} />
        <ProfileForm profile={profileRow} t={t.profile} enums={t.enums} jobFieldKeys={[...JOB_FIELD_KEYS]} suggestedFields={suggested} />
      </div>
    </AppShell>
  );
}
