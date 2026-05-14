"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ResumeEdit } from "@/components/resume-edit/resume-edit";
import { ATS_OVERLAY_KEY, isAtsOverlayShape } from "@/lib/ats-overlay";
import { isResumeSchemaShape } from "@/lib/resume-ingest";
import type { AtsOverlay } from "@/types/ats";
import type { ResumeSchema } from "@/types/resume";

const DRAFT_KEY = "cookmearesume:draft";

export default function ResumeEditPage() {
  const router = useRouter();
  const [resume, setResume] = useState<ResumeSchema | null>(null);
  const [overlay, setOverlay] = useState<AtsOverlay | undefined>(undefined);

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

      const rawOverlay = sessionStorage.getItem(ATS_OVERLAY_KEY);
      if (rawOverlay) {
        try {
          const parsedOverlay: unknown = JSON.parse(rawOverlay);
          if (isAtsOverlayShape(parsedOverlay)) {
            setOverlay(parsedOverlay);
          }
        } catch {
          /* degrade gracefully */
        }
      }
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

  return <ResumeEdit initialResume={resume} initialAtsOverlay={overlay} />;
}
