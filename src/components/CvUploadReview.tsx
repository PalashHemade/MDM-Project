"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Experience, ProjectEntry, SkillEntry } from "@/generated/prisma/client";
import { Button } from "@/components/ui/Button";
import { cardBoldClass, cardClass, inputClass, labelClass } from "@/components/ui/styles";
import { IconArrowRight, IconCheck, IconFile, IconPlus, IconSparkle, IconUpload, IconX } from "@/components/ui/Icons";

interface EditableExperience {
  company: string;
  role: string;
  startDate: string;
  endDate: string | null;
  description: string;
  isInternship: boolean;
}
interface EditableProject {
  title: string;
  description: string;
  technologies: string;
  role: string | null;
}
interface EditableSkill {
  name: string;
  category: string | null;
  proficiency: string | null;
}
interface Suggestion {
  section: string;
  issue: string;
  suggestion: string;
}

const emptyAnalysis = {
  degree: "" as string | null,
  university: "" as string | null,
  experiences: [] as EditableExperience[],
  projects: [] as EditableProject[],
  skills: [] as EditableSkill[],
  hobbies: "",
  interests: "",
  suggestions: [] as Suggestion[],
};

interface ExistingBackground {
  degree: string | null;
  university: string | null;
  hobbies: string[];
  interests: string[];
  experiences: Experience[];
  projects: ProjectEntry[];
  skills: SkillEntry[];
}

function toDateInput(d: Date | string | null): string {
  if (!d) return "";
  const date = new Date(d);
  return isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

/** Pre-fills the review form with what's already saved, so manual mode doubles as the edit screen. */
function fromExisting(existing: ExistingBackground): typeof emptyAnalysis {
  return {
    degree: existing.degree ?? "",
    university: existing.university ?? "",
    experiences: existing.experiences.map((e) => ({
      company: e.company,
      role: e.role,
      startDate: toDateInput(e.startDate),
      endDate: toDateInput(e.endDate) || null,
      description: e.description ?? "",
      isInternship: e.isInternship,
    })),
    projects: existing.projects.map((p) => ({
      title: p.title,
      description: p.description ?? "",
      technologies: p.technologies.join(", "),
      role: p.role,
    })),
    skills: existing.skills.map((s) => ({ name: s.name, category: s.category, proficiency: s.proficiency })),
    hobbies: existing.hobbies.join(", "),
    interests: existing.interests.join(", "),
    suggestions: [],
  };
}

const splitList = (value: string) =>
  value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function CvUploadReview({ t, existing }: { t: Dictionary["cv"]; existing: ExistingBackground }) {
  const existingExperiences = existing.experiences;
  const existingProjects = existing.projects;
  const existingSkills = existing.skills;
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<"idle" | "review">("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [cvId, setCvId] = useState<string>("manual");
  const [analysis, setAnalysis] = useState(emptyAnalysis);

  const [fileName, setFileName] = useState<string | null>(null);

  async function handleAnalyze() {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    let res: Response;
    try {
      res = await fetch("/api/cv/parse", { method: "POST", body: formData });
    } catch {
      setLoading(false);
      setError(t.errorGeneric);
      return;
    }
    setLoading(false);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? t.errorGeneric);
      return;
    }
    const { cvId: id, analysis: result } = await res.json();
    setCvId(id);
    setAnalysis({
      degree: result.degree,
      university: result.university,
      experiences: result.experiences.map((e: EditableExperience) => ({ ...e })),
      projects: result.projects.map((p: { title: string; description: string; technologies: string[]; role: string | null }) => ({
        ...p,
        technologies: p.technologies.join(", "),
      })),
      skills: result.skills,
      hobbies: (result.hobbies ?? []).join(", "),
      interests: (result.interests ?? []).join(", "),
      suggestions: result.suggestions,
    });
    setStage("review");
  }

  function handleManual() {
    setCvId("manual");
    setAnalysis(fromExisting(existing));
    setError(null);
    setSuccess(false);
    setStage("review");
  }

  async function handleApply() {
    setError(null);

    if (analysis.experiences.some((e) => !e.startDate)) {
      setError(t.missingStartDate);
      return;
    }
    setLoading(true);

    const payload = {
      degree: analysis.degree || null,
      university: analysis.university || null,
      experiences: analysis.experiences,
      projects: analysis.projects.map((p) => ({ ...p, technologies: splitList(p.technologies) })),
      skills: analysis.skills.filter((s) => s.name.trim()),
      hobbies: splitList(analysis.hobbies),
      interests: splitList(analysis.interests),
    };

    let res: Response;
    try {
      res = await fetch(`/api/cv/${cvId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      setLoading(false);
      setError(t.errorGeneric);
      return;
    }

    setLoading(false);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? t.errorGeneric);
      return;
    }
    setSuccess(true);
    router.refresh();
  }

  function updateExperience(i: number, patch: Partial<EditableExperience>) {
    setAnalysis((a) => ({ ...a, experiences: a.experiences.map((e, idx) => (idx === i ? { ...e, ...patch } : e)) }));
  }
  function removeExperience(i: number) {
    setAnalysis((a) => ({ ...a, experiences: a.experiences.filter((_, idx) => idx !== i) }));
  }
  function addExperience() {
    setAnalysis((a) => ({
      ...a,
      experiences: [...a.experiences, { company: "", role: "", startDate: "", endDate: null, description: "", isInternship: false }],
    }));
  }

  function updateProject(i: number, patch: Partial<EditableProject>) {
    setAnalysis((a) => ({ ...a, projects: a.projects.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }));
  }
  function removeProject(i: number) {
    setAnalysis((a) => ({ ...a, projects: a.projects.filter((_, idx) => idx !== i) }));
  }
  function addProject() {
    setAnalysis((a) => ({ ...a, projects: [...a.projects, { title: "", description: "", technologies: "", role: null }] }));
  }

  function updateSkill(i: number, patch: Partial<EditableSkill>) {
    setAnalysis((a) => ({ ...a, skills: a.skills.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) }));
  }
  function removeSkill(i: number) {
    setAnalysis((a) => ({ ...a, skills: a.skills.filter((_, idx) => idx !== i) }));
  }
  function addSkill() {
    setAnalysis((a) => ({ ...a, skills: [...a.skills, { name: "", category: null, proficiency: null }] }));
  }

  const sectionTitle = (title: string, count?: number) => (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-base font-semibold">{title}</h2>
      {count !== undefined && (
        <span className="rounded-full bg-ground px-2.5 py-0.5 text-xs font-bold text-ink-soft">{count}</span>
      )}
    </div>
  );
  const addButton = (onClick: () => void, label: string) => (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:border-red hover:text-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <IconPlus size={16} />
      {label}
    </button>
  );
  const removeButton = (onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className="flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold text-red transition-colors hover:text-red-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      <IconX size={14} />
      {t.removeEntry}
    </button>
  );

  if (stage === "idle") {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-5">
          <div className={`${cardBoldClass} relative overflow-hidden p-6`}>
            <div className="flag-stripe absolute inset-x-0 top-0 h-1" aria-hidden="true" />
            <h2 className="text-base font-semibold">{t.uploadLabel}</h2>
            <label
              htmlFor="cv-file"
              className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-ground/60 px-6 py-10 text-center transition-colors hover:border-black hover:bg-ground"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-black text-gold">
                <IconUpload size={22} />
              </span>
              <span className="text-sm font-semibold text-ink">{fileName ?? t.chooseFile}</span>
              <span className="text-xs text-ink-faint">{t.uploadHint}</span>
              <input
                id="cv-file"
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                className="sr-only"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </label>
            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red/30 bg-red-tint px-3 py-2 text-sm text-red-dark">
                {error}
              </p>
            )}
            <Button type="button" onClick={handleAnalyze} disabled={loading || !fileName} className="mt-5 w-full py-3">
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                  {t.analyzing}
                </>
              ) : (
                <>
                  <IconSparkle size={18} />
                  {t.analyzeButton}
                </>
              )}
            </Button>
          </div>

          <button
            type="button"
            onClick={handleManual}
            className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-black">
              <IconFile size={20} />
            </span>
            <span className="flex-1">
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-faint">{t.orDivider}</span>
              <span className="block font-semibold">{t.manualEntry}</span>
              <span className="block text-sm text-ink-soft">{t.manualEntrySub}</span>
            </span>
            <IconArrowRight size={18} className="text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-red" />
          </button>
        </div>

        <div className={`${cardClass} p-6`}>
          <h2 className="text-base font-semibold">{t.existingTitle}</h2>
          {existingExperiences.length === 0 && existingProjects.length === 0 && existingSkills.length === 0 ? (
            <p className="mt-3 text-sm text-ink-faint">{t.noExistingData}</p>
          ) : (
            <div className="mt-4 flex flex-col gap-5 text-sm">
              {existingExperiences.length > 0 && (
                <div>
                  <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-red">{t.experiencesTitle}</h3>
                  <ul className="flex flex-col gap-2 border-l-2 border-black pl-4">
                    {existingExperiences.map((e) => (
                      <li key={e.id}>
                        <span className="font-semibold">{e.role}</span>
                        <span className="text-ink-soft"> — {e.company}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {existingProjects.length > 0 && (
                <div>
                  <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-red">{t.projectsTitle}</h3>
                  <ul className="flex flex-col gap-1">
                    {existingProjects.map((p) => (
                      <li key={p.id} className="font-medium">
                        {p.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {existingSkills.length > 0 && (
                <div>
                  <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-red">{t.skillsTitle}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {existingSkills.map((s) => (
                      <span key={s.id} className="rounded-full bg-black px-2.5 py-1 text-xs font-medium text-white">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="flex flex-col gap-5">
        <div className={`${cardBoldClass} relative overflow-hidden p-6`}>
          <div className="flag-stripe absolute inset-x-0 top-0 h-1" aria-hidden="true" />
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{t.reviewTitle}</h2>
              <p className="text-sm text-ink-soft">{t.reviewSubtitle}</p>
            </div>
            <Button type="button" variant="secondary" onClick={() => setStage("idle")} className="shrink-0 px-3 py-1.5 text-xs">
              {t.back}
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cv-degree" className={labelClass}>
                {t.degree}
              </label>
              <input
                id="cv-degree"
                className={inputClass}
                value={analysis.degree ?? ""}
                onChange={(e) => setAnalysis((a) => ({ ...a, degree: e.target.value }))}
              />
            </div>
            <div>
              <label htmlFor="cv-uni" className={labelClass}>
                {t.university}
              </label>
              <input
                id="cv-uni"
                className={inputClass}
                value={analysis.university ?? ""}
                onChange={(e) => setAnalysis((a) => ({ ...a, university: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <div className={`${cardClass} p-6`}>
          {sectionTitle(t.experiencesTitle, analysis.experiences.length)}
          <div className="flex flex-col gap-3">
            {analysis.experiences.map((e, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-xl border border-border border-l-4 border-l-black p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className={inputClass} aria-label={t.company} placeholder={t.company} value={e.company} onChange={(ev) => updateExperience(i, { company: ev.target.value })} />
                  <input className={inputClass} aria-label={t.role} placeholder={t.role} value={e.role} onChange={(ev) => updateExperience(i, { role: ev.target.value })} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-faint">{t.startDate}</label>
                    <input
                      type="date"
                      className={inputClass}
                      aria-label={t.startDate}
                      value={e.startDate}
                      onChange={(ev) => updateExperience(i, { startDate: ev.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-faint">
                      {t.endDate}
                    </label>
                    <input
                      type="date"
                      className={inputClass}
                      aria-label={t.endDate}
                      value={e.endDate ?? ""}
                      onChange={(ev) => updateExperience(i, { endDate: ev.target.value || null })}
                    />
                  </div>
                </div>
                <textarea
                  className={inputClass}
                  rows={2}
                  aria-label={t.description}
                  placeholder={t.description}
                  value={e.description}
                  onChange={(ev) => updateExperience(i, { description: ev.target.value })}
                />
                {removeButton(() => removeExperience(i))}
              </div>
            ))}
            {addButton(addExperience, `${t.addEntry}: ${t.experiencesTitle}`)}
          </div>
        </div>

        <div className={`${cardClass} p-6`}>
          {sectionTitle(t.projectsTitle, analysis.projects.length)}
          <div className="flex flex-col gap-3">
            {analysis.projects.map((p, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-xl border border-border border-l-4 border-l-red p-4">
                <input className={inputClass} aria-label={t.projectTitle} placeholder={t.projectTitle} value={p.title} onChange={(ev) => updateProject(i, { title: ev.target.value })} />
                <textarea
                  className={inputClass}
                  rows={2}
                  aria-label={t.description}
                  placeholder={t.description}
                  value={p.description}
                  onChange={(ev) => updateProject(i, { description: ev.target.value })}
                />
                <input
                  className={inputClass}
                  aria-label={t.technologies}
                  placeholder={t.technologies}
                  value={p.technologies}
                  onChange={(ev) => updateProject(i, { technologies: ev.target.value })}
                />
                {removeButton(() => removeProject(i))}
              </div>
            ))}
            {addButton(addProject, `${t.addEntry}: ${t.projectsTitle}`)}
          </div>
        </div>

        <div className={`${cardClass} p-6`}>
          {sectionTitle(t.skillsTitle, analysis.skills.length)}
          <div className="mb-3 flex flex-wrap gap-2">
            {analysis.skills.map((s, i) => (
              <div key={i} className="flex items-center gap-1 rounded-full border border-border bg-ground py-1 pl-3 pr-1 focus-within:border-black focus-within:ring-2 focus-within:ring-gold/60">
                <input
                  className="w-28 bg-transparent text-sm focus:outline-none"
                  aria-label={t.skillName}
                  placeholder={t.skillName}
                  value={s.name}
                  onChange={(ev) => updateSkill(i, { name: ev.target.value })}
                />
                <button
                  type="button"
                  onClick={() => removeSkill(i)}
                  aria-label={t.removeEntry}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-red hover:text-white"
                >
                  <IconX size={12} />
                </button>
              </div>
            ))}
          </div>
          {addButton(addSkill, `${t.addEntry}: ${t.skillName}`)}
        </div>

        <div className={`${cardClass} grid gap-4 p-6 sm:grid-cols-2`}>
          <div>
            <label htmlFor="cv-hobbies" className={labelClass}>
              {t.hobbiesTitle}
            </label>
            <input
              id="cv-hobbies"
              className={inputClass}
              value={analysis.hobbies}
              onChange={(e) => setAnalysis((a) => ({ ...a, hobbies: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="cv-interests" className={labelClass}>
              {t.interestsTitle}
            </label>
            <input
              id="cv-interests"
              className={inputClass}
              value={analysis.interests}
              onChange={(e) => setAnalysis((a) => ({ ...a, interests: e.target.value }))}
            />
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
        <div className="relative overflow-hidden rounded-2xl bg-black p-6 text-white">
          <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1" aria-hidden="true" />
          <p className="text-sm text-white/70">{t.replaceNote}</p>
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red/25 px-3 py-2 text-sm text-white">
              {error}
            </p>
          )}
          {success ? (
            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-gold" role="status">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold text-black">
                <IconCheck size={14} strokeWidth={3} />
              </span>
              {t.appliedSuccess}
            </p>
          ) : (
            <Button type="button" onClick={handleApply} disabled={loading} className="mt-5 w-full py-3">
              {loading ? t.applying : t.applyButton}
            </Button>
          )}
        </div>

        {analysis.suggestions.length > 0 && (
          <div className={`${cardClass} p-5`}>
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold text-black">
                <IconSparkle size={16} />
              </span>
              {t.suggestionsTitle}
            </h2>
            <ul className="mt-4 flex flex-col gap-3">
              {analysis.suggestions.map((s, i) => (
                <li key={i} className="rounded-xl border-l-4 border-gold bg-gold-tint/60 p-3 text-sm">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">{s.section}</span>
                  <p className="mt-1 font-medium text-ink">{s.issue}</p>
                  <p className="mt-1 text-ink-soft">{s.suggestion}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
