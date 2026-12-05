import Link from "next/link";

export const BRAND_NAME = "NordStern";

/**
 * Logo: the tricolour mark with a four-point "guiding star" on top, plus the
 * wordmark "Nord·Stern" ("Stern" in red on light surfaces, gold on dark).
 * `tagline` (e.g. "Your Guide to Working in Germany") is shown under the name from the sm breakpoint up.
 */
export function Brand({
  tone = "light",
  href = "/",
  size = "md",
  tagline,
}: {
  tone?: "light" | "dark";
  href?: string;
  size?: "md" | "lg";
  tagline?: string;
}) {
  const big = size === "lg";
  const dark = tone === "dark";
  return (
    <Link href={href} className="group flex items-center gap-2.5" aria-label={BRAND_NAME}>
      <span
        className={`relative flex shrink-0 flex-col overflow-hidden rounded-md ring-1 ${dark ? "ring-white/15" : "ring-black/10"} ${big ? "h-9 w-9" : "h-7 w-7"}`}
        aria-hidden="true"
      >
        <span className="flex-1 bg-black" />
        <span className="flex-1 bg-red" />
        <span className="flex-1 bg-gold" />
        <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto h-[62%] w-[62%]" aria-hidden="true">
          <path d="M12 1.5 14.2 9.8 22.5 12 14.2 14.2 12 22.5 9.8 14.2 1.5 12 9.8 9.8Z" fill="#fff" stroke="#0b0b0b" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-heading font-bold tracking-tight ${dark ? "text-white" : "text-ink"} ${big ? "text-2xl" : "text-lg"}`}>
          Nord<span className={dark ? "text-gold" : "text-red"}>Stern</span>
        </span>
        {tagline && (
          <span className={`mt-1 hidden text-[10px] font-semibold uppercase leading-snug tracking-[0.16em] sm:block ${dark ? "text-white/55" : "text-ink-faint"}`}>{tagline}</span>
        )}
      </span>
    </Link>
  );
}

export function FlagStripe({ className = "h-1", onDark = false }: { className?: string; onDark?: boolean }) {
  return <div className={`${onDark ? "flag-stripe-dark" : "flag-stripe"} w-full ${className}`} aria-hidden="true" />;
}
