import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { buildMatchContext, instantMatch } from "@/lib/jobs/match";
import { SOURCE_INFO, safeUrl } from "@/lib/jobs/listing";
import { isJobFieldKey } from "@/lib/jobs/fields";
import { getFreshRatings } from "@/lib/jobs/rating";
import { JobAiRating } from "@/components/JobAiRating";
import { AppShell } from "@/components/AppShell";
import { GermanBadge, FlagBadges, scoreClass, formatPosted, formatSalary } from "@/components/JobBadges";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { IconArrowRight, IconCheck } from "@/components/ui/Icons";
import { JobPracticeStart } from "@/components/JobPracticeStart";
import { isGermanText } from "@/lib/jobs/parse";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const { id } = await params;
  const [profile, job] = await Promise.all([
    prisma.candidateProfile.findUnique({ where: { userId }, include: { experiences: true, skills: true } }),
    prisma.jobPosting.findUnique({ where: { id } }),
  ]);
  if (!profile) redirect("/login");
  if (!job || !job.source) notFound();

  const { lang, t } = await getDictionary();
  const j = t.jobs;
  const match = instantMatch(buildMatchContext(profile, profile.experiences, profile.skills), job);
  const aiRating = (await getFreshRatings(profile, [job.id])).get(job.id) ?? null;
  const source = SOURCE_INFO[job.source] ?? { name: job.source, home: "" };
  const postingUrl = safeUrl(job.url);
  const salary = formatSalary(job.salaryMin, job.salaryMax, lang);
  // Practise in the posting's language: English only when it's an English posting without a German requirement.
  const defaultPracticeLanguage: "DE" | "EN" =
    job.germanRequirement === "NOT_EXPLICIT" && !isGermanText(job.rawDescription) ? "EN" : "DE";

  const parts = [
    { label: j.partSkills, value: match.parts.skills, max: 45 },
    { label: j.partLanguage, value: match.parts.language, max: 25 },
    { label: j.partLocation, value: match.parts.location, max: 15 },
    { label: j.partExperience, value: match.parts.experience, max: 15 },
  ];

  return (
    <AppShell active="jobs">
      <Link
        href="/jobs"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors hover:text-red"
      >
        <span aria-hidden="true">←</span> {j.back}
      </Link>

      <div className="fade-up grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* Header */}
          <section className="relative overflow-hidden rounded-2xl bg-black p-6 text-white sm:p-7">
            <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
            {job.field && isJobFieldKey(job.field) && (
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">{t.enums.jobField[job.field]}</span>
            )}
            <h1 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">{job.title}</h1>
            <p className="mt-2 text-white/70">{[job.companyNameRaw, job.location].filter(Boolean).join(" · ")}</p>
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <GermanBadge requirement={job.germanRequirement} needed={match.germanNeeded} myLevel={profile.germanLevel} t={j} />
              <FlagBadges remote={job.remote} visa={job.visaSponsorship} t={j} />
            </div>
            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {job.postedAt && (
                <div>
                  <dt className="text-xs text-white/50">{j.posted}</dt>
                  <dd className="font-semibold">{formatPosted(job.postedAt.toISOString(), lang)}</dd>
                </div>
              )}
              {salary && (
                <div>
                  <dt className="text-xs text-white/50">{j.salary}</dt>
                  <dd className="font-semibold">{salary}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* Description */}
          <section className={`${cardClass} p-6`}>
            <h2 className="text-base font-bold">{j.descriptionTitle}</h2>
            <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-soft">{job.rawDescription}</div>
          </section>
        </div>

        {/* Sidebar: match + actions */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
          <JobAiRating
            jobId={job.id}
            initialRating={aiRating}
            t={{
              aiBadge: j.aiBadge,
              aiRatingTitle: j.aiRatingTitle,
              aiRating: j.aiRating,
              aiUnavailable: j.aiUnavailable,
              aiLimit: j.aiLimit,
              aiRetry: j.aiRetry,
              partSkills: j.partSkills,
              partLanguage: j.partLanguage,
              partExperience: j.partExperience,
              partLocationVisa: j.partLocationVisa,
              matchedSkills: j.matchedSkills,
              missingSkills: j.missingSkills,
            }}
          />

          <section className={`${cardClass} p-6`}>
            <div className="flex items-center gap-4">
              <span className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl ${scoreClass(match.score)}`}>
                <span className="font-heading text-2xl font-bold leading-none">{match.score}</span>
                <span className="text-[9px] font-bold uppercase tracking-wide opacity-70">%</span>
              </span>
              <h2 className="text-base font-bold">{j.quickCheckTitle}</h2>
            </div>
            <ul className="mt-5 flex flex-col gap-3">
              {parts.map((p) => (
                <li key={p.label}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">{p.label}</span>
                    <span className="text-ink-faint">
                      {p.value}/{p.max}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
                    <div
                      className={`h-full rounded-full ${p.value / p.max >= 0.6 ? "bg-black" : "bg-red"}`}
                      style={{ width: `${(p.value / p.max) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            {!aiRating && (
              <>
                <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-ink-faint">{j.matchedSkills}</h3>
                {match.matchedSkills.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {match.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full bg-black px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        <IconCheck size={11} strokeWidth={3} className="text-gold" />
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-ink-faint">{j.noSkillsFound}</p>
                )}

                {match.missingSkills.length > 0 && (
                  <>
                    <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-ink-faint">{j.missingSkills}</h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {match.missingSkills.map((s) => (
                        <span key={s} className="rounded-full border border-border bg-ground px-2.5 py-1 text-xs font-medium text-ink-soft">
                          {s}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </section>

          <section className={`${cardClass} flex flex-col gap-3 p-5`}>
            {postingUrl && (
              <a href={postingUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("goldGlow", "w-full py-3")}>
                {j.toPosting}
                <IconArrowRight size={18} />
              </a>
            )}
            <JobPracticeStart
              target={{ type: "JOB_FOCUSED", jobPostingId: job.id }}
              defaultLanguage={defaultPracticeLanguage}
              t={{
                practiceTitle: j.practiceTitle,
                practiceSub: j.practiceSub,
                practiceLanguage: j.practiceLanguage,
                practiceDifficulty: j.practiceDifficulty,
                practiceStart: j.practiceStart,
                practiceStarting: j.practiceStarting,
                practiceError: j.practiceError,
                languages: t.enums.language,
                difficulties: t.enums.difficulty,
              }}
            />
            <p className="text-xs text-ink-faint">
              {j.sourceNote.split("{source}")[0]}
              {source.home ? (
                <a
                  href={source.home}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-ink underline decoration-gold underline-offset-2"
                >
                  {source.name}
                </a>
              ) : (
                source.name
              )}
              {j.sourceNote.split("{source}")[1]}
            </p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
