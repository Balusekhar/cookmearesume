"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  useCompleteInterviewMutation,
  useSubmitAnswerMutation,
} from "@/lib/queries/interview";
import type {
  InterviewQuestionRecord,
  InterviewRecord,
} from "@/types/interview";
import { cn } from "@/lib/utils";

type Props = {
  interview: InterviewRecord;
};

const ANSWER_MAX = 10000;

export function InterviewTakeView({ interview }: Props) {
  const submitAnswer = useSubmitAnswerMutation();
  const completeInterview = useCompleteInterviewMutation();

  const initialQuestions = useMemo(
    () => [...interview.questions].sort((a, b) => a.orderIndex - b.orderIndex),
    [interview.questions],
  );

  const [questions, setQuestions] =
    useState<InterviewQuestionRecord[]>(initialQuestions);

  const firstUnansweredIndex = useMemo(() => {
    const idx = initialQuestions.findIndex(
      (q) => !q.answer || q.answer.trim().length === 0,
    );
    if (idx >= 0) return idx;
    return Math.max(0, initialQuestions.length - 1);
  }, [initialQuestions]);

  const [currentIndex, setCurrentIndex] = useState(firstUnansweredIndex);
  const [draftAnswer, setDraftAnswer] = useState<string>(
    initialQuestions[firstUnansweredIndex]?.answer ?? "",
  );

  useEffect(() => {
    setDraftAnswer(questions[currentIndex]?.answer ?? "");
  }, [currentIndex, questions]);

  const total = questions.length;
  const current = questions[currentIndex];
  const isLast = currentIndex === total - 1;

  const completing = completeInterview.isPending;
  const saving = submitAnswer.isPending;
  const trimmed = draftAnswer.trim();
  const canAdvance = trimmed.length > 0 && !saving && !completing;

  const persistCurrentAnswer = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (!current) {
        resolve();
        return;
      }
      submitAnswer.mutate(
        {
          id: interview.id,
          body: { questionId: current.id, answer: trimmed },
        },
        {
          onSuccess: () => {
            setQuestions((prev) => {
              const next = [...prev];
              next[currentIndex] = {
                ...next[currentIndex],
                answer: trimmed,
                answeredAt: new Date().toISOString(),
              };
              return next;
            });
            resolve();
          },
          onError: (err) => {
            toast.error("Couldn't save your answer. Try again.");
            reject(err);
          },
        },
      );
    });
  };

  const handleNext = async () => {
    if (!canAdvance) return;
    try {
      await persistCurrentAnswer();
      setCurrentIndex((idx) => Math.min(idx + 1, total - 1));
    } catch {
      // toast already shown
    }
  };

  const handleComplete = async () => {
    if (!canAdvance) return;
    try {
      await persistCurrentAnswer();
      completeInterview.mutate(interview.id, {
        onError: () =>
          toast.error("Couldn't generate feedback. Try again in a moment."),
      });
    } catch {
      // already toasted
    }
  };

  if (completing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <Loader2 size={32} className="animate-spin text-primary" />
        <h2 className="text-xl font-semibold">Generating your feedback…</h2>
        <p className="max-w-md text-sm text-muted">
          We&apos;re scoring each of your answers and writing personalised
          feedback. This usually takes 10–30 seconds — please keep this tab
          open.
        </p>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted">
        No questions found for this interview.
      </div>
    );
  }

  const progress = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;
  const topicPreview =
    interview.topic?.trim().length && interview.topic.trim().length > 64
      ? `${interview.topic.trim().slice(0, 64).trimEnd()}…`
      : interview.topic?.trim() || "Interview";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-foreground/10 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/interview"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <ArrowLeft size={14} />
            Exit
          </Link>
          <span className="line-clamp-1 max-w-md text-base font-semibold text-ink">
            {topicPreview}
          </span>
        </div>
        <div className="text-sm font-medium text-muted">
          Question {currentIndex + 1} of {total}
        </div>
      </header>

      <div className="h-1 w-full bg-surface">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10">
        <div className="rounded-2xl border border-foreground/10 bg-white p-7 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">
            Question {currentIndex + 1}
          </p>
          <h2 className="mt-2 text-xl font-semibold leading-snug text-ink">
            {current.question}
          </h2>

          <textarea
            value={draftAnswer}
            onChange={(e) => setDraftAnswer(e.target.value)}
            placeholder="Type your answer here…"
            disabled={saving || completing}
            maxLength={ANSWER_MAX}
            className={cn(
              "mt-6 h-56 w-full resize-y rounded-xl border border-foreground/10 bg-white p-4 text-sm leading-relaxed text-ink outline-none transition-colors",
              "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
            )}
          />

          <p className="mt-2 text-xs text-muted">
            Your progress is saved automatically.
          </p>

          <div className="mt-6 flex items-center justify-end">
            {isLast ? (
              <Button
                type="button"
                onClick={handleComplete}
                disabled={!canAdvance}
                size="lg"
                className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} />
                    Complete interview
                  </>
                )}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleNext}
                disabled={!canAdvance}
                size="lg"
                className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {saving ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight size={14} />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
