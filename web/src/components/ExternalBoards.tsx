type Board = {
  name: string;
  description: string;
  url: string;
  accent: string;
};

const BOARDS: Board[] = [
  {
    name: "LinkedIn",
    description: "Worldwide remote · Software Engineer · last 7 days",
    url: "https://www.linkedin.com/jobs/search/?keywords=Software%20Engineer&f_WT=2&f_TPR=r604800&sortBy=DD",
    accent: "from-sky-500 to-blue-700",
  },
  {
    name: "Wellfound",
    description: "Worldwide-remote startup roles",
    url: "https://wellfound.com/jobs?remote_preference%5B%5D=worldwide&job_types%5B%5D=full_time",
    accent: "from-zinc-700 to-zinc-900",
  },
  {
    name: "Otta",
    description: "EU / global remote, curated",
    url: "https://app.welcometothejungle.com/jobs?query=software%20engineer&remote=fullyRemote",
    accent: "from-fuchsia-500 to-purple-700",
  },
  {
    name: "YC · Work at a Startup",
    description: "YC-backed companies hiring remote",
    url: "https://www.workatastartup.com/companies?demographic=any&hasEquity=any&hasSalary=any&industry=any&interviewProcess=any&jobType=any&layout=list-compact&remote=remote&sortBy=created_desc&stage=any",
    accent: "from-orange-500 to-red-600",
  },
];

export function ExternalBoards() {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          Also search directly on these boards
        </h2>
        <span className="text-xs text-zinc-400 dark:text-zinc-500">
          Pre-filtered for worldwide remote
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {BOARDS.map((b) => (
          <a
            key={b.name}
            href={b.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative overflow-hidden rounded-xl border border-zinc-200 bg-gradient-to-br ${b.accent} p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800`}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold tracking-tight">{b.name}</span>
              <span className="text-lg transition group-hover:translate-x-0.5">↗</span>
            </div>
            <p className="mt-1 text-xs text-white/85">{b.description}</p>
          </a>
        ))}
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-500">
        Note: LinkedIn doesn&rsquo;t have a public Jobs API — its data can&rsquo;t
        be aggregated here. The button above opens LinkedIn&rsquo;s
        worldwide-remote search results directly so you can apply in 1 click.
      </p>
    </section>
  );
}
