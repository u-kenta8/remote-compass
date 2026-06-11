import type { ScoredJob } from "@/lib/types";

type Props = {
  job: ScoredJob;
};

const SOURCE_LABEL: Record<ScoredJob["source"], string> = {
  remoteok: "RemoteOK",
  remotive: "Remotive",
  arbeitnow: "Arbeitnow",
  himalayas: "Himalayas",
  workingnomads: "Working Nomads",
  weworkremotely: "WeWorkRemotely",
  hackernews: "Hacker News",
};

function formatPostedAgo(postedAt: string): string {
  const date = new Date(postedAt);
  if (Number.isNaN(date.getTime())) return "recently";
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / 3600_000);
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months === 1) return "1 month ago";
  if (months < 12) return `${months} months ago`;
  return `${Math.floor(months / 12)}y+ ago`;
}

export function JobCard({ job }: Props) {
  const region = job.rawRegion || "Remote";
  const postedAgo = formatPostedAgo(job.postedAt);

  return (
    <a
      href={job.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-xl border border-emerald-200 bg-white p-5 ring-1 ring-emerald-300/40 transition hover:border-emerald-500 hover:shadow-sm dark:border-emerald-900 dark:bg-zinc-900 dark:ring-emerald-700/40 dark:hover:border-emerald-500"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            🌏 Worldwide remote
          </div>
          <h3 className="truncate text-base font-semibold text-zinc-900 group-hover:text-emerald-700 dark:text-zinc-100 dark:group-hover:text-emerald-400">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
            {job.company}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {postedAgo}
          </span>
          {job.salary && (
            <span className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {job.salary}
            </span>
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
      </div>

      <div className="mt-3 text-xs text-zinc-500 dark:text-zinc-500">
        via {SOURCE_LABEL[job.source]}
      </div>
    </a>
  );
}
