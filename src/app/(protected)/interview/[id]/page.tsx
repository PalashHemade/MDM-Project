import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { IconBriefcase, IconBuilding } from "@/components/ui/Icons";
import { InterviewConversation } from "@/components/InterviewConversation";
import { MIN_ANSWERS_FOR_FEEDBACK, type FeedbackReport } from "@/lib/interview/feedback";

export default async function InterviewPage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const { id } = await params;
  const { lang, t } = await getDictionary();

  const interview = await prisma.interview.findUnique({
    where: { id },
    include: {
      turns: { orderBy: { sequence: "asc" } },
      profile: true,
      feedback: true,
      jobPosting: { select: { id: true, title: true, companyNameRaw: true, location: true } },
      company: { select: { slug: true, name: true } },
    },
  });

  if (!interview || interview.profile.userId !== userId) notFound();

  const practiceFocus = (interview.plan as { focus?: keyof typeof t.feedback.categories } | null)?.focus ?? null;
  const meta = [
    t.enums.language[interview.language],
    t.enums.difficulty[interview.difficulty],
    t.enums.interviewType[interview.type],
    ...(interview.targetRole && interview.type !== "JOB_FOCUSED" ? [t.interview.roleMeta.replace("{role}", interview.targetRole)] : []),
    ...(practiceFocus ? [t.interview.practiceMeta.replace("{focus}", t.feedback.categories[practiceFocus])] : []),
  ];

  return (
    <AppShell active="interview">
      <Link
        href="/history"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors hover:text-red"
      >
        <span aria-hidden="true">←</span> {t.history.backToHistory}
      </Link>
      {interview.jobPosting && (
        <div className="mb-4 flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 border-black bg-gold-tint/60 px-4 py-3 text-sm">
          <IconBriefcase size={18} className="shrink-0" />
          <span className="text-ink-soft">{t.interview.practisingFor}</span>
          <span className="font-bold">{interview.jobPosting.title}</span>
          {interview.jobPosting.companyNameRaw && <span className="text-ink-soft">· {interview.jobPosting.companyNameRaw}</span>}
          <Link href={`/jobs/${interview.jobPosting.id}`} className="ml-auto font-semibold text-red hover:text-red-dark">
            {t.interview.viewJob} →
          </Link>
        </div>
      )}
      {!interview.jobPosting && interview.company && (
        <div className="mb-4 flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border-2 border-black bg-gold-tint/60 px-4 py-3 text-sm">
          <IconBuilding size={18} className="shrink-0" />
          <span className="text-ink-soft">{t.interview.practisingFor}</span>
          <span className="font-bold">{interview.company.name}</span>
          <Link href={`/companies/${interview.company.slug}`} className="ml-auto font-semibold text-red hover:text-red-dark">
            {t.companies.viewGuide} →
          </Link>
        </div>
      )}
      <InterviewConversation
        interviewId={interview.id}
        initialTurns={interview.turns}
        initialStatus={interview.status}
        t={t.interview}
        meta={meta}
        language={interview.language}
        userInitial={(interview.profile.name.trim()[0] ?? "?").toUpperCase()}
        initialFeedback={(interview.feedback?.report as FeedbackReport | null | undefined) ?? null}
        tFeedback={t.feedback}
        difficultyLabels={t.enums.difficulty}
        uiLang={lang}
        minAnswers={MIN_ANSWERS_FOR_FEEDBACK}
        tDelete={t.history}
      />
    </AppShell>
  );
}
