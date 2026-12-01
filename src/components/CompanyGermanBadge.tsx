import type { GermanBadge } from "@/lib/companies/guides";

const STYLES: Record<GermanBadge, string> = {
  required: "bg-red text-white",
  jobAd: "bg-gold text-black",
  englishOk: "bg-black text-gold",
  notStated: "border border-border bg-ground text-ink-soft",
};

/** How the company's own pages describe German for jobs in Germany. */
export function CompanyGermanBadge({ badge, label }: { badge: GermanBadge; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${STYLES[badge]}`}>
      <span className="flex h-2.5 w-3.5 shrink-0 flex-col overflow-hidden rounded-[2px] ring-1 ring-black/20" aria-hidden="true">
        <span className="flex-1 bg-black" />
        <span className="flex-1 bg-[#dd0000]" />
        <span className="flex-1 bg-[#ffce00]" />
      </span>
      {label}
    </span>
  );
}
