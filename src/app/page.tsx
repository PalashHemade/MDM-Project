import Link from "next/link";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Brand, FlagStripe } from "@/components/Brand";
import { BauhausShapes, FlagTracks } from "@/components/Decor";
import { buttonClass } from "@/components/ui/styles";
import { IconChat, IconFile, IconLanguage, IconBuilding, IconArrowRight, IconSparkle, IconCheck } from "@/components/ui/Icons";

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
    { title: l.s1Title, sub: l.s1Sub, bar: "bg-black" },
    { title: l.s2Title, sub: l.s2Sub, bar: "bg-red" },
    { title: l.s3Title, sub: l.s3Sub, bar: "bg-gold" },
  ];
  const stats = [
    { value: "100", label: l.statQuestions },
    { value: "2", label: l.statLanguages },
    { value: "20+", label: l.statCategories },
  ];
  const trust = [l.trust1, l.trust2, l.trust3];

  return (
    <div className="flex min-h-screen flex-col bg-ground">
      {/* ================= Hero (black) ================= */}
      <section className="relative overflow-hidden bg-black text-white">
        <FlagStripe className="h-1.5" onDark />
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-red/20 blur-3xl" aria-hidden="true" />
        <div className="absolute -left-24 top-1/2 h-72 w-72 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />

        {/* Flag-colour tracks rising from the bottom-right corner */}
        <FlagTracks className="pointer-events-none absolute -bottom-2 right-0 h-64 w-auto max-w-[95%] sm:h-72 lg:h-[21rem]" />

        {/* Floating glass navigation */}
        <div className="relative mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <header className="glass flex items-center justify-between gap-4 rounded-2xl px-4 py-3 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7)] sm:px-6">
            <Brand tone="dark" tagline={t.brand.tagline} />
            <nav className="hidden items-center gap-7 text-sm font-semibold md:flex" aria-label="Main">
              <a href="#features" className="text-white/75 transition-colors hover:text-gold">
                {l.navFeatures}
              </a>
              <a href="#steps" className="text-white/75 transition-colors hover:text-gold">
                {l.navSteps}
              </a>
              <Link href="/login" className="text-white/75 transition-colors hover:text-gold">
                {l.logIn}
              </Link>
            </nav>
            <div className="flex items-center gap-3">
              <LanguageToggle current={lang} tone="dark" />
              <Link href="/signup" className={buttonClass("goldGlow", "hidden px-4 py-2 sm:inline-flex")}>
                {l.createAccount}
              </Link>
            </div>
          </header>
          <div className="mt-6 h-px w-full bg-white/15" aria-hidden="true" />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 pb-[17rem] pt-6 sm:pb-80 lg:pb-[22rem]">
          {/* Forum-style giant welcome word spanning the full width */}
          <p
            className="fade-up font-heading text-[clamp(4.2rem,15vw,11.5rem)] font-normal leading-[0.85] tracking-[-0.045em] text-gold"
            aria-hidden="true"
          >
            {l.welcome}
          </p>

          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="fade-up">
              <h1 className="max-w-2xl text-2xl font-medium leading-snug text-white sm:text-3xl">{l.tagline}</h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/65">{l.subtitle}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/signup" className={buttonClass("goldGlow", "px-6 py-3 text-base")}>
                  {l.createAccount}
                  <IconArrowRight size={18} />
                </Link>
                <Link href="/login" className={buttonClass("onDark", "px-6 py-3 text-base")}>
                  {l.logIn}
                </Link>
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                {trust.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm font-medium text-white/75">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gold text-gold">
                      <IconCheck size={11} strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Glass info card with live preview + stats */}
            <div className="fade-up">
              <div className="glass-strong rounded-3xl p-6 shadow-2xl shadow-black/70">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                    <IconSparkle size={12} />
                    {l.badge}
                  </span>
                  <span className="flag-stripe-dark h-2 w-12 -skew-x-12 rounded-sm" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-xl font-bold leading-tight sm:text-2xl">{l.cardTitle}</h2>

                <div className="mt-5 flex flex-col gap-2.5 text-sm" aria-hidden="true">
                  <p className="max-w-[88%] self-start rounded-2xl rounded-tl-sm bg-white/10 px-4 py-2.5">{l.previewQuestion}</p>
                  <p className="max-w-[88%] self-end rounded-2xl rounded-tr-sm bg-red px-4 py-2.5 text-white">{l.previewAnswer}</p>
                  <p className="max-w-[88%] self-start rounded-2xl rounded-tl-sm border border-gold/40 bg-gold/10 px-4 py-2.5 text-gold">
                    {l.previewFollowUp}
                  </p>
                </div>

                <dl className="mt-6 grid grid-cols-3 gap-2.5">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="flex flex-col-reverse rounded-xl border border-white/10 bg-black/40 px-2 py-3 text-center"
                    >
                      <dt className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white/50">{s.label}</dt>
                      <dd className="font-heading text-2xl font-bold text-gold">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= Features (Bauhaus paper) ================= */}
      <section id="features" className="scroll-mt-6 border-b-[6px] border-black">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
              <span className="text-red">01</span> — {l.navFeatures}
            </span>
            <h2 className="display-heavy mt-4 text-[clamp(2.2rem,5vw,3.6rem)]">
              {l.featuresTitle}
              <span className="text-red">.</span>
            </h2>
            <div className="mt-6 h-1.5 w-40 bg-black" aria-hidden="true" />
            <p className="mt-5 max-w-xl text-ink-soft">{l.featuresSub}</p>
          </div>
          <BauhausShapes className="hidden h-40 w-auto lg:block" />
        </div>
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 pb-20 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ Icon, title, sub, accent }) => (
            <div
              key={title}
              className="card-hard rounded-xl bg-card p-6 transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent}`}>
                <Icon size={22} />
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= Steps ================= */}
      <section id="steps" className="scroll-mt-6 bg-card">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
            <span className="text-red">02</span> — {l.navSteps}
          </span>
          <h2 className="display-heavy mt-4 max-w-3xl text-[clamp(2rem,4.5vw,3.2rem)]">
            {l.stepsTitle}
            <span className="text-red">.</span>
          </h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative border-t-[6px] border-black pt-6">
                <span className={`absolute -top-[6px] left-0 h-[6px] w-16 ${s.bar}`} aria-hidden="true" />
                <span className="display-heavy text-6xl text-ink/15">0{i + 1}</span>
                <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-ink-soft">{s.sub}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-black px-8 py-14 text-white sm:px-14">
          <div className="hero-grid absolute inset-0" aria-hidden="true" />
          <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
          <BauhausShapes onDark className="absolute -right-6 bottom-0 hidden h-44 w-auto opacity-90 md:block" />
          <div className="relative max-w-2xl">
            <h2 className="display-heavy text-[clamp(2rem,4.5vw,3.2rem)]">
              {l.ctaTitle.replace(/\.$/, "")}
              <span className="text-gold">.</span>
            </h2>
            <p className="mt-4 text-white/70">{l.ctaSub}</p>
            <Link href="/signup" className={buttonClass("goldGlow", "mt-8 px-7 py-3 text-base")}>
              {l.createAccount}
              <IconArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="mt-auto bg-black text-white/60">
        <FlagStripe className="h-1" onDark />
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm sm:flex-row">
          <Brand tone="dark" tagline={t.brand.tagline} />
          <span>{l.footer}</span>
        </div>
      </footer>
    </div>
  );
}
