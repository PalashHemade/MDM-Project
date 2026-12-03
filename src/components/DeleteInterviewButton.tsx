"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface DeleteText {
  delete: string;
  deleteConfirm: string;
  deleteYes: string;
  deleteNo: string;
  deleting: string;
  deleteError: string;
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
    </svg>
  );
}

/**
 * Delete with an inline confirmation (no browser dialog). After deleting, either refreshes
 * the current list or navigates away (when the deleted interview is the page itself).
 */
export function DeleteInterviewButton({
  interviewId,
  t,
  redirectTo,
  compact = false,
}: {
  interviewId: string;
  t: DeleteText;
  /** Navigate here after deleting; otherwise the current page is refreshed. */
  redirectTo?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "confirm" | "deleting" | "error">("idle");

  async function remove() {
    setState("deleting");
    try {
      const res = await fetch(`/api/interviews/${interviewId}`, { method: "DELETE" });
      if (res.status === 401) return router.push("/login");
      // 404 = already gone (e.g. deleted in another tab) — same result for the user.
      if (!res.ok && res.status !== 404) throw new Error();
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    } catch {
      setState("error");
    }
  }

  if (state === "confirm" || state === "deleting") {
    return (
      <span className="inline-flex flex-wrap items-center gap-2 text-xs" role="group" aria-label={t.deleteConfirm}>
        <span className="font-semibold text-red-dark">{t.deleteConfirm}</span>
        <button
          type="button"
          onClick={remove}
          disabled={state === "deleting"}
          className="cursor-pointer rounded-md bg-red px-2.5 py-1 font-bold text-white hover:bg-red-dark disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {state === "deleting" ? t.deleting : t.deleteYes}
        </button>
        <button
          type="button"
          onClick={() => setState("idle")}
          disabled={state === "deleting"}
          className="cursor-pointer rounded-md border border-border px-2.5 py-1 font-semibold hover:bg-ground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {t.deleteNo}
        </button>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => setState("confirm")}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-semibold text-ink-faint transition-colors hover:text-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${compact ? "p-1.5" : "px-2 py-1"}`}
        aria-label={t.delete}
        title={t.delete}
      >
        <TrashIcon />
        {!compact && t.delete}
      </button>
      {state === "error" && (
        <span role="alert" className="text-xs font-semibold text-red-dark">
          {t.deleteError}
        </span>
      )}
    </span>
  );
}
