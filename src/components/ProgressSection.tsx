"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary, UiLanguage } from "@/lib/i18n/dictionaries";
import type { LanguageProgress, TrendPoint } from "@/lib/interview/history";
import type { FeedbackCategory } from "@/lib/interview/feedback";
import { cardBoldClass } from "@/components/ui/styles";

type Lang = "DE" | "EN";
const CATEGORY_ORDER: FeedbackCategory[] = ["intent", "grammar", "vocabulary", "structure", "register"];

/** Only plain strings — this is a client component, so no functions may cross the boundary. */
export type ProgressText = Pick<
  Dictionary["dashboard"],
  "progressTitle" | "progressSub" | "progressNeedMore" | "progressEmpty" | "showTable" | "tableDate" | "weakestTitle" | "weakestAvg" | "weakestAvgOne"
>;

// Fixed zone so server and browser render identical dates (no hydration mismatch).
function formatDate(iso: string, ui: UiLanguage, withYear = false) {
  return new Intl.DateTimeFormat(ui === "de" ? "de-DE" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "Europe/Berlin",
  }).format(new Date(iso));
}

// ---------------------------------------------------------------- chart geometry
// The SVG is drawn at its real pixel width (measured), so text stays 11px on
// every screen instead of shrinking with a scaled viewBox.
const PAD = { left: 34, right: 44, top: 18, bottom: 30 };
const Y_TICKS = [0, 25, 50, 75, 100];

export function TrendChart({
  points,
  ui,
  t,
  difficultyLabels,
  levelLabel,
}: {
  points: TrendPoint[];
  ui: UiLanguage;
  t: ProgressText;
  difficultyLabels: Dictionary["enums"]["difficulty"];
  levelLabel: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(260, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = W < 480 ? 200 : 220;
  const PLOT_W = W - PAD.left - PAD.right;
  const PLOT_H = H - PAD.top - PAD.bottom;
  const xAt = (i: number, count: number) => PAD.left + (count === 1 ? PLOT_W / 2 : (i / (count - 1)) * PLOT_W);
  const yAt = (v: number) => PAD.top + PLOT_H - (v / 100) * PLOT_H;

  const n = points.length;
  const coords = points.map((p, i) => ({ x: xAt(i, n), y: yAt(p.jobReadyScore) }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x} ${c.y}`).join(" ");
  const area = n > 1 ? `${line} L${coords[n - 1].x} ${yAt(0)} L${coords[0].x} ${yAt(0)} Z` : "";

  // Date labels need ~80px each; show only as many as fit so they never collide.
  const maxLabels = Math.max(2, Math.floor(PLOT_W / 80));
  const labelEvery = Math.max(1, Math.ceil(n / maxLabels));
  const showLabel = (i: number) => i === n - 1 || (i % labelEvery === 0 && n - 1 - i >= labelEvery / 2);

  function nearestIndex(clientX: number, rect: DOMRect) {
    const x = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    coords.forEach((c, i) => {
      if (Math.abs(c.x - x) < Math.abs(coords[best].x - x)) best = i;
    });
    return best;
  }

  const activePoint = active !== null ? points[active] : null;
  const activeCoord = active !== null ? coords[active] : null;

  return (
    <div ref={wrapRef} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="block max-w-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-gold"
        role="img"
        aria-label={`${t.progressTitle}: ${points.map((p) => `${formatDate(p.date, ui)} ${p.jobReadyScore}`).join(", ")}`}
        tabIndex={0}
        onPointerMove={(e) => setActive(nearestIndex(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive(n - 1)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? n - 1) - 1));
          if (e.key === "ArrowRight") setActive((a) => Math.min(n - 1, (a ?? 0) + 1));
        }}
      >
        {/* recessive hairline grid + y ticks */}
        {Y_TICKS.map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={yAt(v)} y2={yAt(v)} stroke="var(--border-c)" strokeWidth={1} />
            <text x={PAD.left - 8} y={yAt(v)} textAnchor="end" dominantBaseline="middle" className="fill-ink-faint text-[11px]">
              {v}
            </text>
          </g>
        ))}

        {/* x labels */}
        {points.map((p, i) =>
          showLabel(i) ? (
            <text key={p.interviewId} x={coords[i].x} y={H - 8} textAnchor="middle" className="fill-ink-faint text-[11px]">
              {formatDate(p.date, ui)}
            </text>
          ) : null,
        )}

        {/* area wash + line */}
        {area && <path d={area} fill="var(--red)" opacity={0.1} />}
        {n > 1 && <path d={line} fill="none" stroke="var(--red)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}

        {/* crosshair */}
        {activeCoord && (
          <line x1={activeCoord.x} x2={activeCoord.x} y1={PAD.top} y2={yAt(0)} stroke="var(--ink-faint)" strokeWidth={1} />
        )}

        {/* markers with a 2px surface ring */}
        {coords.map((c, i) => (
          <circle
            key={points[i].interviewId}
            cx={c.x}
            cy={c.y}
            r={active === i ? 6 : 4}
            fill="var(--red)"
            stroke="var(--card)"
            strokeWidth={2}
          />
        ))}

        {/* value at the end of the line */}
        {n > 0 && (
          <text x={coords[n - 1].x + 10} y={coords[n - 1].y} dominantBaseline="middle" className="fill-ink text-[13px] font-bold">
            {points[n - 1].jobReadyScore}
          </text>
        )}
      </svg>

      {/* tooltip: value leads, labels follow */}
      {activePoint && activeCoord && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-black px-3 py-2 text-xs text-white shadow-lg"
          style={{ left: `${(activeCoord.x / W) * 100}%`, top: `${(activeCoord.y / H) * 100}%`, marginTop: -12 }}
          role="status"
        >
          <span className="flex items-center gap-2">
            <span className="h-0.5 w-3 rounded bg-red" aria-hidden="true" />
            <span className="font-heading text-base font-bold">{activePoint.jobReadyScore}</span>
            <span className="text-white/60">Job-ready</span>
          </span>
          <span className="mt-0.5 block whitespace-nowrap text-white/70">
            {formatDate(activePoint.date, ui, true)} · {levelLabel} {activePoint.levelScore} ({difficultyLabels[activePoint.difficulty]})
          </span>
        </div>
      )}
    </div>
  );
}

export function ProgressSection({
  progress,
  defaultLanguage,
  ui,
  t,
  categoryLabels,
  difficultyLabels,
  languageLabels,
  levelLabel,
}: {
  progress: Record<Lang, LanguageProgress>;
  defaultLanguage: Lang;
  ui: UiLanguage;
  t: ProgressText;
  categoryLabels: Dictionary["feedback"]["categories"];
  difficultyLabels: Dictionary["enums"]["difficulty"];
  languageLabels: Dictionary["enums"]["language"];
  levelLabel: string;
}) {
  const [lang, setLang] = useState<Lang>(defaultLanguage);
  const data = progress[lang];

  return (
    <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      {/* ---------- Progress chart ---------- */}
      <div className={`${cardBoldClass} p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{t.progressTitle}</h2>
            <p className="text-sm text-ink-soft">{t.progressSub}</p>
          </div>
          <div className="flex rounded-full bg-ground p-1 ring-1 ring-border" role="group" aria-label={t.progressTitle}>
            {(["DE", "EN"] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  lang === l ? "bg-black text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {languageLabels[l]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          {data.points.length === 0 ? (
            <p className="rounded-lg border-2 border-dashed border-border px-4 py-10 text-center text-sm text-ink-faint">{t.progressEmpty}</p>
          ) : (
            <>
              <TrendChart points={data.points} ui={ui} t={t} difficultyLabels={difficultyLabels} levelLabel={levelLabel} />
              {data.points.length === 1 && <p className="mt-2 text-center text-sm text-ink-faint">{t.progressNeedMore}</p>}
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-xs font-semibold text-ink-soft hover:text-ink">{t.showTable}</summary>
                <table className="mt-2 w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-ink-faint">
                      <th className="py-1.5 font-semibold">{t.tableDate}</th>
                      <th className="py-1.5 font-semibold">Job-ready</th>
                      <th className="py-1.5 font-semibold">{levelLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...data.points].reverse().map((p) => (
                      <tr key={p.interviewId} className="border-b border-border/60">
                        <td className="py-1.5">{formatDate(p.date, ui, true)}</td>
                        <td className="py-1.5 font-semibold">{p.jobReadyScore}</td>
                        <td className="py-1.5">
                          {p.levelScore} <span className="text-ink-faint">({difficultyLabels[p.difficulty]})</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          )}
        </div>
      </div>

      {/* ---------- Focus area ---------- */}
      <div className={`${cardBoldClass} flex flex-col p-6`}>
        <h2 className="text-lg font-semibold">{t.weakestTitle}</h2>
        {data.weakest && data.categoryAverages ? (
          <>
            <p className="display-heavy mt-3 text-2xl text-red">{categoryLabels[data.weakest.category]}</p>
            <p className="mt-1 text-xs font-semibold text-ink-faint">
              {(Math.min(data.ratedCount, 5) === 1 ? t.weakestAvgOne : t.weakestAvg)
                .replace("{avg}", String(data.weakest.average))
                .replace("{n}", String(Math.min(data.ratedCount, 5)))}
            </p>
            <p className="mt-3 text-sm text-ink-soft">{data.weakest.latestReason}</p>
            <ul className="mt-auto flex flex-col gap-2 pt-5">
              {CATEGORY_ORDER.map((c) => {
                const avg = data.categoryAverages![c];
                const isWeakest = c === data.weakest!.category;
                return (
                  <li key={c} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-2 text-xs">
                    <span className={isWeakest ? "font-bold text-ink" : "text-ink-soft"}>{categoryLabels[c]}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-border">
                      <span className={`block h-full rounded-full ${isWeakest ? "bg-red" : "bg-black"}`} style={{ width: `${avg}%` }} />
                    </span>
                    <span className="text-right font-semibold text-ink">{avg}</span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="mt-3 text-sm text-ink-faint">{t.progressEmpty}</p>
        )}
      </div>
    </section>
  );
}
