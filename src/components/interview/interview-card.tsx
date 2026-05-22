"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mic, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

import { CardMenu } from "@/components/ui/card-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDeleteInterviewMutation } from "@/lib/queries/interview";
import type { InterviewListItem } from "@/types/interview";

type Props = {
  interview: InterviewListItem;
};

const TOPIC_PREVIEW = 120;

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export function InterviewCard({ interview }: Props) {
  const router = useRouter();
  const deleteInterview = useDeleteInterviewMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const topicRaw = interview.topic?.trim() ?? "";
  const topicSnippet =
    topicRaw.length > TOPIC_PREVIEW
      ? `${topicRaw.slice(0, TOPIC_PREVIEW).trimEnd()}…`
      : topicRaw || "Untitled interview";

  const completed = interview.status === "completed";
  const inProgress =
    interview.status === "started" || interview.status === "incomplete";

  const meta: string[] = [];
  if (interview.difficulty)
    meta.push(DIFFICULTY_LABEL[interview.difficulty] ?? interview.difficulty);
  if (interview.durationMinutes) meta.push(`${interview.durationMinutes} min`);
  if (interview.questionCount)
    meta.push(`${interview.questionCount} questions`);

  const goto = () => router.push(`/interview/${interview.id}`);

  const handleConfirmDelete = () => {
    deleteInterview.mutate(interview.id, {
      onSuccess: () => {
        setConfirmOpen(false);
        toast.success("Interview deleted.");
      },
      onError: () => toast.error("Couldn't delete this interview."),
    });
  };

  return (
    <>
      <div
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
              <Mic size={24} />
            </div>
            <CardMenu
              ariaLabel="Actions for this interview"
              items={[
                { label: "Open", onSelect: goto },
                {
                  label: "Delete",
                  icon: <Trash2 size={14} />,
                  destructive: true,
                  onSelect: () => setConfirmOpen(true),
                },
              ]}
            />
          </div>
          <h3 className="mt-6 line-clamp-2 text-base font-semibold leading-snug text-foreground">
            {topicSnippet}
          </h3>
          {meta.length > 0 && (
            <div className="mt-2 line-clamp-1 text-xs text-muted">
              {meta.join(" · ")}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {completed && (
              <>
                <span
                  className="h-1.5 w-1.5 rounded-full bg-accent-green"
                  aria-hidden
                />
                <span className="text-xs font-medium text-foreground">
                  Score{" "}
                  {interview.overallScore !== null
                    ? `${interview.overallScore}/10`
                    : "—"}
                </span>
              </>
            )}
            {inProgress && (
              <>
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-yellow"
                  aria-hidden
                />
                <span className="text-xs font-medium text-foreground">
                  In progress
                </span>
              </>
            )}
          </div>
          <div className="text-xs font-medium text-muted">
            {format(new Date(interview.createdAt), "MMM d, yyyy")}
          </div>
        </div>
      </div>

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
    </>
  );
}
