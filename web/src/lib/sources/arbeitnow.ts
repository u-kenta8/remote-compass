import type { Job } from "../types";

type ArbeitnowJob = {
  slug?: string;
  company_name?: string;
  title?: string;
  description?: string;
  remote?: boolean;
  url?: string;
  tags?: string[];
  job_types?: string[];
  location?: string;
  created_at?: number;
};

type ArbeitnowResponse = {
  data?: ArbeitnowJob[];
};

const BASE = "https://www.arbeitnow.com/api/job-board-api";
const PAGES = 3; // 3 × 100 jobs = 300 jobs scanned per refresh

export async function fetchArbeitnowJobs(): Promise<Job[]> {
  const requests = Array.from({ length: PAGES }, (_, i) =>
    fetch(`${BASE}?page=${i + 1}`, {
      headers: {
        "User-Agent":
          "remote-compass/0.1 (+https://github.com/u-kenta8/remote-compass)",
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    })
      .then((r) => (r.ok ? (r.json() as Promise<ArbeitnowResponse>) : null))
      .catch(() => null)
  );

  const responses = await Promise.all(requests);
  const all: ArbeitnowJob[] = [];
  for (const resp of responses) {
    if (resp?.data) all.push(...resp.data);
  }

  return all
    .filter((j) => j.remote !== false)
    .map(normalize)
    .filter((j): j is Job => j !== null);
}

function normalize(post: ArbeitnowJob): Job | null {
  const id = post.slug;
  const title = post.title;
  const company = post.company_name;
  if (!id || !title || !company) return null;

  return {
    id: `arbeitnow:${id}`,
    source: "arbeitnow",
    title,
    company,
    url: post.url ?? `https://www.arbeitnow.com/view/${id}`,
    description: stripHtml(post.description ?? "").slice(0, 400),
    tags: Array.isArray(post.tags) ? post.tags.slice(0, 6) : [],
    rawRegion: post.location || (post.remote ? "Remote" : ""),
    postedAt: post.created_at
      ? new Date(post.created_at * 1000).toISOString()
      : new Date().toISOString(),
  };
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
