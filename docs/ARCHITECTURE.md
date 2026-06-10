# Architecture

## Goal

Surface remote engineering roles that **actually** work for a candidate in a given timezone, by parsing the geographic restrictions hidden inside job posts and ranking results by working-hour overlap.

## System

```
                  ┌──────────────────────┐
                  │  Public job APIs     │
                  │  (RemoteOK, ...)     │
                  └──────────┬───────────┘
                             │ pull (cron)
                             ▼
                  ┌──────────────────────┐
                  │  Aggregator (Go)     │
                  │  - fetch             │
                  │  - normalize         │
                  │  - parse regions     │
                  │  - score overlap     │
                  └──────────┬───────────┘
                             │ upsert
                             ▼
                  ┌──────────────────────┐
                  │  Postgres (Supabase) │
                  └──────────┬───────────┘
                             │ read
                             ▼
                  ┌──────────────────────┐
                  │  HTTP API (Go)       │
                  │  GET /jobs           │
                  └──────────┬───────────┘
                             │ fetch
                             ▼
                  ┌──────────────────────┐
                  │  Web (Next.js 16)    │
                  └──────────────────────┘
```

## Decisions worth recording

### Why Go for the backend
- Two long-running concerns: scheduled scrapers and a low-latency JSON API. Go handles both with one binary.
- Strong stdlib HTTP/JSON keeps deps minimal.
- Easy single-binary deploy on Fly.io free tier.

### Why Postgres on Supabase
- Free tier with 500 MB storage and connection pooling.
- We need full-text search on job titles + descriptions, which Postgres handles natively (`tsvector`).

### Why Next.js (App Router) for the frontend
- Server components let us render the job list on the server → fast first paint, SEO-friendly.
- Streaming UI fits "load some results, then more" patterns we'll likely need.

### Timezone overlap scoring (draft)

Given a candidate at UTC+9 (Japan), 09:00–18:00 local:

1. Parse the job's allowed regions into a set of canonical timezones.
2. For each timezone, compute the intersection of its 09:00–18:00 window with the candidate's.
3. Score = average overlap hours across the job's allowed timezones.

Edge cases:
- "Remote worldwide" → score 8 (assume any 4h block can overlap).
- "US only" + JST → ~0–2h overlap depending on EST/PST.
- Unparseable text → score `null` (shown but flagged).
