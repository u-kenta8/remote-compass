export type Job = {
  id: string;
  source:
    | "remoteok"
    | "remotive"
    | "arbeitnow"
    | "himalayas"
    | "workingnomads"
    | "weworkremotely"
    | "hackernews";
  title: string;
  company: string;
  url: string;
  description: string;
  tags: string[];
  rawRegion: string;
  postedAt: string;
  salary?: string;
};

export type ScoredJob = Job & {
  allowedZones: string[];
  overlapHours: number | null;
  overlapNote: string;
  isWorldwide: boolean;
};

export type Timezone =
  | "Asia/Tokyo"
  | "Europe/London"
  | "Europe/Berlin"
  | "America/New_York"
  | "America/Los_Angeles"
  | "Australia/Sydney"
  | "Asia/Singapore";

export type CandidateProfile = {
  timezone: Timezone;
  workStartHour: number;
  workEndHour: number;
};
