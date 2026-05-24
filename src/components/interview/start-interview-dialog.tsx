"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mic, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useStartInterviewMutation } from "@/lib/queries/interview";
import type {
  InterviewDifficulty,
  InterviewDuration,
} from "@/types/interview";
import { cn } from "@/lib/utils";

const DIFFICULTIES: { value: InterviewDifficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const DURATIONS: {
  value: InterviewDuration;
  label: string;
  questions: number;
}[] = [
  { value: 10, label: "10 min", questions: 5 },
  { value: 20, label: "20 min", questions: 8 },
  { value: 30, label: "30 min", questions: 12 },
];

const TOPIC_MAX = 10000;

type Props = {
  open: boolean;
  onClose: () => void;
};

export function StartInterviewDialog({ open, onClose }: Props) {
  const router = useRouter();
  const startMutation = useStartInterviewMutation();

  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<InterviewDifficulty>("medium");
  const [durationMinutes, setDurationMinutes] =
    useState<InterviewDuration>(20);

  const submitting = startMutation.isPending;
  const trimmed = topic.trim();
  const canSubmit = trimmed.length > 0 && !submitting;

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, submitting, onClose]);

  useEffect(() => {
    if (open) {
      setTopic("");
      setDifficulty("medium");
      setDurationMinutes(20);
    }
  }, [open]);

  if (!open) return null;

  const handleStart = () => {
    if (!canSubmit) return;
    startMutation.mutate(
      { topic: trimmed, difficulty, durationMinutes },
      {
        onSuccess: ({ interviewId }) => {
          toast.success("Interview ready");
          onClose();
          router.push(`/interview/${interviewId}`);
        },
        onError: () => toast.error("Could not start interview"),
      },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-busy={submitting}
      onClick={() => {
        if (!submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-6 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200"
      >
        <header className="flex items-center justify-between border-b border-border px-7 py-5">
          <div className="flex items-center gap-2">
            <Mic size={16} className="text-primary" />
            <h3 className="text-base font-semibold">Start a new interview</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded p-1.5 text-muted transition-colors hover:bg-surface disabled:opacity-50"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </header>

        <div className="px-7 py-6">
          <p className="mb-6 text-sm text-muted">
            Practice on any topic, JD, or tech stack.
          </p>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="interview-topic"
                className="text-xs font-medium text-stone-dark"
              >
                Topic
              </label>
              <textarea
                id="interview-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Paste a job description, list a tech stack, or describe any topic you want to be interviewed on."
                disabled={submitting}
                maxLength={TOPIC_MAX}
                className={cn(
                  "h-36 w-full resize-y rounded-xl border border-foreground/10 bg-white p-4 text-sm leading-relaxed text-ink outline-none transition-colors",
                  "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-stone-dark">
                Difficulty
              </span>
              <div className="flex flex-wrap gap-2">
                {DIFFICULTIES.map((opt) => {
                  const active = difficulty === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDifficulty(opt.value)}
                      disabled={submitting}
                      className={cn(
                        "rounded-full px-4 py-1.5 text-xs font-medium transition-colors disabled:opacity-50",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "border border-foreground/10 bg-white text-foreground hover:bg-surface",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-stone-dark">
                Duration
              </span>
              <div className="flex flex-wrap gap-2">
                {DURATIONS.map((opt) => {
                  const active = durationMinutes === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDurationMinutes(opt.value)}
                      disabled={submitting}
                      className={cn(
                        "rounded-full px-4 py-1.5 text-xs font-medium transition-colors disabled:opacity-50",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "border border-foreground/10 bg-white text-foreground hover:bg-surface",
                      )}
                    >
                      {opt.label} · {opt.questions} Qs
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between border-t border-border bg-surface px-7 py-4">
          <div className="text-xs text-muted">
            {submitting
              ? "Generation takes 5–20 seconds."
              : "We'll generate the questions in a few seconds."}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-white disabled:opacity-50"
            >
              Cancel
            </button>
            <Button
              type="button"
              onClick={handleStart}
              disabled={!canSubmit}
              loading={submitting}
              size="default"
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Generating…
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  Start interview
                </>
              )}
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}
