"use client";

import Link from "next/link";
import { ArrowRight, FileText, Mail } from "lucide-react";
import { useMemo } from "react";
import { subYears } from "date-fns";

import { useResumesQuery } from "@/lib/queries/resumes";
import { useCoverLettersQuery } from "@/lib/queries/cover-letter";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "@/components/kibo-ui/contribution-graph";

export default function HomePage() {
  const { data: resumes = [], isPending: resumesLoading } = useResumesQuery();
  const { data: coverLetters = [], isPending: coverLettersLoading } = useCoverLettersQuery();

  const isLoading = resumesLoading || coverLettersLoading;

  // Aggregate contributions by date (local YYYY-MM-DD)
  const contributionData = useMemo(() => {
    if (isLoading) return [];

    const counts: Record<string, number> = {};

    const formatDateKey = (dateInput: string | Date) => {
      const d = new Date(dateInput);
      if (isNaN(d.getTime())) return null;
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    };

    const addActivity = (dateInput?: string | Date | null) => {
      if (!dateInput) return;
      const key = formatDateKey(dateInput);
      if (key) {
        counts[key] = (counts[key] || 0) + 1;
      }
    };

    // Add activities from resumes
    resumes.forEach((r) => {
      if (r.createdAt) addActivity(r.createdAt);
      addActivity(r.updatedAt);
    });

    // Add activities from cover letters
    coverLetters.forEach((cl) => {
      if (cl.createdAt) addActivity(cl.createdAt);
      addActivity(cl.updatedAt);
    });

    // Generate full 12-month date range to ensure it displays correctly
    const now = new Date();
    const start = subYears(now, 1);
    // Add 1 day to make the range exactly 365 days leading to today
    start.setDate(start.getDate() + 1);

    const startDateKey = formatDateKey(start)!;
    const endDateKey = formatDateKey(now)!;

    // Ensure start and end boundaries are in the map to anchor the graph range
    if (!(startDateKey in counts)) counts[startDateKey] = 0;
    if (!(endDateKey in counts)) counts[endDateKey] = 0;

    const maxActivityCount = Math.max(...Object.values(counts), 0);

    return Object.entries(counts).map(([date, count]) => {
      let level = 0;
      if (count > 0) {
        if (maxActivityCount === 0) level = 1;
        else level = Math.min(4, Math.ceil((count / maxActivityCount) * 4));
      }
      return { date, count, level };
    });
  }, [resumes, coverLetters, isLoading]);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            Welcome back
          </h1>
          <p className="mt-2 text-base text-muted">
            Pick up where you left off — manage resumes or draft a new cover letter.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Link
            href="/dashboard"
            className="group flex flex-col justify-between rounded-xl border border-border bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                <FileText size={24} />
              </div>
              <h2 className="mt-6 text-lg font-semibold leading-tight">
                Resumes
              </h2>
              <p className="mt-1 text-sm text-muted">
                Edit, tailor, and manage every version of your resume.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Open dashboard
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>

          <Link
            href="/cover-letter"
            className="group flex flex-col justify-between rounded-xl border border-border bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                <Mail size={24} />
              </div>
              <h2 className="mt-6 text-lg font-semibold leading-tight">
                Cover letters
              </h2>
              <p className="mt-1 text-sm text-muted">
                Generate cover letters tailored to each job description.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Open cover letters
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>
        </div>

        <div className="mt-8 rounded-xl border border-border bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-semibold leading-tight text-foreground">
              Your Activity
            </h2>
            <p className="mt-1 text-sm text-muted">
              Track your resume edits and cover letter generations over the past year.
            </p>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: 53 }).map((_, weekIdx) => (
                  <div key={weekIdx} className="flex flex-col gap-1">
                    {Array.from({ length: 7 }).map((_, dayIdx) => (
                      <Skeleton key={dayIdx} className="h-3 w-3 rounded-[2px]" />
                    ))}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-border/60 pt-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
          ) : (
            <ContributionGraph data={contributionData} className="w-full">
              <ContributionGraphCalendar>
                {({ activity, dayIndex, weekIndex }) => (
                  <ContributionGraphBlock
                    activity={activity}
                    dayIndex={dayIndex}
                    weekIndex={weekIndex}
                  />
                )}
              </ContributionGraphCalendar>
              <ContributionGraphFooter className="mt-4 border-t border-border/60 pt-4 text-xs">
                <ContributionGraphTotalCount />
                <ContributionGraphLegend />
              </ContributionGraphFooter>
            </ContributionGraph>
          )}
        </div>
      </main>
    </div>
  );
}
