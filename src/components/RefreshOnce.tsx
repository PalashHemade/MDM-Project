"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Refreshes the current server page ONCE after `ms` — used while AI ratings
 * are being generated in the background. Never loops: if ratings are still
 * missing after the refresh (e.g. Gemini is down), the page simply stays as is.
 */
export function RefreshOnce({ ms }: { ms: number }) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    const id = setTimeout(() => {
      done.current = true;
      router.refresh();
    }, ms);
    return () => clearTimeout(id);
  }, [ms, router]);
  return null;
}
