"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CandidateProfile } from "@/generated/prisma/client";
import { CEFRLevel, TargetLocation, TargetCompanyType } from "@/generated/prisma/enums";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";
import { cardBoldClass, inputClass, labelClass } from "@/components/ui/styles";
import { IconCheck } from "@/components/ui/Icons";

type ProfileFields = Pick<
  CandidateProfile,
  | "name"
  | "currentCountry"
  | "degree"
  | "university"
  | "germanLevel"
  | "englishLevel"
  | "targetLocation"
  | "targetCompanyType"
  | "careerGoals"
>;

function Section({ index, title, children }: { index: number; title: string; children: React.ReactNode }) {
  const colors = ["bg-black text-white", "bg-red text-white", "bg-gold text-black"];
  return (
    <section className={`${cardBoldClass} p-6`}>
      <div className="mb-5 flex items-center gap-3">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full font-heading text-sm font-bold ${colors[index % 3]}`}>
          {index + 1}
        </span>
        <h2 className="display-heavy text-lg">{title}</h2>
      </div>
      {children}
    </section>
  );
}

type JobFieldKey = keyof Dictionary["enums"]["jobField"];

export function ProfileForm({
  profile,
  t,
  enums,
  jobFieldKeys,
  suggestedFields,
}: {
  profile: CandidateProfile;
  t: Dictionary["profile"];
  enums: Dictionary["enums"];
  jobFieldKeys: JobFieldKey[];
  suggestedFields: JobFieldKey[];
}) {
  const router = useRouter();
  const [fields, setFields] = useState<ProfileFields>({
    name: profile.name,
    currentCountry: profile.currentCountry,
    degree: profile.degree,
    university: profile.university,
    germanLevel: profile.germanLevel,
    englishLevel: profile.englishLevel,
    targetLocation: profile.targetLocation,
    targetCompanyType: profile.targetCompanyType,
    careerGoals: profile.careerGoals,
  });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // Empty profile → pre-select the CV-based suggestion (saved only when the user clicks Save).
  const [jobFields, setJobFields] = useState<JobFieldKey[]>(
    profile.jobFields.length ? (profile.jobFields.filter((f) => jobFieldKeys.includes(f as JobFieldKey)) as JobFieldKey[]) : suggestedFields,
  );
  const [citiesText, setCitiesText] = useState(profile.preferredCities.join(", "));

  function toggleJobField(key: JobFieldKey) {
    setJobFields((cur) => (cur.includes(key) ? cur.filter((k) => k !== key) : cur.length < 2 ? [...cur, key] : cur));
    if (status === "saved") setStatus("idle");
  }

  function update<K extends keyof ProfileFields>(key: K, value: ProfileFields[K]) {
    setFields((f) => ({ ...f, [key]: value }));
    if (status === "saved") setStatus("idle");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          jobFields,
          preferredCities: citiesText
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
        }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setStatus("error");
        return;
      }
      setStatus("saved");
      router.refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-5">
      <Section index={0} title={t.sectionBasics}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="p-name" className={labelClass}>
              {t.name}
            </label>
            <input id="p-name" className={inputClass} value={fields.name} onChange={(e) => update("name", e.target.value)} required />
          </div>
          <div>
            <label htmlFor="p-country" className={labelClass}>
              {t.currentCountry}
            </label>
            <input
              id="p-country"
              className={inputClass}
              value={fields.currentCountry ?? ""}
              onChange={(e) => update("currentCountry", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="p-degree" className={labelClass}>
              {t.degree}
            </label>
            <input id="p-degree" className={inputClass} value={fields.degree ?? ""} onChange={(e) => update("degree", e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-uni" className={labelClass}>
              {t.university}
            </label>
            <input
              id="p-uni"
              className={inputClass}
              value={fields.university ?? ""}
              onChange={(e) => update("university", e.target.value)}
            />
          </div>
        </div>
      </Section>

      <Section index={1} title={t.sectionLanguages}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-de" className={labelClass}>
              {t.germanLevel}
            </label>
            <select
              id="p-de"
              className={inputClass}
              value={fields.germanLevel}
              onChange={(e) => update("germanLevel", e.target.value as CandidateProfile["germanLevel"])}
            >
              {Object.values(CEFRLevel).map((level) => (
                <option key={level} value={level}>
                  {enums.cefr[level]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="p-en" className={labelClass}>
              {t.englishLevel}
            </label>
            <select
              id="p-en"
              className={inputClass}
              value={fields.englishLevel}
              onChange={(e) => update("englishLevel", e.target.value as CandidateProfile["englishLevel"])}
            >
              {Object.values(CEFRLevel).map((level) => (
                <option key={level} value={level}>
                  {enums.cefr[level]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Section>

      <Section index={2} title={t.sectionGoals}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-loc" className={labelClass}>
              {t.targetLocation}
            </label>
            <select
              id="p-loc"
              className={inputClass}
              value={fields.targetLocation}
              onChange={(e) => update("targetLocation", e.target.value as CandidateProfile["targetLocation"])}
            >
              {Object.values(TargetLocation).map((v) => (
                <option key={v} value={v}>
                  {enums.targetLocation[v]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="p-type" className={labelClass}>
              {t.targetCompanyType}
            </label>
            <select
              id="p-type"
              className={inputClass}
              value={fields.targetCompanyType}
              onChange={(e) => update("targetCompanyType", e.target.value as CandidateProfile["targetCompanyType"])}
            >
              {Object.values(TargetCompanyType).map((v) => (
                <option key={v} value={v}>
                  {enums.targetCompanyType[v]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="p-goals" className={labelClass}>
              {t.careerGoals}
            </label>
            <textarea
              id="p-goals"
              className={inputClass}
              rows={4}
              placeholder={t.careerGoalsPlaceholder}
              value={fields.careerGoals ?? ""}
              onChange={(e) => update("careerGoals", e.target.value)}
            />
          </div>
        </div>
      </Section>

      <Section index={3} title={t.sectionJobs}>
        <fieldset id="jobs">
          <legend className={labelClass}>{t.jobFieldsLabel}</legend>
          <p className="-mt-1 mb-3 text-xs text-ink-faint">
            {t.jobFieldsHint}
            {!profile.jobFields.length && suggestedFields.length > 0 && <> · {t.jobFieldsSuggested}</>}
          </p>
          <div className="flex flex-wrap gap-2">
            {jobFieldKeys.map((key) => {
              const selected = jobFields.includes(key);
              const disabled = !selected && jobFields.length >= 2;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  disabled={disabled}
                  onClick={() => toggleJobField(key)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:cursor-not-allowed disabled:opacity-40 ${
                    selected ? "border-black bg-black text-white" : "border-border bg-card text-ink hover:border-ink/40"
                  }`}
                >
                  {selected && <IconCheck size={13} strokeWidth={3} className="text-gold" />}
                  {enums.jobField[key]}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-5">
          <label htmlFor="p-cities" className={labelClass}>
            {t.preferredCities}
          </label>
          <input id="p-cities" className={inputClass} value={citiesText} onChange={(e) => {
            setCitiesText(e.target.value);
            if (status === "saved") setStatus("idle");
          }} />
          <p className="mt-1.5 text-xs text-ink-faint">{t.preferredCitiesHint}</p>
        </div>
      </Section>

      <div className="sticky bottom-4 z-10 flex items-center gap-4 rounded-xl border-2 border-black bg-card/95 p-4 shadow-[6px_6px_0_0_var(--black)] backdrop-blur">
        <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? t.saving : t.save}
        </Button>
        {status === "saved" && (
          <span className="flex items-center gap-1.5 text-sm font-medium text-ink" role="status">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-gold">
              <IconCheck size={12} strokeWidth={3} />
            </span>
            {t.saved}
          </span>
        )}
        {status === "error" && (
          <span className="text-sm font-medium text-red" role="alert">
            {t.saveError}
          </span>
        )}
      </div>
    </form>
  );
}
