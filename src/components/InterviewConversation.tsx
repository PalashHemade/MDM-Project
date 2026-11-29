"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { InterviewTurn, InterviewStatus } from "@/generated/prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";
import { cardBoldClass } from "@/components/ui/styles";
import { InterviewFeedback } from "@/components/InterviewFeedback";
import type { FeedbackReport } from "@/lib/interview/feedback";
import { IconArrowRight, IconCheck, IconSparkle } from "@/components/ui/Icons";

// Mirrors MAX_ANSWER_LENGTH in src/lib/interview/engine.ts (not imported: that module is server-only).
const MAX_ANSWER_LENGTH = 5000;

function InterviewerAvatar() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-bold text-gold ring-2 ring-gold/40">
      HR
    </span>
  );
}

export function InterviewConversation({
  interviewId,
  initialTurns,
  initialStatus,
  t,
  meta,
  initialFeedback,
  tFeedback,
  difficultyLabels,
  userInitial,
}: {
  interviewId: string;
  initialTurns: InterviewTurn[];
  initialStatus: InterviewStatus;
  t: Dictionary["interview"];
  meta: string[];
  userInitial: string;
  initialFeedback: FeedbackReport | null;
  tFeedback: Dictionary["feedback"];
  difficultyLabels: Dictionary["enums"]["difficulty"];
}) {
  const [turns, setTurns] = useState<InterviewTurn[]>(initialTurns);
  const [status, setStatus] = useState<InterviewStatus>(initialStatus);
  const [answerText, setAnswerText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const endRef = useRef<HTMLDivElement>(null);
  const completeRef = useRef<HTMLDivElement>(null);

  const currentTurn = turns[turns.length - 1];
  const answeredCount = turns.filter((turn) => turn.transcript).length;

  // Keep the newest question in view as the conversation grows; once the
  // interview is complete, jump to the top of the results instead.
  useEffect(() => {
    if (status === "COMPLETE") {
      completeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [turns.length, submitting, status]);

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!answerText.trim() || !currentTurn || submitting) return;
    setSubmitting(true);
    setError(null);

    let res: Response;
    try {
      res = await fetch(`/api/interviews/${interviewId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ turnId: currentTurn.id, answerText }),
      });
    } catch {
      setSubmitting(false);
      setError(t.errorGeneric);
      return;
    }

    setSubmitting(false);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.status === 409) {
      // Already answered (e.g. in another tab) or interview finished — resync from the server.
      window.location.reload();
      return;
    }
    if (!res.ok) {
      // The answer was not saved; keep the text so the candidate can retry.
      setError(t.errorGeneric);
      return;
    }

    const data = await res.json();
    setTurns((prev) => prev.map((turn) => (turn.id === currentTurn.id ? { ...turn, transcript: answerText } : turn)));
    setAnswerText("");

    if (data.status === "COMPLETE") {
      setStatus("COMPLETE");
    } else if (data.turn) {
      setTurns((prev) => [...prev, data.turn]);
    }
  }

  const awaitingAnswer = status === "IN_PROGRESS" && currentTurn && !currentTurn.transcript;

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-black px-6 py-5 text-white">
        <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <InterviewerAvatar />
            <div>
              <h1 className="text-lg font-bold">{t.title}</h1>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {meta.map((m) => (
                  <span key={m} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/80">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-gold px-3 py-1 text-xs font-bold text-black">
            {status === "COMPLETE" ? <IconCheck size={14} strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-red" />}
            {answeredCount === 1 ? t.answeredOne : t.answeredMany.replace("{n}", String(answeredCount))}
          </span>
        </div>
      </div>

      {/* Conversation */}
      <div className="flex flex-col gap-5" aria-live="polite">
        {turns.map((turn, i) => (
          <div key={turn.id} className="fade-up flex flex-col gap-4">
            <div className="flex max-w-[88%] items-start gap-3 self-start">
              <InterviewerAvatar />
              <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 text-[15px] leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <span className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-red">
                  {t.questionLabel} {i + 1}
                  {turn.questionSource === "GENERATED_FOLLOWUP" && <IconSparkle size={12} className="text-gold-dark" />}
                </span>
                {turn.questionText}
              </div>
            </div>
            {turn.transcript && (
              <div className="flex max-w-[88%] items-start gap-3 self-end">
                <div className="rounded-2xl rounded-tr-sm bg-red px-4 py-3 text-[15px] leading-relaxed text-white">{turn.transcript}</div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-black">
                  {userInitial}
                </span>
              </div>
            )}
          </div>
        ))}

        {submitting && (
          <div className="flex items-center gap-3 self-start">
            <InterviewerAvatar />
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 text-sm text-ink-soft">
              <span className="flex gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-black [animation-delay:-0.2s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-red [animation-delay:-0.1s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" />
              </span>
              {t.thinking}
            </div>
          </div>
        )}
      </div>

      {/* Composer */}
      {awaitingAnswer && (
        <form onSubmit={handleSubmit} className={`${cardBoldClass} sticky bottom-4 flex flex-col gap-3 p-4`}>
          <label htmlFor="answer" className="sr-only">
            {t.answerPlaceholder}
          </label>
          <textarea
            id="answer"
            className="min-h-24 w-full resize-y rounded-lg border border-border bg-ground/50 px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-ink-faint focus:border-black focus:bg-card focus:outline-none focus:ring-2 focus:ring-gold/70"
            rows={3}
            placeholder={t.answerPlaceholder}
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit();
            }}
            maxLength={MAX_ANSWER_LENGTH}
            disabled={submitting}
            autoFocus
          />
          {error && (
            <p role="alert" className="rounded-lg border border-red/30 bg-red-tint px-3 py-2 text-sm text-red-dark">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-faint">
              {t.answerHint} · {answerText.length}/{MAX_ANSWER_LENGTH}
            </span>
            <Button type="submit" disabled={submitting || !answerText.trim()}>
              {submitting ? t.submitting : t.submitButton}
              {!submitting && <IconArrowRight size={18} />}
            </Button>
          </div>
        </form>
      )}

      {status === "COMPLETE" && (
        <div ref={completeRef} className="flex scroll-mt-6 flex-col gap-5">
          <div className="fade-up flex items-center gap-4 rounded-2xl border-2 border-black bg-gold px-5 py-4 text-black">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-gold">
              <IconCheck size={20} strokeWidth={3} />
            </span>
            <div>
              <h2 className="display-heavy text-xl">
                {t.completeTitle}
                <span className="text-red">.</span>
              </h2>
              <p className="text-sm font-medium text-black/70">{t.completeSub}</p>
            </div>
          </div>
          <InterviewFeedback
            interviewId={interviewId}
            initialReport={initialFeedback}
            t={tFeedback}
            difficultyLabels={difficultyLabels}
            newInterviewLabel={t.newInterview}
            backLabel={t.backToDashboard}
          />
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
