import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { CvUploadReview } from "@/components/CvUploadReview";

export default async function CvPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({
    where: { userId },
    include: {
      experiences: { orderBy: { startDate: "desc" } },
      projects: true,
      skills: true,
    },
  });
  if (!profile) redirect("/login");

  const { t } = await getDictionary();

  return (
    <AppShell active="cv">
      <div className="fade-up">
        <PageHeader eyebrow={`03 — ${t.nav.sectionMain}`} title={t.cv.title} subtitle={t.cv.subtitle} />
        <CvUploadReview
          t={t.cv}
          existing={{
            degree: profile.degree,
            university: profile.university,
            hobbies: profile.hobbies,
            interests: profile.interests,
            experiences: profile.experiences,
            projects: profile.projects,
            skills: profile.skills,
          }}
        />
      </div>
    </AppShell>
  );
}
