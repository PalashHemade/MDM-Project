// Runs the daily job sync once, locally: `npm run jobs:fetch`
// Optional: `npm run jobs:fetch -- software_it mechanical` to limit to fields.
import "dotenv/config";
import { runDailyJobSync } from "@/lib/jobs/ingest";
import { rateActiveProfiles } from "@/lib/jobs/daily-rating";
import { isJobFieldKey } from "@/lib/jobs/fields";
import { prisma } from "@/lib/prisma";

async function main() {
  const fields = process.argv.slice(2).filter(isJobFieldKey);
  const sync = await runDailyJobSync({ timeBudgetMs: 120_000, ...(fields.length ? { fields } : {}) });
  console.log("sync:", JSON.stringify(sync, null, 2));
  if (!process.argv.includes("--no-rating")) {
    const ratings = await rateActiveProfiles({ timeBudgetMs: 180_000 });
    console.log("ratings:", JSON.stringify(ratings, null, 2));
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
