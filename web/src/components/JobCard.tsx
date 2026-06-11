import type { ScoredJob } from "@/lib/types";

type Props = {
  job: ScoredJob;
};

function overlapColor(hours: number | null, isWorldwide: boolean): string {
  if (isWorldwide) return "text-emerald-600 dark:text-emerald-400";
  if (hours === null) return "text-zinc-500";
  if (hours >= 4) return "text-emerald-600 dark:text-emerald-400";
  if (hours >= 2) return "text-amber-600 dark:text-amber-400";
  if (hours > 0) return "text-orange-600 dark:text-orange-400";
  return "text-rose-600 dark:text-rose-400";
}

const SOURCE_LABEL: Record<ScoredJob["source"], string> = {
  remoteok: "RemoteOK",
  remotive: "Remotive",
  arbeitnow: "Arbeitnow",
  himalayas: "Himalayas",
  workingnomads: "Working Nomads",
  weworkremotely: "WeWorkRemotely",
  hackernews: "Hacker News",
};

export function JobCard({ job }: Props) {
  const color = overlapColor(job.overlapHours, job.isWorldwide);
  const region = job.rawRegion || "Region not specified";
  const cardBorder = job.isWorldwide
    ? "border-emerald-200 ring-1 ring-emerald-300/40 dark:border-emerald-900 dark:ring-emerald-700/40"
    : "border-zinc-200 dark:border-zinc-800";

  return (
    <a
      href={job.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block rounded-xl border bg-white p-5 transition hover:border-emerald-500 hover:shadow-sm dark:bg-zinc-900 dark:hover:border-emerald-500 ${cardBorder}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          {job.isWorldwide && (
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              🌏 Worldwide remote
            </div>
          )}
          <h3 className="truncate text-base font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
            {job.company}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          {job.isWorldwide ? (
            <>
              <span className={`text-2xl font-bold tabular-nums ${color}`}>∞</span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                any TZ
              </span>
            </>
          ) : (
            <>
              <span className={`text-2xl font-bold tabular-nums ${color}`}>
                {job.overlapHours === null ? "—" : `${job.overlapHours}h`}
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                overlap
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          {region}
        </span>
        {job.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
          >
            {tag}
          </span>
        ))}
        {!job.isWorldwide && (
          <span className={`rounded-full px-2 py-0.5 font-medium ${color}`}>
            {job.overlapNote}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500">
        <span>via {SOURCE_LABEL[job.source]}</span>
        {job.salary && <span className="font-medium">{job.salary}</span>}
      </div>
    </a>
  );
}
