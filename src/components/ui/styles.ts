// Shared class strings so forms and cards look identical everywhere.

export const inputClass =
  "w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint transition-colors duration-150 hover:border-ink/30 focus:border-black focus:outline-none focus:ring-2 focus:ring-gold/70";

export const labelClass = "mb-1.5 block text-[13px] font-semibold text-ink";

export const cardClass = "rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

/** Primary action areas: black border + hard offset shadow (Bauhaus). */
export const cardBoldClass = "card-hard rounded-md bg-card";

export type ButtonVariant = "primary" | "dark" | "gold" | "goldGlow" | "secondary" | "ghost" | "danger" | "onDark";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-red text-white hover:bg-red-dark active:bg-red-deep",
  dark: "bg-black text-white hover:bg-black-soft active:bg-black-line",
  gold: "bg-gold text-black hover:bg-gold-dark",
  goldGlow: "bg-gold-gradient text-black shadow-[0_8px_24px_-6px_rgba(255,190,0,0.55)] hover:shadow-[0_10px_28px_-6px_rgba(255,190,0,0.7)]",
  secondary: "border border-border bg-card text-ink hover:border-ink/40 hover:bg-ground",
  ghost: "text-ink-soft hover:bg-ground hover:text-ink",
  danger: "text-red hover:bg-red-tint",
  onDark: "border border-white/25 bg-white/5 text-white hover:border-gold hover:text-gold",
};

export function buttonClass(variant: ButtonVariant = "primary", extra = "") {
  return `${buttonBase} ${buttonVariants[variant]} ${extra}`;
}
