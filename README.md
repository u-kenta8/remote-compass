# Remote Compass

> A remote job board aggregator that filters by **timezone overlap** with your location.

Most remote job boards show "Remote" as a single category, but a job that says "Remote" is often actually "Remote — US only" or "Remote — EU only" hidden in the description. For engineers in non-US/EU timezones (like Japan, UTC+9), this means scrolling through dozens of impossible roles to find the few that genuinely work.

**Remote Compass** aggregates jobs from multiple public sources, parses the *real* allowed regions, and ranks roles by how many overlap hours you'd share with the rest of the team.

## Live demo

👉 **[remote-compass-beta.vercel.app](https://remote-compass-beta.vercel.app/)**

The live site fetches real listings from RemoteOK and Remotive on the server, scores each role by working-hour overlap with 09:00–18:00 JST (UTC+9), and refreshes hourly.

## Features

- Aggregates listings from public remote-job APIs (RemoteOK, Remotive, and more)
- Parses real geographic restrictions, not just the "remote" tag
- Ranks results by working-hour overlap with your timezone
- Saved searches and filters by stack, role, seniority
- Fast, server-rendered UI

## Tech stack

| Layer | Tech |
|------|------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Go (REST API + scheduled aggregator) |
| Database | Postgres (Supabase) |
| Hosting | Vercel (web) · Fly.io (api) — both free tier |

## Repository layout

```
.
├── web/        # Next.js 14 frontend (TypeScript)
├── api/        # Go REST API + aggregator
└── docs/       # Architecture notes
```

## Getting started

### Prerequisites

- Node.js 20+
- Go 1.22+
- A Supabase project (free)

### Web (frontend)

```bash
cd web
npm install
npm run dev
# → http://localhost:3000
```

### API (backend)

```bash
cd api
go run ./cmd/server
# → http://localhost:8080
```

## Roadmap

- [x] Project scaffold
- [ ] Aggregator: pull listings from RemoteOK + Remotive APIs
- [ ] Timezone overlap scoring
- [ ] Search + filter UI
- [ ] User accounts (saved searches)
- [ ] Email alerts
- [ ] Deploy to Vercel + Fly.io

## License

MIT — see [LICENSE](LICENSE).

## About

Built by [@u-kenta8](https://github.com/u-kenta8) — fullstack engineer based in Japan, open to remote roles globally.
