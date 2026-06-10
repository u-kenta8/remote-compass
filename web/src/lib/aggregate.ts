import { parseAllowedZones } from "./regions";
import { scoreOverlap } from "./scoring";
import { fetchRemoteOkJobs } from "./sources/remoteok";
import { fetchRemotiveJobs } from "./sources/remotive";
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

export async function loadScoredJobs(
  candidate: CandidateProfile
): Promise<{ jobs: ScoredJob[]; errors: string[] }> {
  const errors: string[] = [];
  const [remoteOk, remotive] = await Promise.all([
    fetchRemoteOkJobs().catch((err: Error) => {
      errors.push(`RemoteOK: ${err.message}`);
      return [] as Job[];
    }),
    fetchRemotiveJobs().catch((err: Error) => {
      errors.push(`Remotive: ${err.message}`);
      return [] as Job[];
    }),
  ]);

  const all = [...remoteOk, ...remotive];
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

  return { jobs: scored.slice(0, 50), errors };
}
