"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { JobRating, RatingCategory } from "@/lib/jobs/rating";
import { Button } from "@/components/ui/Button";
import { cardBoldClass } from "@/components/ui/styles";
import { IconCheck, IconSparkle } from "@/components/ui/Icons";

// Mirrors RATING_CATEGORIES (not imported as a value: that module is server-only).
const ORDER: RatingCategory[] = ["skills", "language", "experience", "location"];

/** Only the plain strings this client component needs. */
export type JobAiText = Pick<
  Dictionary["jobs"],
  | "aiBadge" | "aiRatingTitle" | "aiRating" | "aiUnavailable" | "aiLimit" | "aiRetry"
  | "partSkills" | "partLanguage" | "partExperience" | "partLocationVisa" | "matchedSkills" | "missingSkills"
>;

type Outcome = { kind: "ok"; rating: JobRating } | { kind: "limit" } | { kind: "error" } | { kind: "unauthenticated" };

async function requestRating(jobId: string): Promise<Outcome> {
  try {
    const res = await fetch(`/api/jobs/${jobId}/rating`, { method: "POST" });
    if (res.status === 401) return { kind: "unauthenticated" };
    if (res.status === 429) return { kind: "limit" };
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.rating) return { kind: "error" };
    return { kind: "ok", rating: data.rating as JobRating };
  } catch {
    return { kind: "error" };
  }
}

function scoreClass(score: number) {
  if (score >= 70) return "bg-black text-gold";
  if (score >= 50) return "bg-gold text-black";
  return "bg-border text-ink";
}

export function JobAiRating({ jobId, initialRating, t }: { jobId: string; initialRating: JobRating | null; t: JobAiText }) {
  const router = useRouter();
  const [rating, setRating] = useState<JobRating | null>(initialRating);
  const [state, setState] = useState<"idle" | "loading" | "limit" | "error">(initialRating ? "idle" : "loading");

  const apply = useCallback(
    (o: Outcome) => {
      if (o.kind === "unauthenticated") return router.push("/login");
      if (o.kind === "ok") {
        setRating(o.rating);
        setState("idle");
        router.refresh(); // list & dashboard pick up the new AI score
      } else setState(o.kind);
    },
    [router],
  );

  useEffect(() => {
    if (initialRating) return;
    let cancelled = false;
    requestRating(jobId).then((o) => !cancelled && apply(o));
    return () => {
      cancelled = true;
    };
  }, [initialRating, jobId, apply]);

  const labels: Record<RatingCategory, string> = {
    skills: t.partSkills,
    language: t.partLanguage,
    experience: t.partExperience,
    location: t.partLocationVisa,
  };

  if (state === "loading") {
    return (
      <section className={`${cardBoldClass} flex items-center gap-3 p-6`} role="status" aria-live="polite">
        <span className="h-8 w-8 shrink-0 animate-spin rounded-full border-4 border-border border-t-red" aria-hidden="true" />
        <span className="text-sm font-semibold">{t.aiRating}</span>
      </section>
    );
  }

  if (state !== "idle" || !rating) {
    return (
      <section className={`${cardBoldClass} flex flex-col gap-3 p-6`}>
        <p className="text-sm font-semibold">{state === "limit" ? t.aiLimit : t.aiUnavailable}</p>
        {state === "error" && (
          <Button
            type="button"
            variant="dark"
            className="w-fit py-2"
            onClick={() => {
              setState("loading");
              requestRating(jobId).then(apply);
            }}
          >
            {t.aiRetry}
          </Button>
        )}
      </section>
    );
  }

  return (
    <section className={`${cardBoldClass} p-6`}>
      <div className="flex items-center gap-4">
        <span className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl ${scoreClass(rating.overall)}`}>
          <span className="font-heading text-2xl font-bold leading-none">{rating.overall}</span>
          <span className="text-[9px] font-bold uppercase tracking-wide opacity-80">{t.aiBadge}</span>
        </span>
        <h2 className="flex items-center gap-1.5 text-base font-bold">
          <IconSparkle size={16} className="text-gold-dark" />
          {t.aiRatingTitle}
        </h2>
      </div>
      <p className="mt-4 text-sm text-ink">{rating.summary}</p>

      <ul className="mt-5 flex flex-col gap-4">
        {ORDER.map((c) => (
          <li key={c}>
            <div className="flex justify-between text-xs">
              <span className="font-semibold">{labels[c]}</span>
              <span className="font-bold">{rating.categories[c].score}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-border">
              <div
                className={`h-full rounded-full ${rating.categories[c].score >= 70 ? "bg-black" : rating.categories[c].score >= 50 ? "bg-gold" : "bg-red"}`}
                style={{ width: `${rating.categories[c].score}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-ink-soft">{rating.categories[c].reason}</p>
          </li>
        ))}
      </ul>

      {rating.matchedSkills.length > 0 && (
        <>
          <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-ink-faint">{t.matchedSkills}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {rating.matchedSkills.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 rounded-full bg-black px-2.5 py-1 text-xs font-semibold text-white">
                <IconCheck size={11} strokeWidth={3} className="text-gold" />
                {s}
              </span>
            ))}
          </div>
        </>
      )}
      {rating.missingSkills.length > 0 && (
        <>
          <h3 className="mt-4 text-xs font-bold uppercase tracking-wider text-ink-faint">{t.missingSkills}</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {rating.missingSkills.map((s) => (
              <span key={s} className="rounded-full border border-border bg-ground px-2.5 py-1 text-xs font-medium text-ink-soft">
                {s}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
