import type { Dictionary } from "@/lib/i18n/dictionaries";
import { CEFR_ORDER, type Cefr } from "@/lib/jobs/parse";
import { IconGlobe, IconHome } from "@/components/ui/Icons";

/** Score chip colour: strong match black/gold, medium gold, weak neutral. */
export function scoreClass(score: number) {
  if (score >= 70) return "bg-black text-gold";
  if (score >= 50) return "bg-gold text-black";
  return "bg-border text-ink";
}

export function GermanBadge({
  requirement,
  needed,
  myLevel,
  t,
}: {
  requirement: string;
  needed: Cefr;
  myLevel: Cefr;
  t: Dictionary["jobs"];
}) {
  const tooHigh = CEFR_ORDER.indexOf(needed) > CEFR_ORDER.indexOf(myLevel);
  const label =
    requirement === "NOT_EXPLICIT" || needed === "NONE"
      ? t.germanNone
      : requirement === "PREFERRED"
        ? t.germanPreferred
        : t.germanLevel.replace("{level}", needed);
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
        tooHigh ? "bg-red-tint text-red-dark" : needed === "NONE" ? "bg-gold-tint text-ink" : "bg-ground text-ink-soft ring-1 ring-border"
      }`}
    >
      {label}
    </span>
  );
}

export function FlagBadges({ remote, visa, t }: { remote: boolean; visa: boolean; t: Dictionary["jobs"] }) {
  return (
    <>
      {remote && (
        <span className="inline-flex items-center gap-1 rounded-full bg-ground px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-border">
          <IconHome size={12} />
          {t.remote}
        </span>
      )}
      {visa && (
        <span className="inline-flex items-center gap-1 rounded-full bg-ground px-2.5 py-1 text-[11px] font-bold text-ink-soft ring-1 ring-border">
          <IconGlobe size={12} />
          {t.visa}
        </span>
      )}
    </>
  );
}

export function formatPosted(iso: string | null, lang: "de" | "en") {
  if (!iso) return null;
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
  return new Intl.RelativeTimeFormat(lang === "de" ? "de" : "en", { numeric: "auto" }).format(-days, "day");
}

export function formatSalary(min: number | null, max: number | null, lang: "de" | "en") {
  if (!min && !max) return null;
  const f = new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  return min && max ? `${f.format(min)} – ${f.format(max)}` : f.format((min ?? max)!);
}
