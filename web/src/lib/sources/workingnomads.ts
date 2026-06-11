import type { Job } from "../types";

type WorkingNomadsJob = {
  url?: string;
  title?: string;
  description?: string;
  company_name?: string;
  category_name?: string;
  tags?: string;
  location?: string;
  pub_date?: string;
};

const ENDPOINT = "https://www.workingnomads.com/api/exposed_jobs/";

export async function fetchWorkingNomadsJobs(): Promise<Job[]> {
  const res = await fetch(ENDPOINT, {
    headers: {
      "User-Agent":
        "remote-compass/0.1 (+https://github.com/u-kenta8/remote-compass)",
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`Working Nomads request failed: ${res.status}`);
  }

  const data = (await res.json()) as WorkingNomadsJob[];
  if (!Array.isArray(data)) return [];
  return data.map(normalize).filter((j): j is Job => j !== null);
}

function normalize(post: WorkingNomadsJob): Job | null {
  const url = post.url;
  const title = post.title;
  const company = post.company_name;
  if (!url || !title || !company) return null;

  const slug = url.split("/").filter(Boolean).pop() ?? title;
  const tagList = (post.tags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 6);

  if (post.category_name && !tagList.includes(post.category_name)) {
    tagList.unshift(post.category_name);
  }

  return {
    id: `workingnomads:${slug}`,
    source: "workingnomads",
    title,
    company,
    url,
    description: stripHtml(post.description ?? "").slice(0, 400),
    tags: tagList.slice(0, 6),
    rawRegion: post.location || "Remote",
    postedAt: post.pub_date ?? new Date().toISOString(),
  };
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
