import Link from "next/link";
import { Sidebar, NAV_ITEMS } from "@/components/Sidebar";
import { LanguageToggle } from "@/components/LanguageToggle";
import { LogoutButton } from "@/components/LogoutButton";
import { Brand } from "@/components/Brand";
import { getDictionary } from "@/lib/i18n/getUiLanguage";

export async function AppShell({
  active,
  children,
}: {
  active: "dashboard" | "profile" | "interview" | "cv" | "history" | "jobs" | "companies" | "progress" | "prep";
  children: React.ReactNode;
}) {
  const { lang, t } = await getDictionary();

  return (
    <div className="flex min-h-screen w-full bg-ground">
      <Sidebar nav={t.nav} active={active} logoutLabel={t.dashboard.logout} brandTagline={t.brand.tagline} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header + nav (sidebar is hidden below md) */}
        <div className="bg-black text-white md:hidden">
          <div className="flag-stripe-dark h-1 w-full" aria-hidden="true" />
          <div className="flex items-center justify-between px-4 py-3">
            <Brand tone="dark" href="/dashboard" />
            <LanguageToggle current={lang} tone="dark" />
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3" aria-label={t.nav.sectionMain}>
            {NAV_ITEMS.map(({ key, href, Icon }) => (
              <Link
                key={key}
                href={href}
                aria-current={active === key ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active === key ? "bg-red text-white" : "text-white/70 hover:bg-white/10"
                }`}
              >
                <Icon size={16} />
                {t.nav[key]}
              </Link>
            ))}
            <div className="shrink-0">
              <LogoutButton label={t.dashboard.logout} />
            </div>
          </nav>
        </div>

        <header className="hidden items-center justify-end gap-4 px-10 pt-6 md:flex">
          <LanguageToggle current={lang} />
        </header>

        <main className="w-full max-w-6xl flex-1 px-4 pb-14 pt-6 sm:px-6 md:px-10 md:pt-4">{children}</main>
      </div>
    </div>
  );
}

/** Consistent page title block used by every app page. */
export function PageHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-7">
      {eyebrow && (
        <span className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-red">
          <span className="flag-stripe h-1.5 w-6 rounded-full" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h1 className="display-heavy text-[clamp(2rem,4.2vw,3.25rem)] text-ink">
        {title}
        <span className="text-red">.</span>
      </h1>
      <div className="mt-4 h-1.5 w-28 bg-black" aria-hidden="true" />
      {subtitle && <p className="mt-4 max-w-2xl text-sm text-ink-soft">{subtitle}</p>}
    </div>
  );
}
