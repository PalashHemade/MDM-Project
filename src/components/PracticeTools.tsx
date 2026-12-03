"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { IconArrowRight, IconCheck } from "@/components/ui/Icons";
import { wordsMatch } from "@/lib/interview/drill";

// ---------------------------------------------------------------- focus interview

export function FocusInterviewStart({
  focus,
  language,
  difficulty,
  role,
  t,
}: {
  focus: string;
  language: "DE" | "EN";
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  role: string;
  t: { focusStart: string; focusStarting: string; focusError: string };
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function start() {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "GENERAL", practiceFocus: focus, language, difficulty, targetRole: role }),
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

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="dark" onClick={start} disabled={loading} className="w-full py-2.5">
        {loading ? t.focusStarting : t.focusStart}
        {!loading && <IconArrowRight size={16} />}
      </Button>
      {error && (
        <p role="alert" className="text-xs font-medium text-red-dark">
          {t.focusError}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- correction drill

export interface DrillItemData {
  original: string;
  corrected: string;
  explanation: string;
  typeLabel: string;
  interviewId: string;
}

export interface DrillText {
  drillStart: string;
  youSaid: string;
  yourVersion: string;
  placeholder: string;
  check: string;
  correctMsg: string;
  almostMsg: string;
  explanationLabel: string;
  next: string;
  markCorrect: string;
  skip: string;
  resultTitle: string;
  resultScore: string;
  again: string;
  saving: string;
  saveError: string;
  progressOf: string;
}

type Result = { original: string; corrected: string; attempt: string; correct: boolean; interviewId: string };

/**
 * The candidate's own wrong sentences: they rewrite each one, then see the correction.
 * The check is a normalised comparison (no AI); a different but correct wording can be
 * self-marked as correct.
 */
export function CorrectionDrill({ items, language, t }: { items: DrillItemData[]; language: "DE" | "EN"; t: DrillText }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "answer" | "checked" | "done">("intro");
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "error" | "saved">("idle");

  const item = items[index];
  const lastResult = results[results.length - 1];

  async function save(all: Result[]) {
    setSaveState("saving");
    try {
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, items: all }),
      });
      if (res.status === 401) return router.push("/login");
      if (!res.ok) throw new Error();
      setSaveState("saved");
      router.refresh();
    } catch {
      setSaveState("error");
    }
  }

  function record(correct: boolean, text: string) {
    setResults((prev) => [...prev, { original: item.original, corrected: item.corrected, attempt: text, correct, interviewId: item.interviewId }]);
    setPhase("checked");
  }

  function next() {
    if (index + 1 >= items.length) {
      setPhase("done");
      save(results);
      return;
    }
    setIndex(index + 1);
    setAttempt("");
    setPhase("answer");
  }

  function restart() {
    setIndex(0);
    setAttempt("");
    setResults([]);
    setSaveState("idle");
    setPhase("answer");
  }

  if (phase === "intro") {
    return (
      <Button type="button" variant="dark" onClick={() => setPhase("answer")} className="self-start">
        {t.drillStart.replace("{n}", String(items.length))}
        <IconArrowRight size={16} />
      </Button>
    );
  }

  if (phase === "done") {
    const correct = results.filter((r) => r.correct).length;
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl border-2 border-black bg-gold-tint p-5" role="status">
        <p className="text-lg font-bold">{t.resultTitle}</p>
        <p className="font-heading text-3xl font-bold">{t.resultScore.replace("{correct}", String(correct)).replace("{total}", String(results.length))}</p>
        {saveState === "saving" && <p className="text-xs text-ink-soft">{t.saving}</p>}
        {saveState === "error" && (
          <p role="alert" className="text-xs font-semibold text-red-dark">
            {t.saveError}
          </p>
        )}
        <Button type="button" variant="secondary" onClick={restart}>
          {t.again}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-ground/50 p-5">
      <div className="flex items-center justify-between gap-3 text-xs font-semibold text-ink-faint">
        <span>{t.progressOf.replace("{i}", String(index + 1)).replace("{n}", String(items.length))}</span>
        <span className="rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">{item.typeLabel}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
        <div className="h-full rounded-full bg-red transition-[width]" style={{ width: `${(index / items.length) * 100}%` }} />
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{t.youSaid}</p>
        <p className="mt-1 text-base text-red-dark line-through decoration-red/50 decoration-2" lang={language === "DE" ? "de" : "en"}>
          {item.original}
        </p>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{t.yourVersion}</span>
        <textarea
          id="drill-attempt"
          rows={2}
          value={attempt}
          maxLength={500}
          disabled={phase === "checked"}
          placeholder={t.placeholder}
          onChange={(e) => setAttempt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && phase === "answer" && attempt.trim()) {
              e.preventDefault();
              record(wordsMatch(attempt, item.corrected), attempt.trim());
            }
          }}
          className="w-full resize-y rounded-lg border-2 border-border bg-card px-3 py-2 text-base text-ink focus:border-black focus:outline-none focus:ring-2 focus:ring-gold/70 disabled:opacity-80"
          lang={language === "DE" ? "de" : "en"}
        />
      </label>

      {phase === "answer" && (
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => record(wordsMatch(attempt, item.corrected), attempt.trim())} disabled={!attempt.trim()}>
            {t.check}
          </Button>
          <Button type="button" variant="secondary" onClick={() => record(false, "")}>
            {t.skip}
          </Button>
        </div>
      )}

      {phase === "checked" && lastResult && (
        <div className="flex flex-col gap-3">
          {lastResult.correct ? (
            <p className="flex items-center gap-2 font-bold text-black" role="status">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold">
                <IconCheck size={14} strokeWidth={3} />
              </span>
              {t.correctMsg}
            </p>
          ) : (
            <div role="status">
              <p className="text-sm font-semibold text-ink-soft">{t.almostMsg}</p>
              <p className="mt-1 text-base font-semibold underline decoration-gold decoration-[3px] underline-offset-4" lang={language === "DE" ? "de" : "en"}>
                {item.corrected}
              </p>
            </div>
          )}
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">{t.explanationLabel}: </span>
            {item.explanation}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={next}>
              {t.next}
              <IconArrowRight size={16} />
            </Button>
            {!lastResult.correct && lastResult.attempt && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setResults((prev) => prev.map((r, i) => (i === prev.length - 1 ? { ...r, correct: true } : r)))}
              >
                {t.markCorrect}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
