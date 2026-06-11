"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { JobCard } from "./JobCard";
import type { ScoredJob } from "@/lib/types";

const POLL_INTERVAL_MS = 3_600_000;

type ApiResponse = {
  jobs: ScoredJob[];
  errors: string[];
  fetchedAt: string;
};

type Props = {
  initialJobs: ScoredJob[];
  initialErrors: string[];
  initialFetchedAt: string;
};

export function JobList({ initialJobs, initialErrors, initialFetchedAt }: Props) {
  const [jobs, setJobs] = useState<ScoredJob[]>(initialJobs);
  const [errors, setErrors] = useState<string[]>(initialErrors);
  const [fetchedAt, setFetchedAt] = useState<string>(initialFetchedAt);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [justUpdated, setJustUpdated] = useState(false);
  const [now, setNow] = useState<number>(() => Date.now());
  const justUpdatedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/jobs", { cache: "no-store" });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data: ApiResponse = await res.json();

      const prevIds = new Set(jobs.map((j) => j.id));
      const newJobIds = data.jobs.filter((j) => !prevIds.has(j.id));

      setJobs(data.jobs);
      setErrors(data.errors);
      setFetchedAt(data.fetchedAt);

      if (newJobIds.length > 0 || data.jobs.length !== jobs.length) {
        setJustUpdated(true);
        if (justUpdatedTimer.current) clearTimeout(justUpdatedTimer.current);
        justUpdatedTimer.current = setTimeout(() => setJustUpdated(false), 1800);
      }
    } catch {
      // Silent fail — next poll will retry
    } finally {
      setIsRefreshing(false);
    }
  }, [jobs]);

  // Polling
  useEffect(() => {
    const id = setInterval(() => {
      refresh();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  // "now" ticker for the "ago" display
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Cleanup the "just updated" pulse on unmount
  useEffect(() => {
    return () => {
      if (justUpdatedTimer.current) clearTimeout(justUpdatedTimer.current);
    };
  }, []);

  const ageSeconds = Math.max(0, Math.floor((now - new Date(fetchedAt).getTime()) / 1000));
  const ageLabel = formatAge(ageSeconds);

  return (
    <>
      {errors.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
          Some sources failed to load: {errors.join(" · ")}
        </div>
      )}

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="text-lg font-semibold">
            <span
              className={`tabular-nums transition-colors ${
                justUpdated ? "text-emerald-600 dark:text-emerald-400" : ""
              }`}
            >
              {jobs.length}
            </span>{" "}
            worldwide remote role{jobs.length === 1 ? "" : "s"}
          </h2>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <span className="relative inline-flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 ${
                  isRefreshing ? "animate-ping" : ""
                }`}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>Updated {ageLabel}</span>
          </span>
          <button
            type="button"
            onClick={refresh}
            disabled={isRefreshing}
            className="rounded-full border border-zinc-200 bg-white px-3 py-1 font-medium text-zinc-700 transition hover:border-emerald-500 hover:text-emerald-700 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
            aria-label="Refresh jobs"
          >
            {isRefreshing ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </section>

      <section
        className={`grid grid-cols-1 gap-3 transition md:grid-cols-2 ${
          justUpdated ? "ring-2 ring-emerald-400/40 ring-offset-2 ring-offset-zinc-50 dark:ring-offset-zinc-950 rounded-2xl" : ""
        }`}
      >
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </section>

      {jobs.length === 0 && errors.length === 0 && (
        <p className="text-center text-zinc-500">
          No matching roles right now — check back in a minute.
        </p>
      )}
    </>
  );
}

function formatAge(seconds: number): string {
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}
