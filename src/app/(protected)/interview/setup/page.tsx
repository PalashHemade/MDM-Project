import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { InterviewSetupForm } from "@/components/InterviewSetupForm";
import { prisma } from "@/lib/prisma";
import { defaultRoleFor } from "@/lib/interview/role";

export default async function InterviewSetupPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const { t } = await getDictionary();
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) redirect("/login");
  const defaultRole = await defaultRoleFor(profile.id, t.enums.jobField);

  return (
    <AppShell active="interview">
      <div className="fade-up">
        <PageHeader eyebrow={`04 — ${t.nav.sectionMain}`} title={t.interviewSetup.title} subtitle={t.interviewSetup.subtitle} />
        <InterviewSetupForm t={t.interviewSetup} defaultRole={defaultRole} />
      </div>
    </AppShell>
  );
}
