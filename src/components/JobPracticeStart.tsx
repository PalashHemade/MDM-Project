"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { IconArrowRight, IconChat } from "@/components/ui/Icons";

type Lang = "DE" | "EN";
type Difficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface JobPracticeText {
  practiceTitle: string;
  practiceSub: string;
  practiceLanguage: string;
  practiceDifficulty: string;
  practiceStart: string;
  practiceStarting: string;
  practiceError: string;
  languages: Record<Lang, string>;
  difficulties: Record<Difficulty, string>;
}

export type PracticeTarget = { type: "JOB_FOCUSED"; jobPostingId: string } | { type: "COMPANY_FOCUSED"; companySlug: string };

/** Starts a targeted practice interview: for one job posting (CV + job description) or one company guide. */
export function JobPracticeStart({
  target,
  defaultLanguage,
  t,
  role,
}: {
  target: PracticeTarget;
  defaultLanguage: Lang;
  t: JobPracticeText;
  /** Editable "Deine Rolle" field (company interviews); job interviews use the job title. */
  role?: { label: string; placeholder: string; defaultValue: string };
}) {
  const router = useRouter();
  const [roleText, setRoleText] = useState(role?.defaultValue ?? "");
  const [language, setLanguage] = useState<Lang>(defaultLanguage);
  const [difficulty, setDifficulty] = useState<Difficulty>("INTERMEDIATE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function start() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...target, language, difficulty, ...(role ? { targetRole: roleText.trim() } : {}) }),
      });
      if (res.status === 401) return router.push("/login");
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.interviewId) throw new Error();
      router.push(`/interview/${data.interviewId}`);
    } catch {
      setError(true);
      setLoading(false);
    }
  }

  const chip = (selected: boolean) =>
    `cursor-pointer rounded-full border-2 px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
      selected ? "border-black bg-black text-white" : "border-border bg-card text-ink hover:border-ink/40"
    }`;

  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-black bg-gold-tint/60 p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black text-gold">
          <IconChat size={16} />
        </span>
        <div>
          <p className="text-sm font-bold">{t.practiceTitle}</p>
          <p className="text-xs text-ink-soft">{t.practiceSub}</p>
        </div>
      </div>

      {role && (
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{role.label}</span>
          <input
            id="practice-role"
            type="text"
            value={roleText}
            maxLength={80}
            placeholder={role.placeholder}
            onChange={(e) => setRoleText(e.target.value)}
            className="w-full rounded-lg border-2 border-border bg-card px-3 py-2 text-base text-ink focus:border-black focus:outline-none focus:ring-2 focus:ring-gold/70"
          />
        </label>
      )}
      <div role="group" aria-label={t.practiceLanguage} className="flex flex-wrap items-center gap-1.5">
        <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{t.practiceLanguage}</span>
        {(["DE", "EN"] as const).map((l) => (
          <button key={l} type="button" aria-pressed={language === l} className={chip(language === l)} onClick={() => setLanguage(l)}>
            {t.languages[l]}
          </button>
        ))}
      </div>
      <div role="group" aria-label={t.practiceDifficulty} className="flex flex-wrap items-center gap-1.5">
        <span className="w-24 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{t.practiceDifficulty}</span>
        {(["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const).map((d) => (
          <button key={d} type="button" aria-pressed={difficulty === d} className={chip(difficulty === d)} onClick={() => setDifficulty(d)}>
            {t.difficulties[d]}
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-dark">
          {t.practiceError}
        </p>
      )}
      <Button type="button" variant="dark" onClick={start} disabled={loading} className="w-full py-2.5">
        {loading ? t.practiceStarting : t.practiceStart}
        {!loading && <IconArrowRight size={16} />}
      </Button>
    </div>
  );
}
