import { htmlToText, isGermanLocation, isLikelyInGermany, detectRemote, detectVisa } from "./parse";

/*
 * Job sources. Both are free and need no account:
 *   - Arbeitnow public job board API (asks for a link back; contact them
 *     before commercial use — see their API terms).
 *   - Bundesagentur für Arbeit "Jobsuche" (public client id documented by the
 *     bundesAPI project; search via v6, full description via v4 jobdetails).
 * Each returns jobs in one normalized shape.
 */

export interface FetchedJob {
  source: "arbeitnow" | "bundesagentur";
  externalId: string;
  title: string;
  company: string | null;
  location: string | null;
  description: string;
  url: string;
  tags: string[];
  occupation: string | null;
  remote: boolean;
  visaSponsorship: boolean;
  postedAt: Date | null;
  salaryMin: number | null;
  salaryMax: number | null;
}

const USER_AGENT = "NordStern-JobFetcher/1.0 (+daily job sync)";

async function getJson<T>(url: string, headers: Record<string, string> = {}, timeoutMs = 20_000): Promise<T | null> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...headers }, signal: AbortSignal.timeout(timeoutMs) });
      if (res.ok) return (await res.json()) as T;
      console.error(`job source ${res.status} for ${url}`);
      if (res.status < 500 && res.status !== 429) return null;
    } catch (err) {
      console.error(`job source failed for ${url}:`, err instanceof Error ? err.name : err);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return null;
}

// ---------------------------------------------------------------- Arbeitnow

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number;
}
interface ArbeitnowPage {
  data: ArbeitnowJob[];
  links: { next: string | null };
}

const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";

/** Newest `pages` × 300 jobs, restricted to Germany (or Germany-based remote roles). */
export async function fetchArbeitnow(pages = 3): Promise<FetchedJob[]> {
  const visaSlugs = new Set<string>();
  const visaPage = await getJson<ArbeitnowPage>(`${ARBEITNOW_URL}?visa_sponsorship=true`);
  for (const j of visaPage?.data ?? []) visaSlugs.add(j.slug);

  const jobs: FetchedJob[] = [];
  for (let page = 1; page <= pages; page++) {
    const data = await getJson<ArbeitnowPage>(`${ARBEITNOW_URL}?page=${page}`);
    if (!data?.data?.length) break;
    for (const j of data.data) {
      const description = htmlToText(j.description ?? "");
      const inGermany =
        isLikelyInGermany(j.location ?? "", description) ||
        (j.remote && !isGermanLocation(j.location ?? "") && /\b(germany|deutschland)\b/i.test(description));
      if (!inGermany) continue;
      jobs.push({
        source: "arbeitnow",
        externalId: j.slug,
        title: j.title.trim(),
        company: j.company_name || null,
        location: j.location || (j.remote ? "Remote" : null),
        description,
        url: j.url,
        tags: [...(j.tags ?? []), ...(j.job_types ?? [])],
        occupation: null,
        remote: Boolean(j.remote) || detectRemote(description),
        visaSponsorship: visaSlugs.has(j.slug) || detectVisa(description),
        postedAt: j.created_at ? new Date(j.created_at * 1000) : null,
        salaryMin: null,
        salaryMax: null,
      });
    }
    if (!data.links?.next) break;
  }
  return jobs;
}

// ---------------------------------------------------------------- Bundesagentur für Arbeit

const BA_BASE = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service";
const BA_HEADERS = { "X-API-Key": "jobboerse-jobsuche" };

interface BaListItem {
  stellenangebotsTitel: string;
  firma?: string;
  referenznummer: string;
  hauptberuf?: string;
  datumErsteVeroeffentlichung?: string;
  gehaltsspanneVon?: number;
  gehaltsspanneBis?: number;
  stellenlokationen?: { adresse?: { ort?: string; region?: string; land?: string } }[];
}
interface BaList {
  ergebnisliste?: BaListItem[];
}
interface BaDetails {
  stellenangebotsBeschreibung?: string;
}

/** Search results only (no description) — newest postings of the last `days` days. */
export async function searchBundesagentur(query: string, size = 25, days = 7): Promise<BaListItem[]> {
  const params = new URLSearchParams({ was: query, angebotsart: "1", size: String(size), page: "1", veroeffentlichtseit: String(days) });
  const data = await getJson<BaList>(`${BA_BASE}/pc/v6/jobs?${params}`, BA_HEADERS);
  // The Bundesagentur also lists jobs abroad (e.g. Austria) — keep Germany only.
  return (data?.ergebnisliste ?? []).filter((item) => {
    const land = item.stellenlokationen?.[0]?.adresse?.land;
    return !land || land.toUpperCase() === "DEUTSCHLAND";
  });
}

/** Turns a search hit into a full job by fetching its description. */
export async function loadBundesagenturJob(item: BaListItem): Promise<FetchedJob | null> {
  const encoded = Buffer.from(item.referenznummer, "utf8").toString("base64");
  const details = await getJson<BaDetails>(`${BA_BASE}/pc/v4/jobdetails/${encoded}`, BA_HEADERS);
  const description = htmlToText(details?.stellenangebotsBeschreibung ?? "");
  if (!description) return null;
  const place = item.stellenlokationen?.[0]?.adresse;
  return {
    source: "bundesagentur",
    externalId: item.referenznummer,
    title: item.stellenangebotsTitel.trim(),
    company: item.firma ?? null,
    location: place?.ort ?? place?.region ?? "Deutschland",
    description,
    url: `https://www.arbeitsagentur.de/jobsuche/jobdetail/${encodeURIComponent(item.referenznummer)}`,
    tags: [],
    occupation: item.hauptberuf ?? null,
    remote: detectRemote(description),
    visaSponsorship: detectVisa(description),
    postedAt: item.datumErsteVeroeffentlichung ? new Date(item.datumErsteVeroeffentlichung) : null,
    salaryMin: item.gehaltsspanneVon ? Math.round(item.gehaltsspanneVon) : null,
    salaryMax: item.gehaltsspanneBis ? Math.round(item.gehaltsspanneBis) : null,
  };
}

export type { BaListItem };
