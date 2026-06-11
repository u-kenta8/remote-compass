import type { Job } from "../types";

type AlgoliaSearchResponse = {
  hits?: { objectID: string; created_at_i: number; title?: string }[];
};

type HnItem = {
  id: number;
  created_at?: string;
  text?: string;
  children?: HnItem[];
};

const SEARCH_URL =
  "https://hn.algolia.com/api/v1/search?query=Ask+HN+Who+is+hiring&tags=author_whoishiring,story&hitsPerPage=5";

export async function fetchHackerNewsJobs(): Promise<Job[]> {
  const searchRes = await fetch(SEARCH_URL, {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  if (!searchRes.ok) {
    throw new Error(`HN search failed: ${searchRes.status}`);
  }
  const search = (await searchRes.json()) as AlgoliaSearchResponse;
  const latest = (search.hits ?? [])
    .filter((h) => h.title?.toLowerCase().includes("who is hiring"))
    .sort((a, b) => b.created_at_i - a.created_at_i)[0];
  if (!latest) return [];

  const threadRes = await fetch(
    `https://hn.algolia.com/api/v1/items/${latest.objectID}`,
    {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    }
  );
  if (!threadRes.ok) {
    throw new Error(`HN thread fetch failed: ${threadRes.status}`);
  }
  const thread = (await threadRes.json()) as HnItem;

  const comments = thread.children ?? [];
  const jobs: Job[] = [];

  for (const c of comments) {
    if (!c.text) continue;
    const decoded = decodeText(c.text);
    if (!/\bremote\b/i.test(decoded)) continue;

    const job = parseComment(c.id, decoded, c.created_at);
    if (job) jobs.push(job);
  }

  return jobs;
}

function parseComment(
  id: number,
  text: string,
  createdAt: string | undefined
): Job | null {
  // Try to extract first line which typically looks like:
  // "Company Name | Title | Location/REMOTE | salary | URL"
  const firstLine = text.split(/\.|\n|<p>/)[0]?.trim() ?? text.slice(0, 200);
  const parts = firstLine.split(/\s*\|\s*/).map((p) => p.trim());

  let company = "";
  let title = "";
  let region = "";

  if (parts.length >= 3) {
    company = parts[0];
    title = parts[1];
    region = parts.slice(2).join(" | ");
  } else if (parts.length === 2) {
    company = parts[0];
    title = parts[1];
    region = /worldwide|anywhere/i.test(firstLine) ? "Worldwide" : "Remote";
  } else {
    return null;
  }

  if (!company || !title || company.length > 80 || title.length > 200) return null;

  // Detect worldwide more aggressively
  if (/worldwide|anywhere|global|any\s*timezone|any\s*country/i.test(region)) {
    region = "Worldwide";
  }

  return {
    id: `hn:${id}`,
    source: "hackernews",
    title,
    company,
    url: `https://news.ycombinator.com/item?id=${id}`,
    description: text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400),
    tags: extractTags(text),
    rawRegion: region,
    postedAt: createdAt ?? new Date().toISOString(),
  };
}

function extractTags(text: string): string[] {
  const techTerms = [
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Vue",
    "Nuxt",
    "Node.js",
    "Go",
    "Python",
    "Rust",
    "Java",
    "PHP",
    "PostgreSQL",
    "AWS",
    "Kubernetes",
  ];
  const lower = text.toLowerCase();
  return techTerms.filter((t) => lower.includes(t.toLowerCase())).slice(0, 6);
}

function decodeText(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&#39;/g, "'")
    .replace(/<p>/g, "\n")
    .replace(/<a\s+href="([^"]+)"[^>]*>[^<]*<\/a>/g, "$1");
}
