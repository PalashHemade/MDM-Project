import Link from "next/link";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Brand, FlagStripe } from "@/components/Brand";
import { buttonClass } from "@/components/ui/styles";
import { IconChat, IconFile, IconLanguage, IconBuilding, IconArrowRight, IconSparkle } from "@/components/ui/Icons";

export default async function LandingPage() {
  const { lang, t } = await getDictionary();
  const l = t.landing;

  const features = [
    { Icon: IconChat, title: l.f1Title, sub: l.f1Sub, accent: "bg-red text-white" },
    { Icon: IconFile, title: l.f2Title, sub: l.f2Sub, accent: "bg-black text-gold" },
    { Icon: IconLanguage, title: l.f3Title, sub: l.f3Sub, accent: "bg-gold text-black" },
    { Icon: IconBuilding, title: l.f4Title, sub: l.f4Sub, accent: "bg-red text-white" },
  ];
  const steps = [
    { title: l.s1Title, sub: l.s1Sub, color: "bg-black text-white" },
    { title: l.s2Title, sub: l.s2Sub, color: "bg-red text-white" },
    { title: l.s3Title, sub: l.s3Sub, color: "bg-gold text-black" },
  ];
  const stats = [
    { value: "100", label: l.statQuestions },
    { value: "2", label: l.statLanguages },
    { value: "20+", label: l.statCategories },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-ground">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-black text-white">
        <FlagStripe className="h-1.5" onDark />
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-24 top-24 h-72 w-72 rounded-full bg-red/25 blur-3xl" aria-hidden="true" />
        <div className="absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />

        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Brand tone="dark" />
          <div className="flex items-center gap-3">
            <LanguageToggle current={lang} tone="dark" />
            <Link href="/login" className="hidden text-sm font-semibold text-white/80 transition-colors hover:text-gold sm:block">
              {l.logIn}
            </Link>
          </div>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28 lg:pt-16">
          <div className="fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
              <IconSparkle size={14} />
              {l.badge}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-[3.4rem]">
              {l.tagline.split(". ").map((part, i, arr) => (
                <span key={i} className={i === arr.length - 1 ? "text-gold" : undefined}>
                  {part}
                  {i < arr.length - 1 ? ". " : ""}
                </span>
              ))}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{l.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className={buttonClass("primary", "px-6 py-3 text-base")}>
                {l.createAccount}
                <IconArrowRight size={18} />
              </Link>
              <Link href="/login" className={buttonClass("onDark", "px-6 py-3 text-base")}>
                {l.logIn}
              </Link>
            </div>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-heading text-3xl font-bold text-white">{s.value}</dd>
                  <dd className="text-xs font-medium uppercase tracking-wider text-white/50">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Preview of an adaptive follow-up */}
          <div className="fade-up relative" aria-hidden="true">
            <div className="rounded-2xl border border-white/10 bg-black-soft/90 p-5 shadow-2xl shadow-black/50 backdrop-blur">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-black">HR</span>
                  <span className="text-sm font-semibold">{t.interview.interviewer}</span>
                </div>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/50">
                  <span className="h-2 w-2 rounded-full bg-red" /> LIVE
                </span>
              </div>
              <div className="flex flex-col gap-3 text-sm">
                <p className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-white/10 px-4 py-3">{l.previewQuestion}</p>
                <p className="max-w-[85%] self-end rounded-2xl rounded-tr-sm bg-red px-4 py-3 text-white">{l.previewAnswer}</p>
                <p className="max-w-[85%] self-start rounded-2xl rounded-tl-sm border border-gold/40 bg-gold/10 px-4 py-3 text-gold">
                  {l.previewFollowUp}
                </p>
              </div>
            </div>
            <div className="flag-stripe-dark-v absolute -right-3 top-8 hidden h-28 w-1.5 rounded-full lg:block" />
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="mb-10 max-w-2xl">
          <span className="flag-stripe mb-4 block h-1.5 w-12 rounded-full" aria-hidden="true" />
          <h2 className="text-3xl font-bold">{l.featuresTitle}</h2>
          <p className="mt-2 text-ink-soft">{l.featuresSub}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ Icon, title, sub, accent }) => (
            <div
              key={title}
              className="group rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-lg"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
                <Icon size={22} />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Steps ---------- */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-center text-3xl font-bold">{l.stepsTitle}</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex flex-col items-center text-center">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl font-heading text-xl font-bold ${s.color}`}>
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-ink-soft">{s.sub}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-black px-8 py-14 text-center text-white sm:px-14">
          <div className="hero-grid absolute inset-0" aria-hidden="true" />
          <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
          <div className="relative">
            <h2 className="text-3xl font-bold sm:text-4xl">{l.ctaTitle}</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/70">{l.ctaSub}</p>
            <Link href="/signup" className={buttonClass("gold", "mt-8 px-7 py-3 text-base")}>
              {l.createAccount}
              <IconArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-auto bg-black text-white/60">
        <FlagStripe className="h-1" onDark />
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm sm:flex-row">
          <Brand tone="dark" />
          <span>{l.footer}</span>
        </div>
      </footer>
    </div>
  );
}
