"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Building2, Mail, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { CardMenu } from "@/components/ui/card-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCoverLettersQuery,
  useDeleteCoverLetterMutation,
} from "@/lib/queries/cover-letter";

export default function CoverLetterPage() {
  const router = useRouter();
  const { data, isPending, isError } = useCoverLettersQuery();
  const coverLetters = data ?? [];
  const hasAny = coverLetters.length > 0;

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const deleteCoverLetter = useDeleteCoverLetterMutation();
  const pendingDelete =
    coverLetters.find((cl) => cl.id === pendingDeleteId) ?? null;
  const pendingTitle =
    pendingDelete?.title?.trim() ||
    [pendingDelete?.company, pendingDelete?.jobTitle]
      .filter(Boolean)
      .join(" · ") ||
    "this cover letter";

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const label = pendingTitle;
    deleteCoverLetter.mutate(pendingDelete.id, {
      onSuccess: () => {
        setPendingDeleteId(null);
        toast.success(
          label === "this cover letter"
            ? "Cover letter deleted."
            : `Deleted "${label}".`,
        );
      },
      onError: () => toast.error("Couldn't delete this cover letter."),
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              Cover letters
            </h1>
            <p className="mt-2 text-base text-muted">
              Draft a cover letter tailored to a specific job description.
            </p>
          </div>
          {hasAny && (
            <Link
              href="/cover-letter/new"
              className="inline-flex items-center gap-2 rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-medium text-white shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)] transition-colors hover:bg-primary-hover"
            >
              <Sparkles size={14} />
              New cover letter
            </Link>
          )}
        </div>

        {isPending ? (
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
        ) : isError ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-xl border border-border bg-white p-12 text-center">
            <p className="text-sm font-medium text-accent-red">
              Couldn&apos;t load your cover letters.
            </p>
            <p className="mt-1 text-xs text-muted">
              Refresh the page to try again.
            </p>
          </div>
        ) : hasAny ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {coverLetters.map((cl) => {
              const displayTitle =
                cl.title?.trim() ||
                [cl.company, cl.jobTitle].filter(Boolean).join(" · ") ||
                "Untitled cover letter";
              const goto = () => router.push(`/cover-letter/${cl.id}/edit`);
              return (
                <div
                  key={cl.id}
                  role="button"
                  tabIndex={0}
                  onClick={goto}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      goto();
                    }
                  }}
                  className="group relative flex aspect-square cursor-pointer flex-col justify-between rounded-xl border border-border bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                        <Mail size={24} />
                      </div>
                      <CardMenu
                        ariaLabel={`Actions for ${displayTitle}`}
                        items={[
                          {
                            label: "Delete",
                            icon: <Trash2 size={14} />,
                            destructive: true,
                            onSelect: () => setPendingDeleteId(cl.id),
                          },
                        ]}
                      />
                    </div>
                    <h3 className="mt-6 line-clamp-2 text-lg font-semibold leading-tight text-foreground">
                      {displayTitle}
                    </h3>
                    <div className="mt-2 flex flex-col gap-1 text-xs text-muted">
                      {cl.company && (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2
                            size={11}
                            className="shrink-0 text-stone-dark"
                          />
                          <span className="truncate">{cl.company}</span>
                        </span>
                      )}
                      {cl.jobTitle && (
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase
                            size={11}
                            className="shrink-0 text-stone-dark"
                          />
                          <span className="truncate">{cl.jobTitle}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-medium text-muted">
                    Updated {new Date(cl.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })}

            <Link
              href="/cover-letter/new"
              className="flex aspect-square flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-border bg-transparent p-6 text-muted transition-all hover:-translate-y-1 hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface">
                <Plus size={24} />
              </div>
              <span className="font-medium">New cover letter</span>
            </Link>
          </div>
        ) : (
          <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-white p-12 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-stone-dark">
              <Mail size={32} />
            </div>
            <h2 className="mt-6 text-xl font-semibold">
              No cover letters yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted">
              Pick one of your resumes and a job description — we&apos;ll draft
              a tailored cover letter you can fine-tune.
            </p>
            <Link
              href="/cover-letter/new"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Sparkles size={14} />
              Generate one now
            </Link>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this cover letter?"
        description={`"${pendingTitle}" will be permanently removed. This can't be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleteCoverLetter.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteCoverLetter.isPending) setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
