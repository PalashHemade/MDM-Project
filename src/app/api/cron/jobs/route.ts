import { NextRequest, NextResponse } from "next/server";
import { runDailyJobSync } from "@/lib/jobs/ingest";

// Vercel Cron calls this once a day (see vercel.json). The sync keeps its own
// ~45s time budget so it finishes inside the free plan's function limit.
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  // Vercel sends "Authorization: Bearer <CRON_SECRET>" automatically when the env var is set.
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runDailyJobSync({ timeBudgetMs: 45_000 });
    console.log("daily job sync", JSON.stringify(result));
    return NextResponse.json(result);
  } catch (err) {
    console.error("daily job sync failed", err);
    return NextResponse.json({ error: "Job sync failed" }, { status: 500 });
  }
}
