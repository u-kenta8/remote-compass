import type { Job } from "../types";

const FEEDS = [
  "https://weworkremotely.com/categories/remote-programming-jobs.rss",
  "https://weworkremotely.com/categories/remote-full-stack-programming-jobs.rss",
  "https://weworkremotely.com/categories/remote-front-end-programming-jobs.rss",
  "https://weworkremotely.com/categories/remote-back-end-programming-jobs.rss",
];

export async function fetchWeWorkRemotelyJobs(): Promise<Job[]> {
  const responses = await Promise.all(
    FEEDS.map((url) =>
      fetch(url, {
        headers: {
          "User-Agent":
            "remote-compass/0.1 (+https://github.com/u-kenta8/remote-compass)",
          Accept: "application/rss+xml, application/xml, text/xml",
        },
        next: { revalidate: 3600 },
      })
        .then((r) => (r.ok ? r.text() : ""))
        .catch(() => "")
    )
  );

  const all: Job[] = [];
  for (const xml of responses) {
    if (xml) all.push(...parseFeed(xml));
  }

  return all;
}

function parseFeed(xml: string): Job[] {
  const items = xml.split("<item>").slice(1);
  const out: Job[] = [];

  for (const block of items) {
    const end = block.indexOf("</item>");
    const item = end >= 0 ? block.slice(0, end) : block;

    const title = extract(item, "title");
    const link = extract(item, "link");
    const guid = extract(item, "guid");
    const pubDate = extract(item, "pubDate");
    const region = extract(item, "region");
    const category = extract(item, "category");

    if (!title || !link) continue;

    const { company, role } = splitTitle(title);

    out.push({
      id: `wwr:${guid || link}`,
      source: "weworkremotely",
      title: role,
      company,
      url: link,
      description: "",
      tags: category ? [category] : [],
      rawRegion: region || "Anywhere",
      postedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
    });
  }

  return out;
}

function extract(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i");
  const m = block.match(re);
  if (!m) return "";
  return decode(m[1]).trim();
}

function decode(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function splitTitle(title: string): { company: string; role: string } {
  const idx = title.indexOf(":");
  if (idx > 0 && idx < 60) {
    return {
      company: title.slice(0, idx).trim(),
      role: title.slice(idx + 1).trim(),
    };
  }
  return { company: "Unknown", role: title };
}
