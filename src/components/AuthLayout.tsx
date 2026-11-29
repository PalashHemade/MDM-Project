import { Brand } from "@/components/Brand";
import { LanguageToggle } from "@/components/LanguageToggle";
import { IconCheck } from "@/components/ui/Icons";
import type { Dictionary, UiLanguage } from "@/lib/i18n/dictionaries";

export function AuthLayout({
  lang,
  t,
  title,
  subtitle,
  children,
}: {
  lang: UiLanguage;
  t: Dictionary["auth"];
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const points = [t.panelPoint1, t.panelPoint2, t.panelPoint3];

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-black text-white lg:flex lg:flex-col">
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-red/30 blur-3xl" aria-hidden="true" />
        <div className="flag-stripe-dark-v absolute inset-y-0 left-0 w-2" aria-hidden="true" />
        <div className="relative flex flex-1 flex-col justify-between p-12">
          <Brand tone="dark" size="lg" />
          <div className="max-w-md">
            <h2 className="text-4xl font-bold leading-tight">{t.panelTitle}</h2>
            <p className="mt-4 text-white/70">{t.panelSub}</p>
            <ul className="mt-8 flex flex-col gap-3">
              {points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-white/85">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-black">
                    <IconCheck size={14} strokeWidth={2.5} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-1.5 w-10 rounded-full bg-white/30" />
            <span className="h-1.5 w-10 rounded-full bg-red" />
            <span className="h-1.5 w-10 rounded-full bg-gold" />
          </div>
        </div>
      </aside>

      {/* Form side */}
      <main className="relative flex flex-col bg-ground">
        <div className="flag-stripe h-1 w-full lg:hidden" aria-hidden="true" />
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <div className="lg:invisible">
            <Brand />
          </div>
          <LanguageToggle current={lang} />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16 sm:px-10">
          <div className="fade-up w-full max-w-sm">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="mt-2 text-sm text-ink-soft">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
