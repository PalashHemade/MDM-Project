import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { InterviewSetupForm } from "@/components/InterviewSetupForm";

export default async function InterviewSetupPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const { t } = await getDictionary();

  return (
    <AppShell active="interview">
      <div className="fade-up">
        <PageHeader eyebrow={`04 — ${t.nav.sectionMain}`} title={t.interviewSetup.title} subtitle={t.interviewSetup.subtitle} />
        <InterviewSetupForm t={t.interviewSetup} />
      </div>
    </AppShell>
  );
}
