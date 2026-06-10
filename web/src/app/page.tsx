import { loadScoredJobs } from "@/lib/aggregate";
import type { CandidateProfile } from "@/lib/types";
import { JobCard } from "@/components/JobCard";

export const revalidate = 3600;

const DEFAULT_CANDIDATE: CandidateProfile = {
  timezone: "Asia/Tokyo",
  workStartHour: 9,
  workEndHour: 18,
};

export default async function Home() {
  const { jobs, errors } = await loadScoredJobs(DEFAULT_CANDIDATE);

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
            Showing frontend &amp; fullstack roles from RemoteOK and Remotive,
            scored against working hours <strong>09:00–18:00 JST</strong>{" "}
            (Asia/Tokyo, UTC+9).
          </p>
        </section>

        {errors.length > 0 && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
            Some sources failed to load: {errors.join(" · ")}
          </div>
        )}

        <section className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">
            {jobs.length} matching role{jobs.length === 1 ? "" : "s"}
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Refreshed hourly · sorted by overlap
          </span>
        </section>

        <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </section>

        {jobs.length === 0 && errors.length === 0 && (
          <p className="text-center text-zinc-500">
            No matching roles right now — check back in an hour.
          </p>
        )}
      </main>

      <footer className="mx-auto w-full max-w-5xl px-6 py-10 text-sm text-zinc-500 dark:text-zinc-500">
        Built by{" "}
        <a
          href="https://github.com/u-kenta8"
          className="font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          @u-kenta8
        </a>{" "}
        · <a
          href="https://github.com/u-kenta8/remote-compass"
          className="font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          Source on GitHub
        </a>
      </footer>
    </div>
  );
}
