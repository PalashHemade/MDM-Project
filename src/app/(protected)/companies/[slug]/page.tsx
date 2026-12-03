import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell } from "@/components/AppShell";
import { CompanyGermanBadge } from "@/components/CompanyGermanBadge";
import { JobPracticeStart } from "@/components/JobPracticeStart";
import { cardBoldClass, cardClass } from "@/components/ui/styles";
import { IconCheck, IconSparkle } from "@/components/ui/Icons";
import { getCompanyGuide, type Fact, type CompanyGuide } from "@/lib/companies/guides";
import type { UiLanguage } from "@/lib/i18n/dictionaries";
import { prisma } from "@/lib/prisma";
import { defaultRoleFor } from "@/lib/interview/role";

function SectionTitle({ children, accent = "bg-black" }: { children: React.ReactNode; accent?: string }) {
  return (
    <h2 className="flex items-center gap-2.5 text-base font-bold">
      <span className={`h-4 w-1.5 rounded-sm ${accent}`} aria-hidden="true" />
      {children}
    </h2>
  );
}

/** A fact with its official source number, or labelled as NordStern advice. */
function FactText({ fact, lang, guide, adviceLabel }: { fact: Fact; lang: UiLanguage; guide: CompanyGuide; adviceLabel: string }) {
  return (
    <>
      {fact.text[lang]}
      {fact.src !== undefined ? (
        <a
          href={guide.sources[fact.src].url}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-1 align-super text-[10px] font-bold text-red hover:text-red-dark"
          title={guide.sources[fact.src].title}
        >
          [{fact.src + 1}]
        </a>
      ) : (
        <span className="ml-1.5 inline-block rounded bg-gold-tint px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-ink ring-1 ring-gold-dark/40">
          {adviceLabel}
        </span>
      )}
    </>
  );
}

export default async function CompanyGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const { slug } = await params;
  const guide = getCompanyGuide(slug);
  if (!guide) notFound();

  const { lang, t } = await getDictionary();
  const c = t.companies;
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) redirect("/login");
  const defaultRole = await defaultRoleFor(profile.id, t.enums.jobField);
  const j = t.jobs;
  const checked = new Date(guide.checkedAt).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const fact = (f: Fact) => <FactText fact={f} lang={lang} guide={guide} adviceLabel={c.adviceLabel} />;

  return (
    <AppShell active="companies">
      <Link href="/companies" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors hover:text-red">
        <span aria-hidden="true">←</span> {c.back}
      </Link>

      <div className="fade-up grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* Header */}
          <section className="relative overflow-hidden rounded-2xl bg-black p-6 text-white sm:p-7">
            <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gold font-heading text-xl font-bold tracking-tight text-black" aria-hidden="true">
                {guide.mark}
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">{c.industries[guide.industry]}</span>
                <h1 className="display-heavy text-[clamp(1.8rem,3.5vw,2.6rem)] leading-tight">{guide.name}</h1>
                <p className="text-sm text-white/60">
                  {c.headquarters}: {guide.headquarters}
                </p>
              </div>
            </div>
            <ul className="mt-5 flex flex-col gap-2 text-white/80">
              {guide.about.map((f, i) => (
                <li key={i} className="text-sm leading-relaxed">
                  {fact(f)}
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <CompanyGermanBadge badge={guide.german.badge} label={c.germanBadges[guide.german.badge]} />
            </div>
          </section>

          {/* What they look for */}
          <section className={`${cardBoldClass} p-6`}>
            <SectionTitle accent="bg-gold">{c.lookForTitle}</SectionTitle>
            <ul className="mt-4 flex flex-col gap-3">
              {guide.lookFor.map((f, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-black">
                    <IconCheck size={12} strokeWidth={3} />
                  </span>
                  <span>{fact(f)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Process */}
          <section className={`${cardClass} p-6`}>
            <SectionTitle accent="bg-red">{c.processTitle}</SectionTitle>
            <ol className="mt-5 flex flex-col">
              {guide.process.map((p, i) => (
                <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < guide.process.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 bg-border" aria-hidden="true" />}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-sm font-bold text-gold">{i + 1}</span>
                  <div className="pt-1">
                    <p className="text-sm font-bold">
                      {p.step[lang]}
                      {p.src !== undefined && (
                        <a
                          href={guide.sources[p.src].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-1 align-super text-[10px] font-bold text-red hover:text-red-dark"
                          title={guide.sources[p.src].title}
                        >
                          [{p.src + 1}]
                        </a>
                      )}
                    </p>
                    {p.detail && <p className="text-sm text-ink-soft">{p.detail[lang]}</p>}
                  </div>
                </li>
              ))}
            </ol>
            {guide.processNote && <p className="mt-4 border-t border-border pt-3 text-xs text-ink-faint">{fact(guide.processNote)}</p>}
          </section>

          {/* German + application tips */}
          <div className="grid gap-5 md:grid-cols-2">
            <section className={`${cardClass} p-6`}>
              <SectionTitle accent="bg-red">{c.germanTitle}</SectionTitle>
              <div className="mt-3">
                <CompanyGermanBadge badge={guide.german.badge} label={c.germanBadges[guide.german.badge]} />
              </div>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-ink-soft">
                {guide.german.facts.map((f, i) => (
                  <li key={i}>{fact(f)}</li>
                ))}
              </ul>
            </section>
            <section className={`${cardClass} p-6`}>
              <SectionTitle>{c.tipsTitle}</SectionTitle>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-ink-soft">
                {guide.applicationTips.map((f, i) => (
                  <li key={i}>{fact(f)}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Opening phrases */}
          <section className="relative overflow-hidden rounded-2xl bg-black p-6 text-white">
            <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1" aria-hidden="true" />
            <h2 className="flex items-center gap-2 text-base font-bold">
              <IconSparkle size={18} className="text-gold" />
              {c.phrasesTitle}
            </h2>
            <p className="mt-1 text-xs text-white/50">{c.phrasesHint}</p>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {guide.phrases.map((p, i) => (
                <li key={i} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-semibold" lang="de">
                    „{p.de}“
                  </p>
                  {lang === "en" && <p className="mt-1 text-xs text-white/55">{p.en}</p>}
                </li>
              ))}
            </ul>
          </section>

          {/* Practice questions */}
          <section className={`${cardClass} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionTitle accent="bg-gold">{c.questionsTitle}</SectionTitle>
              <span className="rounded-full bg-ground px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-soft ring-1 ring-border">
                {c.questionsBadge}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-faint">{c.questionsNote}</p>
            <ol className="mt-4 flex flex-col gap-2">
              {guide.questions.map((q, i) => (
                <li key={q.id} className="flex gap-3 rounded-lg px-2 py-2 text-sm odd:bg-ground/60">
                  <span className="w-6 shrink-0 font-heading font-bold text-ink-faint">{i + 1}.</span>
                  <span>
                    <span lang="de">{q.de}</span>
                    {lang === "en" && <span className="block text-xs text-ink-faint">{q.en}</span>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Sidebar: practise + sources */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
          <section className={`${cardClass} flex flex-col gap-3 p-5`}>
            <JobPracticeStart
              target={{ type: "COMPANY_FOCUSED", companySlug: guide.slug }}
              defaultLanguage={guide.german.badge === "englishOk" ? "EN" : "DE"}
              role={{ label: t.interviewSetup.roleLabel, placeholder: t.interviewSetup.rolePlaceholder, defaultValue: defaultRole }}
              t={{
                practiceTitle: c.practiceTitle.replace("{company}", guide.name),
                practiceSub: c.practiceSub,
                practiceLanguage: j.practiceLanguage,
                practiceDifficulty: j.practiceDifficulty,
                practiceStart: j.practiceStart,
                practiceStarting: j.practiceStarting,
                practiceError: j.practiceError,
                languages: t.enums.language,
                difficulties: t.enums.difficulty,
              }}
            />
          </section>

          <section className={`${cardClass} p-5`}>
            <h2 className="text-sm font-bold">{c.sourcesTitle}</h2>
            <ol className="mt-3 flex flex-col gap-2 text-xs">
              {guide.sources.map((s, i) => (
                <li key={s.url} className="flex gap-2">
                  <span className="font-bold text-red">[{i + 1}]</span>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-words text-ink-soft underline decoration-border underline-offset-2 hover:text-red">
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-ink-faint">{c.legend}</p>
            <p className="mt-2 text-xs font-semibold text-ink-soft">{c.checked.replace("{date}", checked)}</p>
            <p className="mt-2 text-xs text-ink-faint">{c.disclaimer}</p>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
