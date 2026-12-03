import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { computeProfileCompleteness } from "@/lib/profileCompleteness";
import { AppShell } from "@/components/AppShell";
import { buttonClass, cardBoldClass, cardClass } from "@/components/ui/styles";
import { BauhausShapes } from "@/components/Decor";
import { ProgressSection } from "@/components/ProgressSection";
import { getDashboardStats } from "@/lib/interview/history";
import { getRankedJobs } from "@/lib/jobs/listing";
import type { UiLanguage } from "@/lib/i18n/dictionaries";
import {
  IconArrowRight,
  IconChart,
  IconChat,
  IconCheck,
  IconFile,
  IconLanguage,
  IconTarget,
  IconUpload,
  IconUser,
} from "@/components/ui/Icons";

type Band = "excellent" | "good" | "onTrack" | "practice";
// Same thresholds as the feedback screen's band headline.
function bandFor(score: number): Band {
  if (score >= 85) return "excellent";
  if (score >= 70) return "good";
  if (score >= 50) return "onTrack";
  return "practice";
}

function formatDay(iso: string, ui: UiLanguage) {
  return new Intl.DateTimeFormat(ui === "de" ? "de-DE" : "en-GB", { day: "2-digit", month: "short", timeZone: "Europe/Berlin" }).format(
    new Date(iso),
  );
}

export default async function DashboardPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, include: { experiences: true, skills: true } });
  if (!profile) redirect("/login");

  const [{ lang, t }, stats, topJobs] = await Promise.all([getDictionary(), getDashboardStats(profile.id), getRankedJobs(profile, {}, 3)]);
  const d = t.dashboard;
  const { latest, unfinished } = stats;
  const completeness = computeProfileCompleteness(profile);
  const firstName = profile.name.split(" ")[0] || profile.name;

  const steps = [
    { label: d.stepBasics, done: Boolean(profile.currentCountry && profile.degree && profile.university) },
    { label: d.stepLanguages, done: profile.germanLevel !== "NONE" && profile.englishLevel !== "NONE" },
    { label: d.stepTarget, done: profile.targetLocation !== "OPEN" && profile.targetCompanyType !== "OPEN" },
    { label: d.stepGoals, done: Boolean(profile.careerGoals) },
  ];
  const allDone = steps.every((s) => s.done);

  const quick = [
    { href: "/interview/setup", Icon: IconChat, title: d.quickInterviewTitle, sub: d.quickInterviewSub, accent: "bg-red text-white" },
    { href: "/cv", Icon: IconFile, title: d.quickCvTitle, sub: d.quickCvSub, accent: "bg-black text-gold" },
    { href: "/profile", Icon: IconUser, title: d.quickProfileTitle, sub: d.quickProfileSub, accent: "bg-gold text-black" },
  ];

  return (
    <AppShell active="dashboard">
      <div className="fade-up flex flex-col gap-6">
        {/* Continue an unfinished interview */}
        {unfinished && (
          <Link
            href={`/interview/${unfinished.interviewId}`}
            className="group flex flex-wrap items-center gap-4 rounded-xl border-2 border-black bg-gold px-5 py-4 text-black shadow-[4px_4px_0_0_var(--black)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-gold">
              <IconChat size={18} />
            </span>
            <span className="min-w-[14rem] flex-1">
              <span className="block font-bold">{d.continueTitle}</span>
              <span className="block text-sm text-black/70">
                {d.continueMeta.replace("{n}", String(unfinished.answered))} · {t.enums.language[unfinished.language]} ·{" "}
                {t.enums.difficulty[unfinished.difficulty]}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white">
              {d.continueCta}
              <IconArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        )}

        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-black p-7 text-white sm:p-9">
          <div className="hero-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-red/30 blur-3xl" aria-hidden="true" />
          <div className="flag-stripe-dark-v absolute inset-y-0 right-0 w-2" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">{d.heroBadge}</span>
              <h1 className="display-heavy mt-3 text-[clamp(2rem,4vw,3.2rem)]">{d.greetingTitle(firstName)}</h1>
              <p className="mt-3 max-w-lg text-white/70">{d.greetingSub}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/interview/setup" className={buttonClass("goldGlow", "py-3")}>
                <IconChat size={18} />
                {d.startInterview}
              </Link>
              <Link href="/cv" className={buttonClass("onDark", "py-3")}>
                <IconUpload size={18} />
                {d.uploadCv}
              </Link>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className={`${cardClass} relative overflow-hidden p-5`}>
            <div className="flag-stripe absolute inset-x-0 top-0 h-1" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-ink-soft">{d.profileCompletion}</span>
              <IconTarget size={18} className="text-ink-faint" />
            </div>
            <span className="mt-3 block font-heading text-4xl font-bold">{completeness}%</span>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-border" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-red transition-all" style={{ width: `${completeness}%` }} />
            </div>
          </div>

          <div className={`${cardClass} relative overflow-hidden p-5`}>
            <div className="absolute inset-x-0 top-0 h-1 bg-black" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-ink-soft">{d.germanLevel}</span>
              <IconLanguage size={18} className="text-ink-faint" />
            </div>
            <span className="mt-3 block font-heading text-4xl font-bold">
              {profile.germanLevel === "NONE" ? "—" : profile.germanLevel}
            </span>
            <span className="mt-2 block text-xs text-ink-faint">
              {t.profile.englishLevel}: {profile.englishLevel === "NONE" ? "—" : profile.englishLevel}
            </span>
          </div>

          <div className={`${cardClass} relative overflow-hidden p-5`}>
            <div className="absolute inset-x-0 top-0 h-1 bg-red" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-ink-soft">{d.targetLocation}</span>
              <IconTarget size={18} className="text-ink-faint" />
            </div>
            <span className="mt-3 block font-heading text-2xl font-bold">{t.enums.targetLocation[profile.targetLocation]}</span>
            <span className="mt-2 block text-xs text-ink-faint">{t.enums.targetCompanyType[profile.targetCompanyType]}</span>
          </div>

          {/* Latest result */}
          <div className={`${cardClass} relative overflow-hidden p-5`}>
            <div className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-ink-soft">{d.latestTitle}</span>
              <IconChart size={18} className="text-ink-faint" />
            </div>
            {!latest ? (
              <>
                <span className="mt-3 block font-heading text-xl font-bold text-ink-faint">{d.latestEmpty}</span>
                <Link href="/interview/setup" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red hover:text-red-dark">
                  {d.startFirst}
                  <IconArrowRight size={14} />
                </Link>
              </>
            ) : latest.rated && latest.levelScore !== null ? (
              <>
                <span className="mt-3 flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-bold">{latest.levelScore}</span>
                  <span className="text-sm font-semibold text-ink-soft">{t.feedback.bands[bandFor(latest.levelScore)]}</span>
                </span>
                <span className="mt-1 block text-xs text-ink-faint">
                  {t.history.jobReadyShort} {latest.jobReadyScore} · {t.enums.difficulty[latest.difficulty]}
                  {latest.date ? ` · ${formatDay(latest.date, lang)}` : ""}
                </span>
                <Link
                  href={`/interview/${latest.interviewId}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red hover:text-red-dark"
                >
                  {d.latestOpen}
                  <IconArrowRight size={14} />
                </Link>
              </>
            ) : (
              <>
                <span className="mt-3 block text-sm font-medium text-ink-soft">{d.latestUnrated}</span>
                <Link
                  href={`/interview/${latest.interviewId}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red hover:text-red-dark"
                >
                  {d.latestOpen}
                  <IconArrowRight size={14} />
                </Link>
              </>
            )}
          </div>
        </section>

        <ProgressSection
          progress={stats.progress}
          defaultLanguage={stats.defaultLanguage}
          ui={lang}
          t={{
            progressTitle: d.progressTitle,
            progressSub: d.progressSub,
            progressNeedMore: d.progressNeedMore,
            progressEmpty: d.progressEmpty,
            showTable: d.showTable,
            tableDate: d.tableDate,
            weakestTitle: d.weakestTitle,
            weakestAvg: d.weakestAvg,
            weakestAvgOne: d.weakestAvgOne,
          }}
          categoryLabels={t.feedback.categories}
          difficultyLabels={t.enums.difficulty}
          languageLabels={t.enums.language}
          levelLabel={d.levelScoreLabel}
        />
        {stats.completedCount > 0 && (
          <div className="-mt-2 flex flex-wrap justify-end gap-3">
            <Link href="/progress" className={buttonClass("secondary", "px-4 py-2 text-[13px]")}>
              <IconChart size={16} />
              {t.progressPage.openDetails}
            </Link>
            <Link href="/practice" className={buttonClass("dark", "px-4 py-2 text-[13px]")}>
              <IconTarget size={16} />
              {t.progressPage.practiceCta}
            </Link>
          </div>
        )}

        {/* Top jobs (best AI/instant match first) */}
        <section className={`${cardBoldClass} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{d.topJobsTitle}</h2>
            <Link href={profile.jobFields.length ? "/jobs" : "/profile#jobs"} className="inline-flex items-center gap-1 text-sm font-semibold text-red hover:text-red-dark">
              {profile.jobFields.length ? d.topJobsAll : t.jobs.chooseFieldCta}
              <IconArrowRight size={15} />
            </Link>
          </div>
          {topJobs.items.length === 0 ? (
            <p className="mt-3 text-sm text-ink-faint">{profile.jobFields.length ? t.jobs.empty : d.topJobsEmpty}</p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-3">
              {topJobs.items.map((job) => (
                <li key={job.id}>
                  <Link href={`/jobs/${job.id}`} className="group flex h-full gap-3 rounded-xl border border-border p-4 transition-colors hover:border-ink/30 hover:bg-ground">
                    <span
                      className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg ${
                        job.score >= 70 ? "bg-black text-gold" : job.score >= 50 ? "bg-gold text-black" : "bg-border text-ink"
                      }`}
                    >
                      <span className="font-heading text-lg font-bold leading-none">{job.score}</span>
                      <span className="text-[8px] font-bold uppercase opacity-80">{job.aiRated ? t.jobs.aiBadge : "%"}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-sm font-semibold group-hover:text-red">{job.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-ink-faint">{[job.company, job.location].filter(Boolean).join(" · ")}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          {/* Next steps */}
          <div className={`${cardBoldClass} flex flex-col p-6`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{d.nextStepsTitle}</h2>
              <span className="rounded-full bg-gold-tint px-2.5 py-0.5 text-xs font-bold text-ink">
                {steps.filter((s) => s.done).length}/{steps.length}
              </span>
            </div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {steps.map((s) => (
                <li key={s.label} className="flex items-center gap-3 text-sm">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      s.done ? "bg-black text-gold" : "border-2 border-border text-transparent"
                    }`}
                  >
                    <IconCheck size={13} strokeWidth={3} />
                  </span>
                  <span className={s.done ? "text-ink-faint line-through decoration-ink-faint/50" : "text-ink"}>{s.label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-end justify-between gap-4 pt-5">
              {allDone ? (
                <p className="text-sm font-medium text-ink-soft">{d.allDone}</p>
              ) : (
                <Link href="/profile" className={buttonClass("dark", "px-4 py-2 text-[13px]")}>
                  {d.completeProfileTitle}
                  <IconArrowRight size={16} />
                </Link>
              )}
              <BauhausShapes className="h-16 w-auto shrink-0" />
            </div>
          </div>

          {/* Quick access */}
          <div className={`${cardBoldClass} p-6`}>
            <h2 className="text-lg font-semibold">{d.quickTitle}</h2>
            <div className="mt-4 flex flex-col gap-3">
              {quick.map(({ href, Icon, title, sub, accent }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-4 rounded-xl border border-border p-4 transition-all duration-150 hover:border-ink/25 hover:bg-ground"
                >
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>
                    <Icon size={20} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-sm text-ink-soft">{sub}</span>
                  </span>
                  <IconArrowRight size={18} className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-red" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
