import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { buttonClass, cardBoldClass, cardClass } from "@/components/ui/styles";
import { IconChat } from "@/components/ui/Icons";
import { getDrillItems, getProgress, latestRatedLanguage } from "@/lib/interview/progress";
import { defaultRoleFor } from "@/lib/interview/role";
import { CorrectionDrill, FocusInterviewStart } from "@/components/PracticeTools";

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) redirect("/login");

  const { lang: requested } = await searchParams;
  const { t } = await getDictionary();
  const language = requested === "EN" || requested === "DE" ? requested : await latestRatedLanguage(profile.id);
  const [progress, drillItems, lastDrill, lastInterview, defaultRole] = await Promise.all([
    getProgress(profile.id, language),
    getDrillItems(profile.id, language),
    prisma.practiceSession.findFirst({
      where: { profileId: profile.id, focusArea: `corrections:${language}`, completedAt: { not: null } },
      orderBy: { completedAt: "desc" },
      select: { items: true },
    }),
    prisma.interview.findFirst({ where: { profileId: profile.id, language }, orderBy: { startedAt: "desc" }, select: { difficulty: true } }),
    defaultRoleFor(profile.id, t.enums.jobField),
  ]);
  const pr = t.practice;
  const lastItems = Array.isArray(lastDrill?.items) ? (lastDrill.items as { correct?: boolean }[]) : null;

  const chip = (selected: boolean) =>
    `rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
      selected ? "border-black bg-black text-white" : "border-border bg-card text-ink hover:border-ink/40"
    }`;

  return (
    <AppShell active="prep">
      <div className="fade-up flex flex-col gap-6">
        <PageHeader eyebrow={`08 — ${t.nav.sectionMain}`} title={pr.title} subtitle={pr.subtitle} />

        <nav className="-mt-2 flex flex-wrap gap-2" aria-label={pr.languageLabel}>
          {(["DE", "EN"] as const).map((l) => (
            <Link key={l} href={`/practice?lang=${l}`} className={chip(language === l)} aria-current={language === l ? "page" : undefined}>
              {t.enums.language[l]}
            </Link>
          ))}
        </nav>

        {progress.rated.length === 0 ? (
          <div className={`${cardBoldClass} flex flex-col items-start gap-4 p-8`}>
            <p className="font-semibold">{pr.empty}</p>
            <Link href="/interview/setup" className={buttonClass("goldGlow")}>
              <IconChat size={18} />
              {pr.emptyCta}
            </Link>
          </div>
        ) : (
          <>
            {/* Weakest areas → focus interviews */}
            <section>
              <h2 className="mb-3 text-lg font-semibold">{pr.weakTitle}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {progress.weakest.map((w, i) => (
                  <div key={w.category} className={`${cardBoldClass} flex flex-col gap-3 p-5`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className={`text-[11px] font-bold uppercase tracking-[0.12em] ${i === 0 ? "text-red" : "text-ink-soft"}`}>#{i + 1}</span>
                        <h3 className="display-heavy text-2xl">{t.feedback.categories[w.category]}</h3>
                      </div>
                      <span className="font-heading text-3xl font-bold">{w.recent}</span>
                    </div>
                    <p className="text-xs font-semibold text-ink-faint">{pr.avgLabel.replace("{score}", String(w.recent))}</p>
                    <p className="text-sm font-medium">{pr.focusWhy[w.category]}</p>
                    <p className="border-l-2 border-gold pl-2.5 text-sm text-ink-soft">{w.latestReason}</p>
                    <p className="mt-auto text-xs text-ink-faint">{pr.focusHint}</p>
                    <FocusInterviewStart
                      focus={w.category}
                      language={language}
                      difficulty={lastInterview?.difficulty ?? "INTERMEDIATE"}
                      role={defaultRole}
                      t={{ focusStart: pr.focusStart, focusStarting: pr.focusStarting, focusError: pr.focusError }}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Own mistakes → correction drill */}
            <section className={`${cardClass} flex flex-col gap-4 p-6`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{pr.drillTitle}</h2>
                  <p className="text-sm text-ink-soft">{pr.drillSub}</p>
                </div>
                {lastItems && lastItems.length > 0 && (
                  <span className="rounded-full bg-gold-tint px-3 py-1 text-xs font-bold ring-1 ring-gold-dark/40">
                    {pr.lastDrill.replace("{correct}", String(lastItems.filter((x) => x.correct).length)).replace("{total}", String(lastItems.length))}
                  </span>
                )}
              </div>
              {drillItems.length === 0 ? (
                <p className="text-sm text-ink-faint">{pr.drillEmpty}</p>
              ) : (
                <CorrectionDrill
                  key={`${language}-${drillItems.length}`}
                  language={language}
                  items={drillItems.map((d) => ({
                    original: d.original,
                    corrected: d.corrected,
                    explanation: d.explanation,
                    typeLabel: t.feedback.correctionTypes[d.type],
                    interviewId: d.interviewId,
                  }))}
                  t={{
                    drillStart: pr.drillStart,
                    youSaid: pr.youSaid,
                    yourVersion: pr.yourVersion,
                    placeholder: pr.placeholder,
                    check: pr.check,
                    correctMsg: pr.correctMsg,
                    almostMsg: pr.almostMsg,
                    explanationLabel: pr.explanationLabel,
                    next: pr.next,
                    markCorrect: pr.markCorrect,
                    skip: pr.skip,
                    resultTitle: pr.resultTitle,
                    resultScore: pr.resultScore,
                    again: pr.again,
                    saving: pr.saving,
                    saveError: pr.saveError,
                    progressOf: pr.progressOf,
                  }}
                />
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
