"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { FeedbackReport, FeedbackCategory } from "@/lib/interview/feedback";
import type { DeliveryReport } from "@/lib/speech/delivery";
import { Button } from "@/components/ui/Button";
import { buttonClass, cardBoldClass, cardClass } from "@/components/ui/styles";
import { IconArrowRight, IconCheck, IconSparkle, IconTarget } from "@/components/ui/Icons";
import { BauhausShapes } from "@/components/Decor";

// Mirrors FEEDBACK_CATEGORIES (not imported as a value: that module is server-only).
const CATEGORY_ORDER: FeedbackCategory[] = ["intent", "grammar", "vocabulary", "structure", "register"];

type Band = keyof Dictionary["feedback"]["bands"];
function bandFor(score: number): Band {
  if (score >= 85) return "excellent";
  if (score >= 70) return "good";
  if (score >= 50) return "onTrack";
  return "practice";
}

function ScoreRing({ value }: { value: number }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-5xl font-bold text-white">{value}</span>
        <span className="text-xs font-semibold text-white/50">/ 100</span>
      </span>
    </div>
  );
}

function SectionTitle({ children, accent }: { children: React.ReactNode; accent: string }) {
  return (
    <h3 className="flex items-center gap-2.5 text-base font-bold">
      <span className={`h-4 w-1.5 rounded-sm ${accent}`} aria-hidden="true" />
      {children}
    </h3>
  );
}

const fill = (s: string, vars: Record<string, string | number>) =>
  Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, String(v)), s);

function barColor(score: number) {
  return score >= 70 ? "bg-black" : score >= 50 ? "bg-gold" : "bg-red";
}

/** Phase 5: how the candidate spoke — pace, filler words, long pauses, unclear words. */
function DeliverySection({ d, t }: { d: DeliveryReport; t: Dictionary["feedback"]["delivery"] }) {
  const metrics = [
    {
      key: "pace",
      label: t.pace,
      score: d.pace.score,
      value: fill(t.paceValue, { n: d.pace.wordsPerMinute }),
      sub: fill(t.paceRange, { low: d.pace.range[0], high: d.pace.range[1] }),
      advice: d.pace.verdict === "slow" ? t.paceSlow : d.pace.verdict === "fast" ? t.paceFast : t.paceGood,
    },
    {
      key: "fillers",
      label: t.fillers,
      score: d.fillers.score,
      value: d.fillers.score === null ? "" : fill(t.fillersValue, { n: d.fillers.per100Words }),
      sub: d.fillers.top.map((f) => fill(t.fillerItem, { w: f.word, n: f.count })).join(" · "),
      advice: d.fillers.score === null ? t.fillersNotDetected : d.fillers.score < 100 ? t.fillersHigh : t.fillersGood,
    },
    {
      key: "pauses",
      label: t.pauses,
      score: d.pauses.score,
      value: fill(t.pausesValue, { n: d.pauses.longCount }),
      sub: "",
      advice: d.pauses.score < 100 ? t.pausesHigh : t.pausesGood,
    },
  ];

  return (
    <section className={`${cardBoldClass} p-6`} aria-labelledby="delivery-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 id="delivery-title" className="flex items-center gap-2.5 text-base font-bold">
            <span className="h-4 w-1.5 rounded-sm bg-gold" aria-hidden="true" />
            🎤 {t.title}
          </h3>
          <p className="mt-1 text-xs text-ink-faint">{fill(t.note, { n: d.spokenAnswers })}</p>
        </div>
        <span className="text-sm">
          <span className="font-heading text-3xl font-bold">{d.levelScore}</span>
          {d.score !== d.levelScore && <span className="ml-2 text-xs text-ink-faint">({d.score})</span>}
        </span>
      </div>

      <ul className="mt-5 grid gap-4 md:grid-cols-3">
        {metrics.map((m) => (
          <li key={m.key} className="flex flex-col rounded-xl border border-border bg-ground/60 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">{m.label}</span>
              <span className="font-heading text-lg font-bold">{m.score ?? "—"}</span>
            </div>
            {m.score !== null && (
              <div
                className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-border"
                role="progressbar"
                aria-label={m.label}
                aria-valuenow={m.score}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className={`h-full rounded-full ${barColor(m.score)}`} style={{ width: `${m.score}%` }} />
              </div>
            )}
            {m.value && <p className="mt-3 font-semibold">{m.value}</p>}
            {m.sub && <p className="text-xs text-ink-faint">{m.sub}</p>}
            <p className="mt-2 text-sm text-ink-soft">{m.advice}</p>
          </li>
        ))}
      </ul>

      {d.unclearWords.length > 0 && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-sm font-semibold">{t.unclearTitle}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {d.unclearWords.map((w) => (
              <span key={w} className="rounded-full bg-gold-tint px-3 py-1 text-sm font-semibold ring-1 ring-gold-dark/40">
                {w}
              </span>
            ))}
          </div>
        </div>
      )}

      {d.perAnswer.length > 1 && (
        <details className="mt-5 border-t border-border pt-4">
          <summary className="cursor-pointer text-sm font-semibold">{t.perAnswerTitle}</summary>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm">
            {d.perAnswer.map((a) => (
              <li key={a.sequence} className="flex flex-wrap justify-between gap-x-4 rounded-md px-2 py-1 odd:bg-ground/60">
                <span className="font-semibold">{fill(t.question, { n: a.sequence })}</span>
                <span className="text-ink-soft">
                  <b className="text-ink">{a.wordsPerMinute}</b> {t.wpmShort} · <b className="text-ink">{a.fillerCount}</b> {t.fillersShort}{" "}
                  · <b className="text-ink">{a.longPauseCount}</b> {t.longPausesShort}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

type FetchOutcome =
  | { kind: "ok"; report: FeedbackReport }
  | { kind: "tooShort" }
  | { kind: "error" }
  | { kind: "unauthenticated" };

async function requestFeedback(interviewId: string): Promise<FetchOutcome> {
  try {
    const res = await fetch(`/api/interviews/${interviewId}/feedback`, { method: "POST" });
    if (res.status === 401) return { kind: "unauthenticated" };
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) return { kind: "error" };
    if (data.status === "TOO_SHORT") return { kind: "tooShort" };
    return { kind: "ok", report: data.report as FeedbackReport };
  } catch {
    return { kind: "error" };
  }
}

export interface ReviewItem {
  id: string;
  sequence: number;
  question: string;
  topicId: string | null;
  followUp: boolean;
  rationale: { de: string; en: string } | null;
}

/** "Warum diese Fragen?" — after the interview: what each question checked, and how it went. */
function QuestionReview({
  items,
  notes,
  t,
  uiLang,
}: {
  items: ReviewItem[];
  notes: Map<string, string>;
  t: Dictionary["feedback"]["review"];
  uiLang: "de" | "en";
}) {
  const shown = new Set<string>();
  return (
    <section className={`${cardClass} p-6`} aria-labelledby="review-title">
      <SectionTitle accent="bg-gold">
        <span id="review-title">{t.title}</span>
      </SectionTitle>
      <p className="mt-1 text-xs text-ink-faint">{t.sub}</p>
      <ol className="mt-5 flex flex-col gap-3">
        {items.map((item) => {
          // The topic's result note is shown once, under its last question.
          const lastOfTopic = item.topicId !== null && !items.some((o) => o.topicId === item.topicId && o.sequence > item.sequence);
          const note = lastOfTopic && item.topicId && !shown.has(item.topicId) ? notes.get(item.topicId) : undefined;
          if (note && item.topicId) shown.add(item.topicId);
          return (
            <li key={item.id} className={`rounded-lg border border-border p-4 ${item.followUp ? "ml-4 border-dashed bg-ground/40 sm:ml-8" : "bg-ground/70"}`}>
              <p className="text-sm font-semibold">
                <span className="mr-2 font-heading text-ink-faint">{item.followUp ? `↳ ${t.followUp}` : `${item.sequence}.`}</span>
                {item.question}
              </p>
              {item.rationale && (
                <p className="mt-2 text-sm text-ink-soft">
                  <span className="mr-1.5 inline-block rounded bg-black px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gold">{t.why}</span>
                  {item.rationale[uiLang]}
                </p>
              )}
              {note && (
                <p className="mt-2 border-l-2 border-gold pl-2.5 text-sm">
                  <span className="font-semibold">{t.result}: </span>
                  {note}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function InterviewFeedback({
  interviewId,
  initialReport,
  t,
  difficultyLabels,
  newInterviewLabel,
  backLabel,
  review = [],
  uiLang = "de",
}: {
  interviewId: string;
  initialReport: FeedbackReport | null;
  t: Dictionary["feedback"];
  difficultyLabels: Dictionary["enums"]["difficulty"];
  newInterviewLabel: string;
  backLabel: string;
  review?: ReviewItem[];
  uiLang?: "de" | "en";
}) {
  const router = useRouter();
  const [report, setReport] = useState<FeedbackReport | null>(initialReport);
  const [state, setState] = useState<"idle" | "loading" | "error" | "tooShort">(initialReport ? "idle" : "loading");

  const apply = useCallback(
    (outcome: FetchOutcome) => {
      if (outcome.kind === "unauthenticated") {
        router.push("/login");
        return;
      }
      if (outcome.kind === "ok") setReport(outcome.report);
      setState(outcome.kind === "ok" ? "idle" : outcome.kind);
    },
    [router],
  );

  const load = useCallback(() => requestFeedback(interviewId).then(apply), [interviewId, apply]);

  // Generate the report on first view when the server didn't already have one.
  useEffect(() => {
    if (initialReport) return;
    let cancelled = false;
    requestFeedback(interviewId).then((outcome) => {
      if (!cancelled) apply(outcome);
    });
    return () => {
      cancelled = true;
    };
  }, [initialReport, interviewId, apply]);

  const actions = (
    <div className="flex flex-wrap gap-3">
      <Link href="/interview/setup" className={buttonClass("goldGlow")}>
        {newInterviewLabel}
        <IconArrowRight size={18} />
      </Link>
      <Link href="/dashboard" className={buttonClass("secondary")}>
        {backLabel}
      </Link>
    </div>
  );

  if (state === "loading") {
    return (
      <div className={`${cardBoldClass} flex items-center gap-4 p-6`} role="status" aria-live="polite">
        <span className="h-10 w-10 shrink-0 animate-spin rounded-full border-4 border-border border-t-red" aria-hidden="true" />
        <div>
          <p className="font-bold">{t.evaluating}</p>
          <p className="text-sm text-ink-soft">{t.evaluatingSub}</p>
        </div>
      </div>
    );
  }

  if (state === "error" || state === "tooShort" || !report) {
    return (
      <div className={`${cardBoldClass} flex flex-col gap-4 p-6`}>
        <p className="font-semibold">{state === "tooShort" ? t.tooShort : t.unavailable}</p>
        <div className="flex flex-wrap gap-3">
          {state === "error" && (
            <Button
              type="button"
              variant="dark"
              onClick={() => {
                setState("loading");
                load();
              }}
            >
              {t.retry}
            </Button>
          )}
          {actions}
        </div>
      </div>
    );
  }

  const band = bandFor(report.levelScore);

  return (
    <div className="fade-up flex flex-col gap-5">
      {/* ---------- Score header ---------- */}
      <section className="relative overflow-hidden rounded-2xl bg-black p-6 text-white sm:p-8">
        <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1.5" aria-hidden="true" />
        <div className="hero-grid absolute inset-0" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <ScoreRing value={report.levelScore} />
          <div className="flex-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
              {t.levelScoreLabel.replace("{level}", difficultyLabels[report.difficulty])}
            </span>
            <h2 className="display-heavy mt-2 text-[clamp(1.8rem,3.5vw,2.6rem)]">
              {t.bands[band]}
              <span className="text-gold">.</span>
            </h2>
            <p className="mt-3 max-w-xl text-white/75">{report.summary}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="flex items-center gap-2" title={t.jobReadyHint}>
                <IconTarget size={16} className="text-gold" />
                <span className="text-white/60">{t.jobReadyLabel}:</span>
                <span className="font-bold">{report.jobReadyScore}</span>
              </span>
              <span className="text-white/50">{t.answeredLabel.replace("{n}", String(report.answeredCount))}</span>
            </div>
            <p className="mt-1 text-xs text-white/40">{t.jobReadyHint}</p>
          </div>
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className={`${cardBoldClass} p-6`}>
        <SectionTitle accent="bg-black">{t.categoriesTitle}</SectionTitle>
        <ul className="mt-5 flex flex-col gap-5">
          {CATEGORY_ORDER.map((key) => {
            const c = report.categories[key];
            return (
              <li key={key}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold">{t.categories[key]}</span>
                  <span className="text-sm">
                    <span className="font-heading text-lg font-bold">{c.levelScore}</span>
                    <span className="ml-2 text-xs text-ink-faint" title={t.jobReadyLabel}>
                      ({c.score})
                    </span>
                  </span>
                </div>
                <div
                  className="relative mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-border"
                  role="progressbar"
                  aria-label={t.categories[key]}
                  aria-valuenow={c.levelScore}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`h-full rounded-full ${c.levelScore >= 70 ? "bg-black" : c.levelScore >= 50 ? "bg-gold" : "bg-red"}`}
                    style={{ width: `${c.levelScore}%` }}
                  />
                  {/* thin marker at the job-ready score */}
                  <span className="absolute inset-y-0 w-0.5 bg-red" style={{ left: `calc(${c.score}% - 1px)` }} aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-sm text-ink-soft">{c.reason}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {report.delivery && <DeliverySection d={report.delivery} t={t.delivery} />}
      {!report.delivery && report.deliveryTooShort && (
        <p className={`${cardClass} px-5 py-4 text-sm text-ink-soft`}>
          🎤 <span className="font-semibold text-ink">{t.delivery.title}:</span> {t.delivery.tooShort}
        </p>
      )}

      {/* ---------- Strengths + quick recommendations ---------- */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className={`${cardClass} p-6`}>
          <SectionTitle accent="bg-gold">{t.strengthsTitle}</SectionTitle>
          <ul className="mt-4 flex flex-col gap-3">
            {report.strengths.map((s) => (
              <li key={s} className="flex gap-3 text-sm">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-black">
                  <IconCheck size={12} strokeWidth={3} />
                </span>
                {s}
              </li>
            ))}
          </ul>
        </section>
        <section className={`${cardClass} p-6`}>
          <SectionTitle accent="bg-red">{t.recommendationsTitle}</SectionTitle>
          <ul className="mt-4 flex flex-col gap-3">
            {report.recommendations.map((r) => (
              <li key={r} className="flex gap-3 text-sm">
                <IconArrowRight size={16} className="mt-0.5 shrink-0 text-red" />
                {r}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ---------- Corrections ---------- */}
      <section className={`${cardBoldClass} p-6`}>
        <SectionTitle accent="bg-red">{t.correctionsTitle}</SectionTitle>
        {report.corrections.length === 0 ? (
          <p className="mt-4 text-sm font-medium text-ink-soft">{t.noCorrections}</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {report.corrections.map((c, i) => (
              <li key={i} className="rounded-lg border border-border bg-ground/60 p-4">
                <span className="inline-block rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                  {t.correctionTypes[c.type]}
                </span>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <p className="text-sm">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{t.youSaid}</span>
                    <span className="text-red-dark line-through decoration-red/60 decoration-2">{c.original}</span>
                  </p>
                  <p className="text-sm">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-ink-faint">{t.better}</span>
                    <span className="font-semibold text-ink underline decoration-gold decoration-[3px] underline-offset-4">{c.corrected}</span>
                  </p>
                </div>
                <p className="mt-2 text-sm text-ink-soft">{c.explanation}</p>
              </li>
            ))}
          </ul>
        )}

        {report.repeatedWords.length > 0 && (
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-sm font-semibold">{t.repeatedTitle}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {report.repeatedWords.map((w) => (
                <span key={w.word} className="rounded-full border border-border bg-card px-3 py-1 text-sm">
                  {w.word} <span className="font-bold text-red">×{w.count}</span>
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-faint">{t.repeatedHint}</p>
          </div>
        )}
      </section>

      {review.some((r) => r.rationale) && (
        <QuestionReview items={review} notes={new Map((report.topicNotes ?? []).map((n) => [n.topicId, n.note]))} t={t.review} uiLang={uiLang} />
      )}

      {/* ---------- Tips ---------- */}
      <section className="relative overflow-hidden rounded-2xl bg-black p-6 text-white">
        <div className="flag-stripe-dark absolute inset-x-0 top-0 h-1" aria-hidden="true" />
        <BauhausShapes onDark className="pointer-events-none absolute -right-4 -top-2 hidden h-20 w-auto opacity-80 sm:block" />
        <h3 className="flex items-center gap-2 text-base font-bold">
          <IconSparkle size={18} className="text-gold" />
          {t.tipsTitle}
        </h3>
        <ol className={`mt-5 grid gap-4 ${report.tips.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {report.tips.map((tip, i) => (
            <li key={tip.title} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                  ["bg-white text-black", "bg-red text-white", "bg-gold text-black"][i % 3]
                }`}
              >
                {i + 1}
              </span>
              <p className="mt-3 font-semibold">{tip.title}</p>
              <p className="mt-1 text-sm text-white/70">{tip.detail}</p>
              {tip.basedOn && (
                <p className="mt-3 border-l-2 border-gold/60 pl-2.5 text-xs italic text-white/55">
                  {t.tipBasedOn}: „{tip.basedOn}“
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>

      {actions}
    </div>
  );
}
