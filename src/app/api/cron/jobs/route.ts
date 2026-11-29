import { NextRequest, NextResponse } from "next/server";
import { runDailyJobSync } from "@/lib/jobs/ingest";
import { rateActiveProfiles } from "@/lib/jobs/daily-rating";

// Vercel Cron calls this once a day (see vercel.json): first the job sync, then
// AI ratings of each candidate's top 10 with whatever time is left. Both keep
// to a shared ~55s budget so the call finishes inside the free plan's limit.
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  // Vercel sends "Authorization: Bearer <CRON_SECRET>" automatically when the env var is set.
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const started = Date.now();
    const sync = await runDailyJobSync({ timeBudgetMs: 35_000 });
    const ratings = await rateActiveProfiles({ timeBudgetMs: Math.max(0, 55_000 - (Date.now() - started)) });
    const result = { sync, ratings };
    console.log("daily job sync", JSON.stringify(result));
    return NextResponse.json(result);
  } catch (err) {
    console.error("daily job sync failed", err);
    return NextResponse.json({ error: "Job sync failed" }, { status: 500 });
  }
}
