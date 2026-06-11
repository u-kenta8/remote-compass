import type { Job } from "../types";

type RemotiveJob = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category: string;
  tags: string[];
  job_type: string;
  publication_date: string;
  candidate_required_location: string;
  salary: string;
  description: string;
};

type RemotiveResponse = {
  jobs?: RemotiveJob[];
};

const ENDPOINT = "https://remotive.com/api/remote-jobs?category=software-dev";

export async function fetchRemotiveJobs(): Promise<Job[]> {
  const res = await fetch(ENDPOINT, {
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`Remotive request failed: ${res.status}`);
  }

  const data = (await res.json()) as RemotiveResponse;
  const jobs = data.jobs ?? [];
  return jobs.map(normalize);
}

function normalize(post: RemotiveJob): Job {
  return {
    id: `remotive:${post.id}`,
    source: "remotive",
    title: post.title,
    company: post.company_name,
    url: post.url,
    description: stripHtml(post.description).slice(0, 400),
    tags: post.tags?.slice(0, 6) ?? [],
    rawRegion: post.candidate_required_location ?? "",
    postedAt: post.publication_date,
    salary: post.salary || undefined,
  };
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
