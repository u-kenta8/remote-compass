import { loadScoredJobs } from "@/lib/aggregate";
import type { CandidateProfile } from "@/lib/types";
import { JobList } from "@/components/JobList";

export const revalidate = 3600;

const DEFAULT_CANDIDATE: CandidateProfile = {
  timezone: "Asia/Tokyo",
  workStartHour: 9,
  workEndHour: 18,
};

export default async function Home() {
  const { jobs, errors } = await loadScoredJobs(DEFAULT_CANDIDATE);
  const fetchedAt = new Date().toISOString();

  return (
    <div className="flex flex-col flex-1 bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="mx-auto w-full max-w-5xl px-6 pt-10">
        <div className="flex items-center gap-2 text-sm font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Remote Compass
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-12">
        <section className="flex flex-col gap-4">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Remote jobs, ranked by{" "}
            <span className="underline decoration-emerald-500 decoration-4 underline-offset-4">
              timezone overlap
            </span>
          </h1>
          <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
            Showing frontend &amp; fullstack roles from <strong>seven sources</strong> —
            RemoteOK, Remotive, Arbeitnow, Himalayas, Working Nomads, WeWorkRemotely, and
            Hacker News &ldquo;Who is hiring&rdquo;. <strong>🌏 Worldwide-remote roles
            float to the top</strong> regardless of timezone; the rest are scored against
            working hours <strong>09:00–18:00 JST</strong> (Asia/Tokyo, UTC+9).
            Auto-refreshed every hour; use the button to force a fresh fetch any time.
          </p>
        </section>

        <JobList
          initialJobs={jobs}
          initialErrors={errors}
          initialFetchedAt={fetchedAt}
        />
      </main>

      <footer className="mx-auto w-full max-w-5xl px-6 py-10 text-sm text-zinc-500 dark:text-zinc-500">
        Built by{" "}
        <a
          href="https://github.com/u-kenta8"
          className="font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          @u-kenta8
        </a>{" "}
        ·{" "}
        <a
          href="https://github.com/u-kenta8/remote-compass"
          className="font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
