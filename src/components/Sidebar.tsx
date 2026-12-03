import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Brand } from "@/components/Brand";
import { LogoutButton } from "@/components/LogoutButton";
import {
  IconHome,
  IconUser,
  IconFile,
  IconChat,
  IconBriefcase,
  IconBuilding,
  IconBook,
  IconClock,
  IconLanguage,
  IconChart,
} from "@/components/ui/Icons";

type NavKey = keyof Dictionary["nav"];

export const NAV_ITEMS: { key: NavKey; href: string; Icon: typeof IconHome }[] = [
  { key: "dashboard", href: "/dashboard", Icon: IconHome },
  { key: "profile", href: "/profile", Icon: IconUser },
  { key: "cv", href: "/cv", Icon: IconFile },
  { key: "interview", href: "/interview/setup", Icon: IconChat },
  { key: "jobs", href: "/jobs", Icon: IconBriefcase },
  { key: "companies", href: "/companies", Icon: IconBuilding },
  { key: "progress", href: "/progress", Icon: IconChart },
  { key: "prep", href: "/practice", Icon: IconBook },
  { key: "history", href: "/history", Icon: IconClock },
];

const COMING_SOON: { key: NavKey; Icon: typeof IconHome }[] = [{ key: "german", Icon: IconLanguage }];

export function Sidebar({
  nav,
  active,
  logoutLabel,
  brandTagline,
}: {
  nav: Dictionary["nav"];
  active: string;
  logoutLabel: string;
  brandTagline: string;
}) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-black text-white md:flex">
      <div className="flag-stripe-dark h-1 w-full" aria-hidden="true" />
      <div className="px-5 pb-6 pt-6">
        <Brand tone="dark" href="/dashboard" tagline={brandTagline} />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3" aria-label={nav.sectionMain}>
        <span className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">{nav.sectionMain}</span>
        {NAV_ITEMS.map(({ key, href, Icon }, index) => {
          const isActive = active === key;
          return (
            <Link
              key={key}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isActive ? "bg-red text-white" : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              {isActive && <span className="absolute inset-y-1.5 -left-3 w-1 rounded-r bg-gold" aria-hidden="true" />}
              <Icon size={18} />
              <span className="flex-1">{nav[key]}</span>
              <span className={`font-mono text-[10px] font-semibold ${isActive ? "text-gold" : "text-white/30"}`}>
                {String(index + 1).padStart(2, "0")}
              </span>
            </Link>
          );
        })}

        <span className="mt-6 px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/40">{nav.sectionSoon}</span>
        {COMING_SOON.map(({ key, Icon }) => (
          <span
            key={key}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/35"
            title={nav.comingLater}
          >
            <Icon size={18} />
            <span className="flex-1">{nav[key]}</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gold/80">
              {nav.soon}
            </span>
          </span>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <LogoutButton label={logoutLabel} />
      </div>
    </aside>
  );
}
