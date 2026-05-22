"use client";

import { Mic, Sparkles } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useInterviewsQuery } from "@/lib/queries/interview";

import { InterviewCard } from "./interview-card";

type Props = {
  onStart: () => void;
};

export function InterviewList({ onStart }: Props) {
  const { data, isPending, isError } = useInterviewsQuery();
  const interviews = data ?? [];
  const hasAny = interviews.length > 0;

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex aspect-square flex-col justify-between rounded-xl border border-border bg-white p-6 shadow-sm"
          >
            <div>
              <Skeleton className="h-12 w-12 rounded-xl" />
              <div className="mt-6 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[30vh] flex-col items-center justify-center rounded-xl border border-border bg-white p-12 text-center">
        <p className="text-sm font-medium text-accent-red">
          Couldn&apos;t load your interviews.
        </p>
        <p className="mt-1 text-xs text-muted">Refresh the page to try again.</p>
      </div>
    );
  }

  if (!hasAny) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-white p-12 text-center shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-stone-dark">
          <Mic size={26} />
        </div>
        <h3 className="mt-5 text-base font-semibold">No interviews yet</h3>
        <p className="mt-2 max-w-sm text-sm text-muted">
          Practice on any topic, JD, or tech stack — and get scored feedback.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          <Sparkles size={14} />
          Start your first interview
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {interviews.map((interview) => (
        <InterviewCard key={interview.id} interview={interview} />
      ))}
      <button
        type="button"
        onClick={onStart}
        className="flex aspect-square flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-border bg-transparent p-6 text-muted transition-all hover:-translate-y-1 hover:border-primary hover:bg-primary/5 hover:text-primary"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface">
          <Sparkles size={22} />
        </div>
        <span className="font-medium">New interview</span>
      </button>
    </div>
  );
}
