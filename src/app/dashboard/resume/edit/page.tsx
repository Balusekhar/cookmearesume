"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ResumeEdit } from "@/components/resume-edit/resume-edit";
import { isResumeSchemaShape } from "@/lib/resume-ingest";
import type { ResumeSchema } from "@/types/resume";

const DRAFT_KEY = "cookmearesume:draft";

export default function ResumeEditPage() {
  const router = useRouter();
  const [resume, setResume] = useState<ResumeSchema | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) {
      router.replace("/dashboard");
      return;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isResumeSchemaShape(parsed)) {
        router.replace("/dashboard");
        return;
      }
      // One-shot hydrate from a client-only API (sessionStorage); SSR cannot
      // supply this value, so deriving it in render isn't possible.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResume(parsed);
    } catch {
      router.replace("/dashboard");
    }
  }, [router]);

  if (!resume) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Loading editor…
      </div>
    );
  }

  return <ResumeEdit initialResume={resume} />;
}
