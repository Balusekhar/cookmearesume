"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ResumeEdit } from "@/components/resume-edit/resume-edit";
import { ingestParsedResume } from "@/lib/resume-ingest";
import type { ResumeSchema } from "@/types/resume";

export default function ResumeEditByIdPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [resume, setResume] = useState<ResumeSchema | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`http://localhost:8787/api/resume/${id}`, {
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
        return res.json();
      })
      .then((data: unknown) => {
        if (cancelled) return;
        const normalized = ingestParsedResume(data);
        if (!normalized.id) normalized.id = id;
        setResume(normalized);
      })
      .catch((err) => {
        console.error("[resume] load failed", err);
        if (!cancelled) setNotFound(true);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (notFound) router.replace("/dashboard");
  }, [notFound, router]);

  if (!resume) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Loading editor…
      </div>
    );
  }

  return <ResumeEdit initialResume={resume} />;
}
