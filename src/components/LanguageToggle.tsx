"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { UiLanguage } from "@/lib/i18n/dictionaries";

export function LanguageToggle({ current, tone = "light" }: { current: UiLanguage; tone?: "light" | "dark" }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function setLang(lang: UiLanguage) {
    if (lang === current) return;
    fetch("/api/ui-language", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lang }),
    })
      .then((res) => {
        if (res.ok) startTransition(() => router.refresh());
      })
      .catch(() => {
        // Network failure: the toggle simply stays on the current language.
      });
  }

  const dark = tone === "dark";
  const wrap = dark ? "bg-white/10 ring-1 ring-white/15" : "bg-card ring-1 ring-border";
  const pill =
    "cursor-pointer rounded-full px-3.5 py-1 text-xs font-bold tracking-wide transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
  const active = dark ? "bg-gold text-black" : "bg-black text-white";
  const inactive = dark ? "text-white/70 hover:text-white" : "text-ink-soft hover:text-ink";

  return (
    <div className={`flex items-center gap-0.5 rounded-full p-1 ${wrap}`} aria-busy={isPending} role="group" aria-label="Language">
      {(["de", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          onClick={() => setLang(lang)}
          aria-pressed={current === lang}
          className={`${pill} ${current === lang ? active : inactive}`}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
