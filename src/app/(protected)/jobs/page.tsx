import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { getRankedJobs, SOURCE_INFO } from "@/lib/jobs/listing";
import { isJobFieldKey } from "@/lib/jobs/fields";
import { AppShell, PageHeader } from "@/components/AppShell";
import { GermanBadge, FlagBadges, scoreClass, formatPosted } from "@/components/JobBadges";
import { buttonClass, cardBoldClass, cardClass, inputClass } from "@/components/ui/styles";
import { IconArrowRight, IconBriefcase } from "@/components/ui/Icons";

const PAGE = 30;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ field?: string; city?: string; remote?: string; visa?: string; german?: string; show?: string }>;
}) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, include: { experiences: true, skills: true } });
  if (!profile) redirect("/login");

  const sp = await searchParams;
  const show = Math.min(Math.max(Number.parseInt(sp.show ?? "", 10) || PAGE, PAGE), 300);
  const filters = { field: sp.field, city: sp.city, remote: sp.remote === "1", visa: sp.visa === "1", germanFit: sp.german === "1" };

  const [{ lang, t }, result] = await Promise.all([getDictionary(), getRankedJobs(profile, filters, show)]);
  const j = t.jobs;
  const myFields = profile.jobFields.filter(isJobFieldKey);
  const filtered = Boolean(sp.city || filters.remote || filters.visa || filters.germanFit || (sp.field && myFields.length > 1));
  const lastSync = result.lastSync
    ? new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" }).format(
        new Date(result.lastSync),
      )
    : null;

  const moreParams = new URLSearchParams(Object.entries({ ...sp, show: String(show + PAGE) }).filter(([, v]) => v) as [string, string][]);

  return (
    <AppShell active="jobs">
      <div className="fade-up">
        <PageHeader eyebrow={`05 — ${t.nav.sectionMain}`} title={j.title} subtitle={j.subtitle} />

        {myFields.length === 0 ? (
          <div className={`${cardBoldClass} flex flex-col items-start gap-3 p-7`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold text-black">
              <IconBriefcase size={22} />
            </span>
            <h2 className="text-lg font-bold">{j.chooseFieldTitle}</h2>
            <p className="max-w-lg text-sm text-ink-soft">{j.chooseFieldText}</p>
            <Link href="/profile#jobs" className={buttonClass("goldGlow", "mt-1")}>
              {j.chooseFieldCta}
              <IconArrowRight size={18} />
            </Link>
          </div>
        ) : (
          <>
            {/* Filters: one row above the results, plain GET form */}
            <form method="get" className={`${cardClass} mb-5 flex flex-wrap items-end gap-3 p-4`}>
              {myFields.length > 1 && (
                <label className="flex flex-col gap-1 text-xs font-semibold text-ink-soft">
                  {j.filterField}
                  <select name="field" defaultValue={sp.field ?? ""} className={`${inputClass} w-48 py-2`}>
                    <option value="">{j.filterAllFields}</option>
                    {myFields.map((f) => (
                      <option key={f} value={f}>
                        {t.enums.jobField[f]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex flex-col gap-1 text-xs font-semibold text-ink-soft">
                {j.filterCity}
                <input name="city" defaultValue={sp.city ?? ""} placeholder={j.filterCityPlaceholder} className={`${inputClass} w-44 py-2`} />
              </label>
              {(
                [
                  ["remote", j.filterRemote, filters.remote],
                  ["visa", j.filterVisa, filters.visa],
                  ["german", j.filterGermanFit, filters.germanFit],
                ] as const
              ).map(([name, label, checked]) => (
                <label key={name} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
                  <input type="checkbox" name={name} value="1" defaultChecked={checked} className="h-4 w-4 accent-[var(--red)]" />
                  {label}
                </label>
              ))}
              <button type="submit" className={buttonClass("dark", "py-2")}>
                {j.filterApply}
              </button>
            </form>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold">
                {j.resultCount.replace("{n}", String(result.total))} · {myFields.map((f) => t.enums.jobField[f]).join(", ")}
              </span>
              <span className="text-xs text-ink-faint">
                {j.updatedDaily}
                {lastSync ? ` · ${j.lastUpdate} ${lastSync}` : ""}
              </span>
            </div>

            {result.items.length === 0 ? (
              <div className={`${cardBoldClass} p-8 text-sm text-ink-soft`}>{filtered ? j.emptyFiltered : j.empty}</div>
            ) : (
              <ol className="flex flex-col gap-3">
                {result.items.map((job) => (
                  <li key={job.id}>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="group flex gap-4 rounded-xl border-2 border-black bg-card p-4 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--black)] sm:p-5"
                    >
                      <span
                        className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl ${scoreClass(job.match.score)}`}
                        title={j.match}
                      >
                        <span className="font-heading text-xl font-bold leading-none">{job.match.score}</span>
                        <span className="text-[9px] font-bold uppercase tracking-wide opacity-70">%</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-snug group-hover:text-red">{job.title}</span>
                        <span className="mt-0.5 block text-sm text-ink-soft">
                          {[job.company, job.location, formatPosted(job.postedAt, lang)].filter(Boolean).join(" · ")}
                        </span>
                        <span className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          <GermanBadge requirement={job.germanRequirement} needed={job.match.germanNeeded} myLevel={profile.germanLevel} t={j} />
                          <FlagBadges remote={job.remote} visa={job.visaSponsorship} t={j} />
                          {job.match.matchedSkills.slice(0, 3).map((s) => (
                            <span key={s} className="rounded-full bg-black px-2.5 py-1 text-[11px] font-semibold text-white">
                              {s}
                            </span>
                          ))}
                          <span className="ml-auto text-[11px] text-ink-faint">
                            {j.via} {SOURCE_INFO[job.source ?? ""]?.name ?? job.source}
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}

            {result.total > show && (
              <div className="mt-6 flex justify-center">
                <Link href={`/jobs?${moreParams}`} scroll={false} className={buttonClass("secondary")}>
                  {j.showMore}
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
