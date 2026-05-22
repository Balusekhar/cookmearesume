"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { InterviewList } from "@/components/interview/interview-list";
import { StartInterviewDialog } from "@/components/interview/start-interview-dialog";

export default function InterviewPage() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              Interviews
            </h1>
            <p className="mt-2 text-base text-muted">
              Practice on any topic, JD, or tech stack — and get scored feedback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-primary-dark bg-primary px-4 py-2 text-sm font-medium text-white shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)] transition-colors hover:bg-primary-hover"
          >
            <Sparkles size={14} />
            New interview
          </button>
        </div>

        <InterviewList onStart={() => setDialogOpen(true)} />
      </main>

      <StartInterviewDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  );
}
