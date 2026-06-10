import type { CandidateProfile, Timezone } from "./types";

const ZONE_UTC_OFFSET: Record<Timezone, number> = {
  "Asia/Tokyo": 9,
  "Asia/Singapore": 8,
  "Europe/London": 0,
  "Europe/Berlin": 1,
  "America/New_York": -5,
  "America/Los_Angeles": -8,
  "Australia/Sydney": 11,
};

function overlapHours(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): number {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

function workingWindowUtc(
  zone: Timezone,
  start: number,
  end: number
): { startUtc: number; endUtc: number } {
  const offset = ZONE_UTC_OFFSET[zone];
  return { startUtc: start - offset, endUtc: end - offset };
}

export function scoreOverlap(
  candidate: CandidateProfile,
  allowed: Timezone[]
): { hours: number; note: string } {
  if (allowed.length === 0) return { hours: 0, note: "No matching region" };

  const me = workingWindowUtc(
    candidate.timezone,
    candidate.workStartHour,
    candidate.workEndHour
  );

  let totalRaw = 0;
  let totalWrapped = 0;

  for (const zone of allowed) {
    const team = workingWindowUtc(zone, 9, 18);
    totalRaw += overlapHours(me.startUtc, me.endUtc, team.startUtc, team.endUtc);
    totalWrapped += overlapHours(
      me.startUtc + 24,
      me.endUtc + 24,
      team.startUtc,
      team.endUtc
    );
    totalWrapped += overlapHours(
      me.startUtc - 24,
      me.endUtc - 24,
      team.startUtc,
      team.endUtc
    );
  }

  const total = totalRaw + totalWrapped;
  const avg = total / allowed.length;
  const rounded = Math.round(avg * 10) / 10;

  let note: string;
  if (rounded >= 4) note = "Strong overlap";
  else if (rounded >= 2) note = "Workable overlap";
  else if (rounded > 0) note = "Limited overlap";
  else note = "No live overlap (async only)";

  return { hours: rounded, note };
}
