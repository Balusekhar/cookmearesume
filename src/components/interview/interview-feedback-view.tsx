"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Sparkles, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDeleteInterviewMutation } from "@/lib/queries/interview";
import type { InterviewRecord } from "@/types/interview";
import { cn } from "@/lib/utils";

type Props = {
  interview: InterviewRecord;
};

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

function scoreBandClasses(score: number | null): string {
  if (score === null) return "text-muted";
  if (score >= 8) return "text-accent-green";
  if (score >= 5) return "text-accent-yellow";
  return "text-accent-red";
}

export function InterviewFeedbackView({ interview }: Props) {
  const router = useRouter();
  const deleteInterview = useDeleteInterviewMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const sortedQuestions = [...interview.questions].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );

  const meta: string[] = [];
  if (interview.difficulty)
    meta.push(DIFFICULTY_LABEL[interview.difficulty] ?? interview.difficulty);
  if (interview.durationMinutes) meta.push(`${interview.durationMinutes} min`);
  if (interview.questionCount)
    meta.push(`${interview.questionCount} questions`);

  const handleConfirmDelete = () => {
    deleteInterview.mutate(interview.id, {
      onSuccess: () => {
        toast.success("Interview deleted.");
        router.push("/interview");
      },
      onError: () => toast.error("Couldn't delete this interview."),
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-foreground/10 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/interview"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
          <span className="text-base font-semibold text-ink">
            Interview feedback
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
        <section className="rounded-2xl border border-foreground/10 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Overall score
              </p>
              <h1
                className={cn(
                  "mt-1 text-4xl font-bold tracking-tight",
                  scoreBandClasses(interview.overallScore),
                )}
              >
                {interview.overallScore ?? "—"}
                <span className="ml-1 text-2xl text-muted">/10</span>
              </h1>
            </div>
            <div className="text-right text-xs text-muted">
              {meta.length > 0 && <div>{meta.join(" · ")}</div>}
              {interview.completedAt && (
                <div className="mt-1">
                  Completed {new Date(interview.completedAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>

          {interview.topic && (
            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Topic
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {interview.topic}
              </p>
            </div>
          )}

          {interview.overallFeedback && (
            <div className="mt-5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Feedback
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {interview.overallFeedback}
              </p>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">
            Question-by-question
          </h2>
          {sortedQuestions.map((q, idx) => {
            const isCorrect = q.isCorrect === true;
            return (
              <article
                key={q.id}
                className="rounded-2xl border border-foreground/10 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                      Question {idx + 1}
                    </p>
                    <h3 className="mt-1 text-base font-semibold leading-snug text-ink">
                      {q.question}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {q.isCorrect !== null &&
                      (isCorrect ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-green/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-green">
                          <CheckCircle2 size={11} />
                          Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-red/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-red">
                          <XCircle size={11} />
                          Needs work
                        </span>
                      ))}
                    {q.score !== null && (
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          scoreBandClasses(q.score),
                        )}
                      >
                        {q.score}/10
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">
                    Your answer
                  </p>
                  <div className="mt-1 whitespace-pre-wrap rounded-md bg-surface px-4 py-3 text-sm leading-relaxed text-foreground">
                    {q.answer?.trim() || (
                      <span className="italic text-muted">No answer given</span>
                    )}
                  </div>
                </div>

                {q.feedback && (
                  <div className="mt-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">
                      Feedback
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                      {q.feedback}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-6">
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-accent-red transition-colors hover:bg-accent-red/10"
          >
            <Trash2 size={14} />
            Delete this interview
          </button>
          <Button
            type="button"
            onClick={() => router.push("/interview")}
            size="lg"
            className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Sparkles size={14} />
            Start a new interview
          </Button>
        </section>
      </main>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this interview?"
        description="This interview and all its questions will be permanently removed. This can't be undone."
        confirmLabel="Delete"
        destructive
        loading={deleteInterview.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteInterview.isPending) setConfirmOpen(false);
        }}
      />
    </div>
  );
}
