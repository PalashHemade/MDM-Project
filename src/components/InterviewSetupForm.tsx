"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";
import { cardBoldClass, cardClass } from "@/components/ui/styles";
import { IconArrowRight, IconCheck, IconGlobe, IconChat, IconBuilding, IconBriefcase, IconLock } from "@/components/ui/Icons";

type Difficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type InterviewType = "GENERAL" | "GERMANY_FOCUSED" | "COMPANY_FOCUSED" | "JOB_FOCUSED";
type InterviewLanguage = "DE" | "EN";

function Field({ label, hint, children }: { label: string; hint: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{label}</legend>
      <p className="mb-3 mt-0.5 text-xs text-ink-faint">{hint}</p>
      {children}
    </fieldset>
  );
}

const choiceBase =
  "relative flex cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
const choice = (selected: boolean) =>
  `${choiceBase} ${selected ? "border-black bg-black text-white" : "border-border bg-card text-ink hover:border-ink/40"}`;

function SelectedDot({ selected }: { selected: boolean }) {
  return (
    <span
      className={`ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
        selected ? "bg-gold text-black" : "border-2 border-border"
      }`}
      aria-hidden="true"
    >
      {selected && <IconCheck size={12} strokeWidth={3} />}
    </span>
  );
}

export function InterviewSetupForm({ t, defaultRole }: { t: Dictionary["interviewSetup"]; defaultRole: string }) {
  const router = useRouter();
  const [role, setRole] = useState(defaultRole);
  const [language, setLanguage] = useState<InterviewLanguage>("DE");
  const [difficulty, setDifficulty] = useState<Difficulty>("INTERMEDIATE");
  const [type, setType] = useState<InterviewType>("GENERAL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const languages: { value: InterviewLanguage; label: string; flag: string }[] = [
    { value: "DE", label: t.german, flag: "DE" },
    { value: "EN", label: t.english, flag: "EN" },
  ];
  const difficulties: { value: Difficulty; label: string; bars: number }[] = [
    { value: "BEGINNER", label: t.beginner, bars: 1 },
    { value: "INTERMEDIATE", label: t.intermediate, bars: 2 },
    { value: "ADVANCED", label: t.advanced, bars: 3 },
  ];
  // Company- and job-focused interviews need a target, so they start from the
  // company guide (/companies) or a job posting (/jobs) — shown here as links.
  const types: { value: InterviewType; label: string; sub: string; Icon: typeof IconChat; available: boolean }[] = [
    { value: "GENERAL", label: t.general, sub: t.generalSub, Icon: IconChat, available: true },
    { value: "GERMANY_FOCUSED", label: t.germanyFocused, sub: t.germanyFocusedSub, Icon: IconGlobe, available: true },
    { value: "COMPANY_FOCUSED", label: t.companyFocused, sub: t.companyFocusedSub, Icon: IconBuilding, available: false },
    { value: "JOB_FOCUSED", label: t.jobFocused, sub: t.jobFocusedSub, Icon: IconBriefcase, available: false },
  ];

  async function handleStart() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, difficulty, type, targetRole: role.trim() }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(t.errorGeneric);
        setLoading(false);
        return;
      }
      const data = await res.json();
      router.push(`/interview/${data.interviewId}`);
    } catch {
      setError(t.errorGeneric);
      setLoading(false);
    }
  }

  const tips = [t.tip1, t.tip2, t.tip3];
  const selectedType = types.find((ty) => ty.value === type)!;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className={`${cardBoldClass} flex flex-col gap-8 p-6 sm:p-7`}>
        <Field label={t.languageLabel} hint={t.languageHint}>
          <div className="grid grid-cols-2 gap-3 sm:max-w-md">
            {languages.map((l) => (
              <button key={l.value} type="button" aria-pressed={language === l.value} className={choice(language === l.value)} onClick={() => setLanguage(l.value)}>
                <span
                  className={`flex h-7 w-9 items-center justify-center rounded-md text-[11px] font-bold ${
                    language === l.value ? "bg-white/15 text-gold" : "bg-ground text-ink-soft"
                  }`}
                >
                  {l.flag}
                </span>
                {l.label}
                <SelectedDot selected={language === l.value} />
              </button>
            ))}
          </div>
        </Field>

        <div>
          <label htmlFor="setup-role" className="text-sm font-semibold text-ink">
            {t.roleLabel}
          </label>
          <p className="mb-3 mt-0.5 text-xs text-ink-faint">{t.roleHint}</p>
          <input
            id="setup-role"
            type="text"
            value={role}
            maxLength={80}
            placeholder={t.rolePlaceholder}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl border-2 border-border bg-card px-4 py-3 text-base text-ink focus:border-black focus:outline-none focus:ring-2 focus:ring-gold/70 sm:max-w-md"
          />
        </div>

        <Field label={t.difficultyLabel} hint={t.difficultyHint}>
          <div className="grid gap-3 sm:grid-cols-3">
            {difficulties.map((d) => {
              const selected = difficulty === d.value;
              return (
                <button key={d.value} type="button" aria-pressed={selected} className={choice(selected)} onClick={() => setDifficulty(d.value)}>
                  <span className="flex items-end gap-0.5" aria-hidden="true">
                    {[1, 2, 3].map((b) => (
                      <span
                        key={b}
                        className={`w-1.5 rounded-sm ${b === 1 ? "h-2" : b === 2 ? "h-3" : "h-4"} ${
                          b <= d.bars ? (selected ? "bg-gold" : "bg-red") : selected ? "bg-white/25" : "bg-border"
                        }`}
                      />
                    ))}
                  </span>
                  {d.label}
                  <SelectedDot selected={selected} />
                </button>
              );
            })}
          </div>
        </Field>

        <Field label={t.typeLabel} hint={t.typeHint}>
          <div className="grid gap-3 sm:grid-cols-2">
            {types.map(({ value, label, sub, Icon, available }) => {
              // Job-focused interviews start from a job posting (CV + job description),
              // company-focused ones from a company guide.
              if (value === "JOB_FOCUSED" || value === "COMPANY_FOCUSED") {
                return (
                  <Link
                    key={value}
                    href={value === "JOB_FOCUSED" ? "/jobs" : "/companies"}
                    className="flex items-center gap-3 rounded-xl border-2 border-dashed border-black/40 bg-gold-tint/50 px-4 py-3 text-sm transition-colors hover:border-black hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black text-gold">
                      <Icon size={18} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold text-ink">{label}</span>
                      <span className="block text-xs text-ink-soft">{sub}</span>
                      <span className="mt-0.5 block text-xs font-semibold text-red">
                        {value === "JOB_FOCUSED" ? t.jobFocusedCta : t.companyFocusedCta} →
                      </span>
                    </span>
                  </Link>
                );
              }
              if (!available) {
                return (
                  <div
                    key={value}
                    className="flex cursor-not-allowed items-center gap-3 rounded-xl border-2 border-dashed border-border bg-ground/60 px-4 py-3 text-sm text-ink-faint"
                    aria-disabled="true"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-border/60">
                      <IconLock size={16} />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold">{label}</span>
                      <span className="block text-xs">{sub}</span>
                    </span>
                    <span className="rounded-full bg-border/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">{t.soon}</span>
                  </div>
                );
              }
              const selected = type === value;
              return (
                <button key={value} type="button" aria-pressed={selected} className={choice(selected)} onClick={() => setType(value)}>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-red text-white" : "bg-ground text-ink"}`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="flex-1">
                    <span className="block">{label}</span>
                    <span className={`block text-xs font-normal ${selected ? "text-white/65" : "text-ink-faint"}`}>{sub}</span>
                  </span>
                  <SelectedDot selected={selected} />
                </button>
              );
            })}
          </div>
        </Field>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
        <div className="relative overflow-hidden rounded-2xl bg-black p-6 text-white">
          <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1" aria-hidden="true" />
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-white/55">{t.languageLabel}</dt>
              <dd className="font-semibold">{languages.find((l) => l.value === language)!.label}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/55">{t.difficultyLabel}</dt>
              <dd className="font-semibold">{difficulties.find((d) => d.value === difficulty)!.label}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-white/55">{t.typeLabel}</dt>
              <dd className="font-semibold text-gold">{selectedType.label}</dd>
            </div>
          </dl>
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red/20 px-3 py-2 text-sm text-white">
              {error}
            </p>
          )}
          <Button type="button" variant="goldGlow" onClick={handleStart} disabled={loading} className="mt-6 w-full py-3">
            {loading ? t.starting : t.startButton}
            {!loading && <IconArrowRight size={18} />}
          </Button>
        </div>

        <div className={`${cardClass} p-5`}>
          <h2 className="text-sm font-semibold">{t.tipsTitle}</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {tips.map((tip, i) => (
              <li key={tip} className="flex gap-3 text-sm text-ink-soft">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    ["bg-black text-white", "bg-red text-white", "bg-gold text-black"][i]
                  }`}
                >
                  {i + 1}
                </span>
                {tip}
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
