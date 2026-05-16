"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { ResumeEdit } from "@/components/resume-edit/resume-edit";
import { useResumeQuery } from "@/lib/queries/resumes";

export default function ResumeEditByIdPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data: resume, isError } = useResumeQuery(id);

  useEffect(() => {
    if (isError) router.replace("/dashboard");
  }, [isError, router]);

  if (!resume) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Loading editor…
      </div>
    );
  }

  return <ResumeEdit initialResume={resume} />;
}
