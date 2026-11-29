import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { ProfileForm } from "@/components/ProfileForm";

export default async function ProfilePage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  if (!profile) redirect("/login");

  const { t } = await getDictionary();

  return (
    <AppShell active="profile">
      <div className="fade-up">
        <PageHeader eyebrow={`02 — ${t.nav.sectionMain}`} title={t.profile.title} subtitle={t.profile.subtitle} />
        <ProfileForm profile={profile} t={t.profile} enums={t.enums} />
      </div>
    </AppShell>
  );
}
