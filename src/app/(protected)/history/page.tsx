import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n/getUiLanguage";
import { getInterviewHistory, HISTORY_PAGE_SIZE, type HistoryRow, type HistoryStatus } from "@/lib/interview/history";
import type { Dictionary, UiLanguage } from "@/lib/i18n/dictionaries";
import { AppShell, PageHeader } from "@/components/AppShell";
import { buttonClass, cardBoldClass } from "@/components/ui/styles";
import { IconArrowRight, IconChat } from "@/components/ui/Icons";
import { DeleteInterviewButton } from "@/components/DeleteInterviewButton";

function formatDate(iso: string | null, ui: UiLanguage) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(ui === "de" ? "de-DE" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Berlin",
  }).format(new Date(iso));
}

const STATUS_STYLE: Record<HistoryStatus, string> = {
  rated: "bg-black text-gold",
  unrated: "bg-gold-tint text-ink",
  tooShort: "bg-border text-ink-soft",
  unfinished: "bg-red-tint text-red-dark",
  cancelled: "border border-border bg-ground text-ink-faint",
};

function actionFor(row: HistoryRow, t: Dictionary["history"]) {
  if (row.status === "unfinished") return { label: t.continue, variant: "primary" as const };
  if (row.status === "unrated") return { label: t.rate, variant: "dark" as const };
  return { label: t.open, variant: "secondary" as const };
}

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) redirect("/login");

  const profile = await prisma.candidateProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!profile) redirect("/login");

  const { show } = await searchParams;
  const requested = Number.parseInt(show ?? "", 10);
  const [{ lang, t }, history] = await Promise.all([
    getDictionary(),
    getInterviewHistory(profile.id, Number.isFinite(requested) ? requested : HISTORY_PAGE_SIZE),
  ]);
  const h = t.history;

  return (
    <AppShell active="history">
      <div className="fade-up">
        <PageHeader eyebrow={`09 — ${t.nav.sectionMain}`} title={h.title} subtitle={h.subtitle} />

        {history.items.length === 0 ? (
          <div className={`${cardBoldClass} flex flex-col items-start gap-4 p-8`}>
            <p className="font-semibold">{h.empty}</p>
            <Link href="/interview/setup" className={buttonClass("goldGlow")}>
              <IconChat size={18} />
              {h.emptyCta}
            </Link>
          </div>
        ) : (
          <div className={`${cardBoldClass} overflow-hidden`}>
            {/* Desktop: table */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead>
                <tr className="border-b-2 border-black bg-ground text-[11px] uppercase tracking-wider text-ink-soft">
                  <th className="px-5 py-3 font-bold">{h.colDate}</th>
                  <th className="px-5 py-3 font-bold">{h.colInterview}</th>
                  <th className="px-5 py-3 font-bold">{h.colAnswers}</th>
                  <th className="px-5 py-3 font-bold">{h.colStatus}</th>
                  <th className="px-5 py-3 font-bold">{h.colScore}</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {history.items.map((row) => {
                  const action = actionFor(row, h);
                  return (
                    <tr key={row.interviewId} className="border-b border-border last:border-0 hover:bg-ground/60">
                      <td className="px-5 py-4 whitespace-nowrap">{formatDate(row.date, lang)}</td>
                      <td className="px-5 py-4">
                        <span className="font-semibold">{t.enums.interviewType[row.type]}</span>
                        {row.jobTitle && <span className="block max-w-xs truncate text-xs font-medium text-ink">{row.jobTitle}</span>}
                        {row.practiceFocus && (
                          <span className="block text-xs font-medium text-ink">
                            {h.practiceLabel.replace("{focus}", t.feedback.categories[row.practiceFocus])}
                          </span>
                        )}
                        <span className="block text-xs text-ink-faint">
                          {t.enums.language[row.language]} · {t.enums.difficulty[row.difficulty]}
                        </span>
                      </td>
                      <td className="px-5 py-4">{row.answered}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_STYLE[row.status]}`}>{h.status[row.status]}</span>
                      </td>
                      <td className="px-5 py-4">
                        {row.levelScore !== null ? (
                          <>
                            <span className="font-heading text-xl font-bold">{row.levelScore}</span>
                            <span className="ml-2 text-xs text-ink-faint">
                              {h.jobReadyShort} {row.jobReadyScore}
                            </span>
                          </>
                        ) : (
                          <span className="text-ink-faint">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className="inline-flex items-center justify-end gap-1">
                          <Link href={`/interview/${row.interviewId}`} className={buttonClass(action.variant, "px-3.5 py-1.5 text-xs")}>
                            {action.label}
                            <IconArrowRight size={14} />
                          </Link>
                          <DeleteInterviewButton interviewId={row.interviewId} t={h} compact />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile: cards */}
            <ul className="divide-y divide-border md:hidden">
              {history.items.map((row) => {
                const action = actionFor(row, h);
                return (
                  <li key={row.interviewId} className="flex items-center gap-1 pr-2">
                    <Link href={`/interview/${row.interviewId}`} className="flex min-w-0 flex-1 items-center gap-4 p-4 hover:bg-ground/60">
                      <span className="flex-1">
                        <span className="flex items-center gap-2">
                          <span className="font-semibold">{t.enums.interviewType[row.type]}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[row.status]}`}>{h.status[row.status]}</span>
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-faint">
                          {formatDate(row.date, lang)} · {t.enums.language[row.language]} · {t.enums.difficulty[row.difficulty]} · {row.answered}{" "}
                          {h.colAnswers}
                        </span>
                      </span>
                      {row.levelScore !== null ? (
                        <span className="font-heading text-2xl font-bold">{row.levelScore}</span>
                      ) : (
                        <span className="text-xs font-semibold text-red">{action.label}</span>
                      )}
                    </Link>
                    <DeleteInterviewButton interviewId={row.interviewId} t={h} compact />
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {history.hasMore && (
          <div className="mt-6 flex justify-center">
            <Link href={`/history?show=${history.shown + HISTORY_PAGE_SIZE}`} scroll={false} className={buttonClass("secondary")}>
              {h.loadMore}
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
