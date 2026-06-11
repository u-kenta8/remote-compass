import type { Job } from "../types";

type HimalayasJob = {
  guid?: string;
  title?: string;
  excerpt?: string;
  description?: string;
  companyName?: string;
  companySlug?: string;
  employmentType?: string;
  minSalary?: number | null;
  maxSalary?: number | null;
  salaryPeriod?: string;
  currency?: string;
  seniority?: string;
  locationRestrictions?: string[];
  timezoneRestrictions?: string[];
  categories?: string[];
  parentCategories?: string[];
  pubDate?: number | string;
  expiryDate?: number | string;
  applicationLink?: string;
};

type HimalayasResponse = {
  jobs?: HimalayasJob[];
};

const ENDPOINT = "https://himalayas.app/jobs/api";
const PAGES = 5; // 5 pages × 20 jobs = 100 jobs scanned per refresh

export async function fetchHimalayasJobs(): Promise<Job[]> {
  const requests = Array.from({ length: PAGES }, (_, i) =>
    fetch(`${ENDPOINT}?offset=${i * 20}`, {
      headers: {
        "User-Agent":
          "remote-compass/0.1 (+https://github.com/u-kenta8/remote-compass)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    })
      .then((r) => (r.ok ? (r.json() as Promise<HimalayasResponse>) : null))
      .catch(() => null)
  );

  const responses = await Promise.all(requests);
  const all: HimalayasJob[] = [];
  for (const resp of responses) {
    if (resp?.jobs) all.push(...resp.jobs);
  }

  return all.map(normalize).filter((j): j is Job => j !== null);
}

function normalize(post: HimalayasJob): Job | null {
  const id = post.guid;
  const title = post.title;
  const company = post.companyName;
  if (!id || !title || !company) return null;

  const locs = post.locationRestrictions ?? [];
  const tzs = post.timezoneRestrictions ?? [];
  const rawRegion = [...locs, ...tzs].filter(Boolean).join(", ");

  const cats = post.categories ?? [];
  const tags = [post.seniority, ...cats.slice(0, 4), post.employmentType]
    .filter((t): t is string => Boolean(t))
    .slice(0, 6);

  const salary = formatSalary(
    post.minSalary,
    post.maxSalary,
    post.currency,
    post.salaryPeriod
  );

  return {
    id: `himalayas:${id}`,
    source: "himalayas",
    title,
    company,
    url: post.applicationLink ?? `https://himalayas.app/jobs/${id}`,
    description: stripHtml(post.excerpt ?? post.description ?? "").slice(0, 400),
    tags,
    rawRegion: rawRegion || "Worldwide",
    postedAt: toIso(post.pubDate),
    salary,
  };
}

function formatSalary(
  min: number | null | undefined,
  max: number | null | undefined,
  currency: string | undefined,
  period: string | undefined
): string | undefined {
  if (!min && !max) return undefined;
  const sym =
    currency === "USD"
      ? "$"
      : currency === "EUR"
        ? "€"
        : currency === "GBP"
          ? "£"
          : `${currency ?? ""} `;
  const fmt = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);
  const range = min && max ? `${fmt(min)}–${fmt(max)}` : fmt((min || max) as number);
  const periodLabel =
    period === "yearly" ? "/yr" : period === "monthly" ? "/mo" : "";
  return `${sym}${range}${periodLabel}`;
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function toIso(value: number | string | undefined): string {
  if (typeof value === "string" && value) return value;
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value * 1000).toISOString();
  }
  return new Date().toISOString();
}
