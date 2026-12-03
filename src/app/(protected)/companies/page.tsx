import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { AppShell, PageHeader } from "@/components/AppShell";
import { COMPANY_GUIDES, type IndustryKey } from "@/lib/companies/guides";
import { CompanyGermanBadge } from "@/components/CompanyGermanBadge";
import { IconArrowRight } from "@/components/ui/Icons";

const INDUSTRIES: IndustryKey[] = ["automotive", "technology", "software", "finance", "pharma", "consumer", "logistics"];

export default async function CompaniesPage({ searchParams }: { searchParams: Promise<{ industry?: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");
  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) redirect("/login");

  const { lang, t } = await getDictionary();
  const c = t.companies;
  const { industry } = await searchParams;
  const active = INDUSTRIES.find((i) => i === industry) ?? null;
  // Grouped by industry (in filter order), alphabetical within.
  const guides = (active ? COMPANY_GUIDES.filter((g) => g.industry === active) : [...COMPANY_GUIDES]).sort(
    (a, b) => INDUSTRIES.indexOf(a.industry) - INDUSTRIES.indexOf(b.industry) || a.name.localeCompare(b.name, "de"),
  );

  // Latest rated practice per company, so the grid shows where the candidate already stands.
  const practised = await prisma.interview.findMany({
    // Running or finished interviews only (cancelled ones don't count as "practised").
    where: { profileId: profile.id, type: "COMPANY_FOCUSED", company: { isNot: null }, status: { in: ["IN_PROGRESS", "COMPLETE"] } },
    orderBy: { startedAt: "desc" },
    select: { company: { select: { slug: true } }, feedback: { select: { levelScore: true } } },
    take: 100,
  });
  const lastScore = new Map<string, number | null>();
  for (const p of practised) {
    const slug = p.company!.slug;
    if (!lastScore.has(slug) || (lastScore.get(slug) === null && p.feedback?.levelScore != null)) {
      lastScore.set(slug, p.feedback?.levelScore ?? null);
    }
  }

  const chip = (selected: boolean) =>
    `rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
      selected ? "border-black bg-black text-white" : "border-border bg-card text-ink hover:border-ink/40"
    }`;

  return (
    <AppShell active="companies">
      <div className="fade-up">
        <PageHeader eyebrow={`06 — ${t.nav.sectionMain}`} title={c.title} subtitle={c.subtitle} />

        <nav className="mb-6 flex flex-wrap gap-2" aria-label={c.title}>
          <Link href="/companies" className={chip(!active)} aria-current={!active ? "page" : undefined}>
            {c.filterAll}
          </Link>
          {INDUSTRIES.map((i) => (
            <Link key={i} href={`/companies?industry=${i}`} className={chip(active === i)} aria-current={active === i ? "page" : undefined}>
              {c.industries[i]}
            </Link>
          ))}
        </nav>

        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {guides.map((g) => {
            const score = lastScore.get(g.slug);
            return (
              <li key={g.slug}>
                <Link
                  href={`/companies/${g.slug}`}
                  className="card-hard group flex h-full flex-col gap-4 rounded-md bg-card p-5 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-black font-heading text-[15px] font-bold tracking-tight text-gold"
                      aria-hidden="true"
                    >
                      {g.mark}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold leading-tight">{g.name}</h2>
                      <p className="text-xs text-ink-faint">
                        {c.industries[g.industry]} · {g.headquarters}
                      </p>
                    </div>
                    {score !== undefined && (
                      <span className="shrink-0 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-black">
                        {score !== null ? c.lastScore.replace("{score}", String(score)) : c.practised}
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-3 text-sm text-ink-soft">{g.about[0].text[lang]}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                    <CompanyGermanBadge badge={g.german.badge} label={c.germanBadges[g.german.badge]} />
                    <span className="flex items-center gap-1 whitespace-nowrap text-sm font-bold text-red group-hover:text-red-dark">
                      {c.openGuide}
                      <IconArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-sm text-ink-faint">{c.moreSoon}</p>
      </div>
    </AppShell>
  );
}
