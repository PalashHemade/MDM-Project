import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { computeProfileCompleteness } from "@/lib/profileCompleteness";
import { AppShell } from "@/components/AppShell";
import { buttonClass, cardBoldClass, cardClass } from "@/components/ui/styles";
import { BauhausShapes } from "@/components/Decor";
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

export default async function DashboardPage() {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  if (!profile) redirect("/login");

  const { t } = await getDictionary();
  const d = t.dashboard;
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

          <div className={`${cardClass} relative overflow-hidden border-dashed p-5`}>
            <div className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-ink-soft">{d.scoresTitle}</span>
              <IconChart size={18} className="text-ink-faint" />
            </div>
            <span className="mt-3 block font-heading text-2xl font-bold text-ink-faint">{d.noDataYet}</span>
            <span className="mt-2 block text-xs text-ink-faint">{d.scoresSoon}</span>
          </div>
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
