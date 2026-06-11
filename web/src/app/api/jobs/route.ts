import { NextResponse } from "next/server";
import { loadScoredJobs } from "@/lib/aggregate";
import type { CandidateProfile } from "@/lib/types";

export const revalidate = 3600;

const DEFAULT_CANDIDATE: CandidateProfile = {
  timezone: "Asia/Tokyo",
  workStartHour: 9,
  workEndHour: 18,
};

export async function GET() {
  const { jobs, errors } = await loadScoredJobs(DEFAULT_CANDIDATE);
  return NextResponse.json(
    {
      jobs,
      errors,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    }
  );
}
