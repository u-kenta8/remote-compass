export default function Home() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 font-sans text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="mx-auto w-full max-w-4xl px-6 pt-10">
        <div className="flex items-center gap-2 text-sm font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Remote Compass
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-12 px-6 py-20">
        <section className="flex flex-col gap-6">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Remote jobs, ranked by{" "}
            <span className="underline decoration-emerald-500 decoration-4 underline-offset-4">
              timezone overlap
            </span>
            .
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            Most &ldquo;remote&rdquo; jobs are quietly US-only or EU-only. Remote
            Compass aggregates listings from public sources, parses the real
            allowed regions, and shows you how many working hours you&rsquo;d
            actually share with the team.
          </p>
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-zinc-200 px-3 py-1 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              Next.js 16
            </span>
            <span className="rounded-full border border-zinc-200 px-3 py-1 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              TypeScript
            </span>
            <span className="rounded-full border border-zinc-200 px-3 py-1 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              Go API
            </span>
            <span className="rounded-full border border-zinc-200 px-3 py-1 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              Postgres
            </span>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          <Card
            title="Aggregate"
            body="Pulls listings from RemoteOK, Remotive, and more on a schedule."
          />
          <Card
            title="Parse"
            body="Extracts the actual geographic restrictions hidden in the job text."
          />
          <Card
            title="Rank"
            body="Scores each role by working-hour overlap with your timezone."
          />
        </section>

        <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Status
          </h2>
          <p className="mt-2 text-zinc-700 dark:text-zinc-300">
            🚧 Building in public — see{" "}
            <a
              href="https://github.com/u-kenta8"
              className="font-medium text-emerald-600 underline-offset-2 hover:underline dark:text-emerald-400"
            >
              github.com/u-kenta8
            </a>
            .
          </p>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-4xl px-6 py-10 text-sm text-zinc-500 dark:text-zinc-500">
        Built by{" "}
        <a
          href="https://github.com/u-kenta8"
          className="font-medium text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          @u-kenta8
        </a>{" "}
        · Open source (MIT)
      </footer>
    </div>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="text-sm font-semibold tracking-wide text-emerald-600 dark:text-emerald-400">
        {title}
      </div>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">{body}</p>
    </div>
  );
}
