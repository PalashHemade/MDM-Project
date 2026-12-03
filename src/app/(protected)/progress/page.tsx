import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { TrendChart } from "@/components/ProgressSection";
import { buttonClass, cardBoldClass, cardClass } from "@/components/ui/styles";
import { IconArrowRight, IconChat, IconTarget } from "@/components/ui/Icons";
import { getProgress, latestRatedLanguage } from "@/lib/interview/progress";
import type { UiLanguage } from "@/lib/i18n/dictionaries";

function formatDay(iso: string, ui: UiLanguage) {
  return new Intl.DateTimeFormat(ui === "de" ? "de-DE" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" }).format(
    new Date(iso),
  );
}

function Delta({ value }: { value: number | null }) {
  if (value === null) return null;
  const cls = value > 0 ? "text-black" : value < 0 ? "text-red" : "text-ink-faint";
  return (
    <span className={`font-heading text-sm font-bold ${cls}`}>
      {value > 0 ? "▲ +" : value < 0 ? "▼ " : "± "}
      {value}
    </span>
  );
}

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) redirect("/login");

  const { lang: requested } = await searchParams;
  const { lang: ui, t } = await getDictionary();
  const language = requested === "EN" || requested === "DE" ? requested : await latestRatedLanguage(profile.id);
  const data = await getProgress(profile.id, language);
  const p = t.progressPage;
  const { stats } = data;

  const chip = (selected: boolean) =>
    `rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
      selected ? "border-black bg-black text-white" : "border-border bg-card text-ink hover:border-ink/40"
    }`;
  const change = stats.firstScore !== null && stats.latestScore !== null && stats.ratedCount > 1 ? stats.latestScore - stats.firstScore : null;
  const spoken = data.rated.filter((r) => r.deliveryScore !== null);
  const maxMistakes = Math.max(1, ...data.mistakeTypes.map((m) => m.count));

  return (
    <AppShell active="progress">
      <div className="fade-up flex flex-col gap-6">
        <PageHeader eyebrow={`07 — ${t.nav.sectionMain}`} title={p.title} subtitle={p.subtitle} />

        <nav className="-mt-2 flex flex-wrap gap-2" aria-label={t.practice.languageLabel}>
          {(["DE", "EN"] as const).map((l) => (
            <Link key={l} href={`/progress?lang=${l}`} className={chip(language === l)} aria-current={language === l ? "page" : undefined}>
              {t.enums.language[l]}
            </Link>
          ))}
        </nav>

        {data.rated.length === 0 ? (
          <div className={`${cardBoldClass} flex flex-col items-start gap-4 p-8`}>
            <p className="font-semibold">{p.empty}</p>
            <Link href="/interview/setup" className={buttonClass("goldGlow")}>
              <IconChat size={18} />
              {p.emptyCta}
            </Link>
          </div>
        ) : (
          <>
            {/* Key figures */}
            <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {[
                { label: p.kpiRated, value: String(stats.ratedCount) },
                { label: p.kpiAvg, value: stats.recentAverage !== null ? String(stats.recentAverage) : "—" },
                { label: p.kpiChange, value: change === null ? "—" : `${change > 0 ? "+" : ""}${change}`, tone: change === null ? "" : change >= 0 ? "text-black" : "text-red" },
                { label: p.kpiBest, value: stats.best !== null ? String(stats.best) : "—" },
                { label: p.kpiSpoken, value: String(stats.spokenMinutes) },
                { label: p.kpiDrills, value: String(stats.drillsDone) },
              ].map((k) => (
                <div key={k.label} className={`${cardClass} p-4`}>
                  <span className="block text-xs font-medium text-ink-soft">{k.label}</span>
                  <span className={`mt-1 block whitespace-nowrap font-heading text-3xl font-bold ${k.tone ?? ""}`}>{k.value}</span>
                </div>
              ))}
            </section>

            {/* Trend */}
            <section className={`${cardBoldClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{p.chartTitle}</h2>
                <Link href="/practice" className={buttonClass("dark", "px-4 py-2 text-[13px]")}>
                  <IconTarget size={16} />
                  {p.practiceCta}
                </Link>
              </div>
              <div className="mt-4">
                <TrendChart
                  points={data.rated.map((r) => ({ interviewId: r.interviewId, date: r.date, jobReadyScore: r.jobReadyScore, levelScore: r.levelScore, difficulty: r.difficulty }))}
                  ui={ui}
                  t={{
                    progressTitle: p.chartTitle,
                    progressSub: t.dashboard.progressSub,
                    progressNeedMore: t.dashboard.progressNeedMore,
                    progressEmpty: t.dashboard.progressEmpty,
                    showTable: t.dashboard.showTable,
                    tableDate: t.dashboard.tableDate,
                    weakestTitle: t.dashboard.weakestTitle,
                    weakestAvg: t.dashboard.weakestAvg,
                    weakestAvgOne: t.dashboard.weakestAvgOne,
                  }}
                  difficultyLabels={t.enums.difficulty}
                  levelLabel={t.dashboard.levelScoreLabel}
                />
                {data.rated.length === 1 && <p className="mt-2 text-center text-sm text-ink-faint">{p.needMore}</p>}
              </div>
            </section>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              {/* Category trends */}
              <section className={`${cardBoldClass} p-6`}>
                <h2 className="text-lg font-semibold">{p.categoriesTitle}</h2>
                <p className="text-sm text-ink-soft">{p.categoriesSub}</p>
                <ul className="mt-5 flex flex-col gap-4">
                  {data.categoryTrends.map((c) => {
                    const weakest = data.weakest[0]?.category === c.category;
                    return (
                      <li key={c.category}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className={`text-sm ${weakest ? "font-bold" : "font-semibold"}`}>{t.feedback.categories[c.category]}</span>
                          <span className="flex items-baseline gap-3">
                            {c.delta === null ? <span className="text-xs text-ink-faint">{p.trendNew}</span> : <Delta value={c.delta} />}
                            <span className="w-8 text-right font-heading text-lg font-bold">{c.recent}</span>
                          </span>
                        </div>
                        <div className="relative mt-1.5 h-2.5 overflow-hidden rounded-full bg-border">
                          <div className={`h-full rounded-full ${weakest ? "bg-red" : c.recent >= 70 ? "bg-black" : "bg-gold"}`} style={{ width: `${c.recent}%` }} />
                          {c.previous !== null && (
                            <span className="absolute inset-y-0 w-0.5 bg-ink/60" style={{ left: `calc(${c.previous}% - 1px)` }} aria-hidden="true" />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <div className="flex flex-col gap-6">
                {/* Mistake types */}
                <section className={`${cardClass} p-6`}>
                  <h2 className="text-base font-semibold">{p.mistakesTitle}</h2>
                  <p className="text-xs text-ink-faint">{p.mistakesSub}</p>
                  {data.mistakeTypes.length === 0 ? (
                    <p className="mt-3 text-sm text-ink-soft">{p.mistakesEmpty}</p>
                  ) : (
                    <ul className="mt-4 flex flex-col gap-2.5">
                      {data.mistakeTypes.map((m) => (
                        <li key={m.type} className="grid grid-cols-[minmax(0,8rem)_1fr_2rem] items-center gap-2 text-sm">
                          <span className="truncate font-medium">{t.feedback.correctionTypes[m.type]}</span>
                          <span className="h-2 overflow-hidden rounded-full bg-border">
                            <span className="block h-full rounded-full bg-red" style={{ width: `${(m.count / maxMistakes) * 100}%` }} />
                          </span>
                          <span className="text-right font-bold">×{m.count}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Speaking */}
                <section className={`${cardClass} p-6`}>
                  <h2 className="text-base font-semibold">🎤 {p.speakingTitle}</h2>
                  <p className="text-xs text-ink-faint">{p.speakingSub}</p>
                  {spoken.length === 0 ? (
                    <p className="mt-3 text-sm text-ink-soft">{p.speakingEmpty}</p>
                  ) : (
                    <ul className="mt-3 flex flex-col gap-1.5 text-sm">
                      {spoken.slice(-6).reverse().map((r) => (
                        <li key={r.interviewId} className="flex justify-between gap-3">
                          <span className="text-ink-soft">{formatDay(r.date, ui)}</span>
                          <span className="font-bold">{r.deliveryScore}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>

            {/* All results */}
            <section className={`${cardClass} overflow-hidden`}>
              <h2 className="px-6 pt-5 text-base font-semibold">{p.listTitle}</h2>
              <div className="overflow-x-auto">
                <table className="mt-3 w-full min-w-[34rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-ink-faint">
                      <th className="px-6 py-2 font-semibold">{t.history.colDate}</th>
                      <th className="px-3 py-2 font-semibold">{t.history.colInterview}</th>
                      <th className="px-3 py-2 font-semibold">Job-ready</th>
                      <th className="px-3 py-2 font-semibold">{t.dashboard.levelScoreLabel}</th>
                      <th className="px-6 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.rated].reverse().map((r) => (
                      <tr key={r.interviewId} className="border-b border-border/60 last:border-0">
                        <td className="whitespace-nowrap px-6 py-2.5">{formatDay(r.date, ui)}</td>
                        <td className="px-3 py-2.5">
                          {t.enums.interviewType[r.type]}
                          {r.label && <span className="block max-w-[16rem] truncate text-xs text-ink-faint">{r.label}</span>}
                        </td>
                        <td className="px-3 py-2.5 font-bold">{r.jobReadyScore}</td>
                        <td className="px-3 py-2.5">
                          {r.levelScore} <span className="text-xs text-ink-faint">({t.enums.difficulty[r.difficulty]})</span>
                        </td>
                        <td className="px-6 py-2.5 text-right">
                          <Link href={`/interview/${r.interviewId}`} className="inline-flex items-center gap-1 text-xs font-semibold text-red hover:text-red-dark">
                            {t.history.open}
                            <IconArrowRight size={13} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
