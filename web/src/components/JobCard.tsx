import type { ScoredJob } from "@/lib/types";

type Props = {
  job: ScoredJob;
};

function overlapColor(hours: number | null): string {
  if (hours === null) return "text-zinc-500";
  if (hours >= 4) return "text-emerald-600 dark:text-emerald-400";
  if (hours >= 2) return "text-amber-600 dark:text-amber-400";
  if (hours > 0) return "text-orange-600 dark:text-orange-400";
  return "text-rose-600 dark:text-rose-400";
}

export function JobCard({ job }: Props) {
  const color = overlapColor(job.overlapHours);
  const hours = job.overlapHours === null ? "—" : `${job.overlapHours}h`;
  const region = job.rawRegion || "Region not specified";

  return (
    <a
      href={job.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-emerald-500 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
            {job.company}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className={`text-2xl font-bold tabular-nums ${color}`}>{hours}</span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            overlap
          </span>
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
        <span className={`rounded-full px-2 py-0.5 font-medium ${color}`}>
          {job.overlapNote}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-500">
        <span>via {job.source}</span>
        {job.salary && <span className="font-medium">{job.salary}</span>}
      </div>
    </a>
  );
}
