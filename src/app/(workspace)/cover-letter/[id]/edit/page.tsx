"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";

import { CoverLetterEdit } from "@/components/cover-letter-edit/cover-letter-edit";
import { useCoverLetterQuery } from "@/lib/queries/cover-letter";

export default function CoverLetterEditByIdPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data, isError, isPending } = useCoverLetterQuery(id);

  useEffect(() => {
    if (isError) router.replace("/cover-letter");
  }, [isError, router]);

  const initial = useMemo(() => {
    if (!data) return null;
    return {
      title: data.title?.trim() || "Untitled cover letter",
      name: data.name ?? "",
      email: data.email ?? "",
      phone: data.phone ?? "",
      location: data.location ?? "",
      todayDate: data.todayDate ?? "",
      paragraphs: data.content?.paragraphs ?? [],
    };
  }, [data]);

  if (isPending || !initial) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
        Loading editor…
      </div>
    );
  }

  return <CoverLetterEdit id={id} initial={initial} />;
}
