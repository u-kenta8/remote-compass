import { parseAllowedZones } from "./regions";
import { scoreOverlap } from "./scoring";
import { fetchRemoteOkJobs } from "./sources/remoteok";
import { fetchRemotiveJobs } from "./sources/remotive";
import { fetchArbeitnowJobs } from "./sources/arbeitnow";
import { fetchHimalayasJobs } from "./sources/himalayas";
import { fetchWorkingNomadsJobs } from "./sources/workingnomads";
import type { CandidateProfile, Job, ScoredJob } from "./types";

const FRONTEND_KEYWORDS = [
  "frontend",
  "front-end",
  "front end",
  "fullstack",
  "full-stack",
  "full stack",
  "react",
  "next",
  "vue",
  "nuxt",
  "typescript",
  "javascript",
  "node",
];

function looksRelevant(job: Job): boolean {
  const haystack = (job.title + " " + job.tags.join(" ")).toLowerCase();
  return FRONTEND_KEYWORDS.some((kw) => haystack.includes(kw));
}

type Source = {
  name: string;
  fetch: () => Promise<Job[]>;
};

const SOURCES: Source[] = [
  { name: "RemoteOK", fetch: fetchRemoteOkJobs },
  { name: "Remotive", fetch: fetchRemotiveJobs },
  { name: "Arbeitnow", fetch: fetchArbeitnowJobs },
  { name: "Himalayas", fetch: fetchHimalayasJobs },
  { name: "Working Nomads", fetch: fetchWorkingNomadsJobs },
];

export async function loadScoredJobs(
  candidate: CandidateProfile
): Promise<{ jobs: ScoredJob[]; errors: string[] }> {
  const errors: string[] = [];

  const results = await Promise.allSettled(SOURCES.map((s) => s.fetch()));

  const all: Job[] = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") {
      all.push(...r.value);
    } else {
      const msg = r.reason instanceof Error ? r.reason.message : String(r.reason);
      errors.push(`${SOURCES[i].name}: ${msg}`);
    }
  });

  const seen = new Set<string>();
  const unique = all.filter((j) => {
    const key = `${j.company.toLowerCase()}|${j.title.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const relevant = unique.filter(looksRelevant);

  const scored: ScoredJob[] = relevant.map((j) => {
    const allowedZones = parseAllowedZones(j.rawRegion);
    const { hours, note } = scoreOverlap(candidate, allowedZones);
    return {
      ...j,
      allowedZones,
      overlapHours: hours,
      overlapNote: note,
    };
  });

  scored.sort((a, b) => {
    const ah = a.overlapHours ?? -1;
    const bh = b.overlapHours ?? -1;
    if (bh !== ah) return bh - ah;
    return b.postedAt.localeCompare(a.postedAt);
  });

  return { jobs: scored.slice(0, 80), errors };
}
