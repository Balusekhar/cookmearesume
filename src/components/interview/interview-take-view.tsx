"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mic,
  Pencil,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "sonner";

import { AmbientWave } from "@/components/interview/ambient-wave";
import {
  useTts,
  useVoiceCapture,
} from "@/components/interview/use-voice-interview";
import { Button } from "@/components/ui/button";
import {
  useCompleteInterviewMutation,
  useSubmitAnswerMutation,
} from "@/lib/queries/interview";
import { cn } from "@/lib/utils";
import type {
  InterviewQuestionRecord,
  InterviewRecord,
} from "@/types/interview";

type Props = {
  interview: InterviewRecord;
};

type InputMode = "voice" | "text";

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
  const [muted, setMuted] = useState(false);

  const total = questions.length;
  const current = questions[currentIndex];
  const isLast = currentIndex === total - 1;

  const completing = completeInterview.isPending;

  const persistAnswer = (answer: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (!current) {
        resolve();
        return;
      }
      submitAnswer.mutate(
        {
          id: interview.id,
          body: { questionId: current.id, answer },
        },
        {
          onSuccess: () => {
            setQuestions((prev) => {
              const next = [...prev];
              next[currentIndex] = {
                ...next[currentIndex],
                answer,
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

  const handleNext = async (answer: string) => {
    try {
      await persistAnswer(answer);
      setCurrentIndex((idx) => Math.min(idx + 1, total - 1));
    } catch {
      // toast already shown
    }
  };

  const handleComplete = async (answer: string) => {
    try {
      await persistAnswer(answer);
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
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background text-sm text-muted">
        No questions found for this interview.
      </div>
    );
  }

  const topicPreview =
    interview.topic?.trim().length && interview.topic.trim().length > 64
      ? `${interview.topic.trim().slice(0, 64).trimEnd()}…`
      : interview.topic?.trim() || "Interview";

  return (
    <QuestionRunner
      key={current.id}
      question={current}
      questionIndex={currentIndex}
      total={total}
      isLast={isLast}
      topicPreview={topicPreview}
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      saving={submitAnswer.isPending}
      onNext={handleNext}
      onComplete={handleComplete}
    />
  );
}

type RunnerProps = {
  question: InterviewQuestionRecord;
  questionIndex: number;
  total: number;
  isLast: boolean;
  topicPreview: string;
  muted: boolean;
  onToggleMute: () => void;
  saving: boolean;
  onNext: (answer: string) => Promise<void>;
  onComplete: (answer: string) => Promise<void>;
};

function QuestionRunner({
  question,
  questionIndex,
  total,
  isLast,
  topicPreview,
  muted,
  onToggleMute,
  saving,
  onNext,
  onComplete,
}: RunnerProps) {
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [draftAnswer, setDraftAnswer] = useState<string>(question.answer ?? "");

  const voice = useVoiceCapture();
  const tts = useTts(question.question, { muted, autoplay: true });

  useEffect(() => {
    if (voice.error) toast.error(voice.error);
  }, [voice.error]);

  const liveTranscript = voice.interim
    ? `${voice.transcript} ${voice.interim}`.trim()
    : voice.transcript;

  const displayedAnswer =
    inputMode === "voice" && voice.isListening ? liveTranscript : draftAnswer;

  const trimmed = displayedAnswer.trim();
  const canAdvance = trimmed.length > 0 && !saving;

  const commitVoiceToDraft = () => {
    if (inputMode === "voice" && voice.isListening) {
      setDraftAnswer(voice.transcript.trim());
    }
    voice.stop();
  };

  const handleMicTap = () => {
    if (voice.isListening) {
      commitVoiceToDraft();
    } else {
      void voice.start(draftAnswer);
    }
  };

  const handleToggleMode = () => {
    if (inputMode === "voice") {
      commitVoiceToDraft();
      setInputMode("text");
    } else {
      setInputMode("voice");
    }
  };

  const handleNextClick = async () => {
    if (!canAdvance) return;
    voice.stop();
    tts.cancel();
    await onNext(trimmed);
  };

  const handleCompleteClick = async () => {
    if (!canAdvance) return;
    voice.stop();
    tts.cancel();
    await onComplete(trimmed);
  };

  const handleToggleMute = () => {
    onToggleMute();
    if (!muted) tts.cancel();
  };

  const progress = total > 0 ? ((questionIndex + 1) / total) * 100 : 0;
  const showInterim = voice.isListening && voice.interim.length > 0;
  const hasAnswerText = displayedAnswer.trim().length > 0 || showInterim;

  return (
    <div className="fixed inset-0 z-40 flex flex-col overflow-hidden bg-background text-foreground">
      <AmbientWave active={voice.isListening} amplitude={voice.amplitude} />

      <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-foreground/10 bg-white/80 px-6 py-3 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? "Unmute narration" : "Mute narration"}
            title={muted ? "Unmute narration" : "Mute narration"}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-ink",
              tts.isSpeaking && !muted && "text-primary",
            )}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <div className="text-sm font-medium text-muted">
            Question {questionIndex + 1} of {total}
          </div>
        </div>
      </header>

      <div className="relative z-20 h-1 w-full bg-surface">
        <div
          className="h-full bg-primary transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 overflow-y-auto px-6 py-10">
        <div className="w-full rounded-3xl border border-foreground/10 bg-white/85 p-7 shadow-sm backdrop-blur">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Question {questionIndex + 1}
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-snug text-ink">
                {question.question}
              </h2>
            </div>
            <button
              type="button"
              onClick={tts.speak}
              aria-label="Replay question"
              title="Replay question"
              className="shrink-0 rounded-full p-2 text-muted transition-colors hover:bg-surface hover:text-ink"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {inputMode === "voice" ? (
          <div className="flex w-full flex-col items-center gap-5">
            <button
              type="button"
              onClick={handleMicTap}
              disabled={!voice.isSupported || saving}
              aria-label={
                voice.isListening ? "Stop recording" : "Start recording"
              }
              className={cn(
                "relative grid h-24 w-24 place-items-center rounded-full text-white shadow-lg transition-all",
                voice.isListening
                  ? "scale-110 bg-accent-red"
                  : "bg-primary hover:bg-primary-hover",
                (!voice.isSupported || saving) &&
                  "cursor-not-allowed opacity-50",
              )}
            >
              {voice.isListening ? (
                <Square size={26} fill="currentColor" />
              ) : (
                <Mic size={28} />
              )}
              {voice.isListening && (
                <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-accent-red/40" />
              )}
            </button>
            <p className="text-center text-sm text-muted">
              {!voice.isSupported
                ? "Voice input isn't available — switch to typing."
                : voice.isListening
                  ? "Listening — tap to stop"
                  : draftAnswer.trim().length > 0
                    ? "Tap mic to keep talking"
                    : "Tap mic to start answering"}
            </p>

            {hasAnswerText && (
              <div className="w-full rounded-2xl border border-foreground/10 bg-white/85 p-5 shadow-sm backdrop-blur">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">
                  Your answer
                </p>
                <p className="whitespace-pre-wrap text-base leading-relaxed text-ink">
                  {voice.isListening ? voice.transcript : draftAnswer}
                  {showInterim && (
                    <span className="text-muted">
                      {voice.transcript ? " " : ""}
                      {voice.interim}
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full">
            <textarea
              value={draftAnswer}
              onChange={(e) => setDraftAnswer(e.target.value)}
              placeholder="Type your answer here…"
              disabled={saving}
              maxLength={ANSWER_MAX}
              className={cn(
                "h-56 w-full resize-y rounded-2xl border border-foreground/10 bg-white/85 p-4 text-sm leading-relaxed text-ink shadow-sm outline-none backdrop-blur transition-colors",
                "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
              )}
            />
            <p className="mt-2 text-xs text-muted">
              Your progress is saved automatically.
            </p>
          </div>
        )}

        <div className="flex w-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleToggleMode}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-white/60 hover:text-ink"
          >
            {inputMode === "voice" ? (
              <>
                <Pencil size={14} /> Type instead
              </>
            ) : (
              <>
                <Mic size={14} /> Use voice
              </>
            )}
          </button>

          {isLast ? (
            <Button
              type="button"
              onClick={handleCompleteClick}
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
              onClick={handleNextClick}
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
      </main>
    </div>
  );
}
