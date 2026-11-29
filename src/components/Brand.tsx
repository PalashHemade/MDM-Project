import Link from "next/link";

/** Logo mark: the tricolour as three stacked bars, plus the wordmark. */
export function Brand({ tone = "light", href = "/", size = "md" }: { tone?: "light" | "dark"; href?: string; size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <Link href={href} className="group flex items-center gap-2.5" aria-label="Einstieg">
      <span
        className={`flex flex-col overflow-hidden rounded-md ring-1 ${tone === "dark" ? "ring-white/15" : "ring-black/10"} ${big ? "h-9 w-9" : "h-7 w-7"}`}
        aria-hidden="true"
      >
        <span className="flex-1 bg-black" />
        <span className="flex-1 bg-red" />
        <span className="flex-1 bg-gold" />
      </span>
      <span className={`font-heading font-bold tracking-tight ${tone === "dark" ? "text-white" : "text-ink"} ${big ? "text-2xl" : "text-lg"}`}>
        Einstieg
      </span>
    </Link>
  );
}

export function FlagStripe({ className = "h-1", onDark = false }: { className?: string; onDark?: boolean }) {
  return <div className={`${onDark ? "flag-stripe-dark" : "flag-stripe"} w-full ${className}`} aria-hidden="true" />;
}
