import type { Job } from "../types";

type RemoteOkPost = {
  id?: string | number;
  slug?: string;
  position?: string;
  company?: string;
  description?: string;
  tags?: string[];
  location?: string;
  url?: string;
  apply_url?: string;
  date?: string;
  epoch?: number;
  salary_min?: number;
  salary_max?: number;
};

const ENDPOINT = "https://remoteok.com/api";

export async function fetchRemoteOkJobs(): Promise<Job[]> {
  const res = await fetch(ENDPOINT, {
    headers: {
      "User-Agent": "remote-compass/0.1 (+https://github.com/u-kenta8/remote-compass)",
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`RemoteOK request failed: ${res.status}`);
  }

  const data = (await res.json()) as unknown;
  if (!Array.isArray(data)) return [];

  const posts = data.filter(
    (item): item is RemoteOkPost =>
      typeof item === "object" && item !== null && "position" in item
  );

  return posts.map(normalize).filter((j): j is Job => j !== null);
}

function normalize(post: RemoteOkPost): Job | null {
  const id = post.id?.toString() ?? post.slug;
  const title = post.position;
  const company = post.company;
  if (!id || !title || !company) return null;

  const salary =
    post.salary_min && post.salary_max
      ? `$${formatK(post.salary_min)}-${formatK(post.salary_max)}`
      : undefined;

  return {
    id: `remoteok:${id}`,
    source: "remoteok",
    title,
    company,
    url: post.url ?? post.apply_url ?? `https://remoteok.com/remote-jobs/${id}`,
    description: stripHtml(post.description ?? "").slice(0, 400),
    tags: Array.isArray(post.tags) ? post.tags.slice(0, 6) : [],
    rawRegion: post.location ?? "",
    postedAt: post.date ?? toIso(post.epoch),
    salary,
  };
}

function formatK(n: number): string {
  return n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function toIso(epoch: number | undefined): string {
  if (!epoch) return new Date().toISOString();
  return new Date(epoch * 1000).toISOString();
}
