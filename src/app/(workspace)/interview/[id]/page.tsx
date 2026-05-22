"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { InterviewFeedbackView } from "@/components/interview/interview-feedback-view";
import { InterviewTakeView } from "@/components/interview/interview-take-view";
import { useInterviewQuery } from "@/lib/queries/interview";

export default function InterviewByIdPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data, isError, isPending } = useInterviewQuery(id);

  useEffect(() => {
    if (isError) router.replace("/interview");
  }, [isError, router]);

  if (isPending || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Loading interview…
      </div>
    );
  }

  if (data.status === "completed") {
    return <InterviewFeedbackView interview={data} />;
  }

  return <InterviewTakeView interview={data} />;
}
