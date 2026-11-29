import { prisma } from "@/lib/prisma";
import { JOB_FIELDS, classifyJob, isJobFieldKey, type JobFieldKey } from "./fields";
import { detectGermanRequirement, extractSkills } from "./parse";
import { fetchArbeitnow, searchBundesagentur, loadBundesagenturJob, type FetchedJob, type BaListItem } from "./sources";

/*
 * The daily job sync (run by Vercel Cron, or `npm run jobs:fetch` locally).
 *   1. Arbeitnow: newest listings, Germany only, tagged with a field.
 *   2. Bundesagentur: per field that at least one candidate chose, search the
 *      field's terms; fetch full descriptions only for NEW listings.
 *   3. Cleanup: listings older than 30 days or no longer seen for 7 days.
 * Works within a time budget so it fits the free plan's function limit;
 * whatever doesn't fit is simply picked up by the next day's run.
 */

const KEEP_DAYS = 30;
const UNSEEN_DAYS = 7;
const BA_NEW_PER_FIELD = 15;
const BA_CONCURRENCY = 4;

export interface SyncResult {
  fields: string[];
  arbeitnow: { fetched: number; inField: number; created: number };
  bundesagentur: { found: number; created: number; skippedForTime: number };
  deleted: number;
  ms: number;
}

async function activeFields(): Promise<JobFieldKey[]> {
  const rows = await prisma.candidateProfile.findMany({ where: { NOT: { jobFields: { isEmpty: true } } }, select: { jobFields: true } });
  return [...new Set(rows.flatMap((r) => r.jobFields))].filter(isJobFieldKey);
}

function toRow(job: FetchedJob, field: JobFieldKey, now: Date) {
  const text = `${job.title}\n${job.description}`;
  const german = detectGermanRequirement(text);
  return {
    source: job.source,
    externalId: job.externalId,
    title: job.title.slice(0, 300),
    companyNameRaw: job.company?.slice(0, 200) ?? null,
    location: job.location?.slice(0, 200) ?? null,
    rawDescription: job.description.slice(0, 20_000),
    url: job.url,
    field,
    remote: job.remote,
    visaSponsorship: job.visaSponsorship,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    postedAt: job.postedAt,
    lastSeenAt: now,
    requiredSkills: extractSkills(text),
    germanRequirement: german.requirement,
  };
}

/** Inserts new listings and refreshes lastSeenAt for known ones. Returns how many were created. */
async function store(rows: ReturnType<typeof toRow>[], now: Date): Promise<number> {
  if (!rows.length) return 0;
  const bySource = new Map<string, string[]>();
  for (const r of rows) bySource.set(r.source, [...(bySource.get(r.source) ?? []), r.externalId]);
  for (const [source, ids] of bySource) {
    await prisma.jobPosting.updateMany({ where: { source, externalId: { in: ids } }, data: { lastSeenAt: now } });
  }
  const created = await prisma.jobPosting.createMany({ data: rows, skipDuplicates: true });
  return created.count;
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await fn(items[idx]);
      }
    }),
  );
  return out;
}

export async function runDailyJobSync(opts: { timeBudgetMs?: number; fields?: JobFieldKey[] } = {}): Promise<SyncResult> {
  const started = Date.now();
  const budget = opts.timeBudgetMs ?? 45_000;
  const timeLeft = () => budget - (Date.now() - started);
  const now = new Date();
  const fields = opts.fields ?? (await activeFields());

  // ---- 1. Arbeitnow (one request set covers every field)
  const anJobs = await fetchArbeitnow(3);
  const anRows = anJobs
    .map((j) => ({ j, field: classifyJob({ title: j.title, tags: j.tags, description: j.description }) }))
    .filter((x): x is { j: FetchedJob; field: JobFieldKey } => x.field !== null)
    .map(({ j, field }) => toRow(j, field, now));
  const anCreated = await store(anRows, now);

  // ---- 2. Bundesagentur, per active field
  let baFound = 0;
  let baCreated = 0;
  let skippedForTime = 0;
  for (const field of fields) {
    if (timeLeft() < 8_000) {
      skippedForTime++;
      continue;
    }
    const hits = new Map<string, BaListItem>();
    for (const q of JOB_FIELDS[field].baQueries) {
      for (const item of await searchBundesagentur(q)) hits.set(item.referenznummer, item);
    }
    baFound += hits.size;
    const ids = [...hits.keys()];
    const known = new Set(
      (await prisma.jobPosting.findMany({ where: { source: "bundesagentur", externalId: { in: ids } }, select: { externalId: true } })).map(
        (r) => r.externalId!,
      ),
    );
    if (known.size) {
      await prisma.jobPosting.updateMany({ where: { source: "bundesagentur", externalId: { in: [...known] } }, data: { lastSeenAt: now } });
    }
    const fresh = ids.filter((id) => !known.has(id)).slice(0, BA_NEW_PER_FIELD);
    const loaded = await mapLimit(fresh, BA_CONCURRENCY, async (id) => (timeLeft() > 5_000 ? loadBundesagenturJob(hits.get(id)!) : null));
    const rows = loaded
      .filter((j): j is FetchedJob => j !== null)
      // The search was already field-specific; keep the queried field when the title alone is ambiguous.
      .map((j) => toRow(j, classifyJob({ title: j.title, occupation: j.occupation, description: j.description }) ?? field, now));
    baCreated += await store(rows, now);
  }

  // ---- 3. Cleanup (JobMatch rows cascade). Jobs a candidate practised an
  // interview for are kept, so their history keeps the job title and link.
  const deleted = await prisma.jobPosting.deleteMany({
    where: {
      source: { not: null },
      interviews: { none: {} },
      OR: [
        { postedAt: { lt: new Date(now.getTime() - KEEP_DAYS * 86_400_000) } },
        { lastSeenAt: { lt: new Date(now.getTime() - UNSEEN_DAYS * 86_400_000) } },
      ],
    },
  });

  return {
    fields,
    arbeitnow: { fetched: anJobs.length, inField: anRows.length, created: anCreated },
    bundesagentur: { found: baFound, created: baCreated, skippedForTime },
    deleted: deleted.count,
    ms: Date.now() - started,
  };
}
