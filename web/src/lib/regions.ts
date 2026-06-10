import type { Timezone } from "./types";

const ALL_ZONES: Timezone[] = [
  "Asia/Tokyo",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
];

type Rule = {
  pattern: RegExp;
  zones: Timezone[];
};

const RULES: Rule[] = [
  {
    pattern: /\b(usa?|united states|u\.?s\.?\s*only|americas?-only|north america)\b/i,
    zones: ["America/New_York", "America/Los_Angeles"],
  },
  {
    pattern: /\b(canada|canadian)\b/i,
    zones: ["America/New_York", "America/Los_Angeles"],
  },
  {
    pattern: /\b(latam|latin america|south america|brazil|mexico|argentina)\b/i,
    zones: ["America/New_York"],
  },
  {
    pattern: /\b(emea|europe|european union|eu\b|uk|united kingdom|germany|france|spain|netherlands|portugal|poland)\b/i,
    zones: ["Europe/London", "Europe/Berlin"],
  },
  {
    pattern: /\b(apac|asia[- ]pacific|asia|singapore|japan|korea|china|india|hong ?kong|taiwan)\b/i,
    zones: ["Asia/Singapore", "Asia/Tokyo"],
  },
  {
    pattern: /\b(australia|new zealand|anz|oceania)\b/i,
    zones: ["Australia/Sydney"],
  },
  {
    pattern: /\b(africa|south africa|nigeria|kenya|egypt|morocco)\b/i,
    zones: ["Europe/London"],
  },
];

const WORLDWIDE = /\b(worldwide|anywhere|global|any timezone|any country|remote\s*\(?\s*global\s*\)?)\b/i;

export function parseAllowedZones(region: string): Timezone[] {
  const text = region.trim();
  if (!text) return [...ALL_ZONES];
  if (WORLDWIDE.test(text)) return [...ALL_ZONES];

  const matched = new Set<Timezone>();
  for (const rule of RULES) {
    if (rule.pattern.test(text)) {
      rule.zones.forEach((z) => matched.add(z));
    }
  }

  if (matched.size === 0) return [...ALL_ZONES];
  return [...matched];
}
