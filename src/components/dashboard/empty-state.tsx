"use client";

import { ArrowRight, FileUp, Sparkles, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type EmptyStateProps = {
  onCreate: () => void;
};

export function EmptyState({ onCreate }: EmptyStateProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 duration-300">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-white p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.025] bg-[linear-gradient(to_right,var(--color-foreground)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-foreground)_1px,transparent_1px)] bg-[size:32px_32px]"
        />

        <div className="relative max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-stone-dark">
            <Sparkles size={11} className="text-primary" />
            Get started
          </div>

          <h2 className="mb-3 text-4xl font-bold tracking-tight">
            Create your primary resume
          </h2>
          <p className="mb-8 max-w-xl text-base leading-relaxed text-muted">
            Your primary resume is the foundation we use to automatically tailor
            new resumes to any job description. Build it once — generate
            forever.
          </p>

          <div className="flex items-center gap-4">
            <Button
              onClick={onCreate}
              className="h-11 gap-2 bg-primary px-5 text-primary-foreground shadow-sm hover:bg-primary-hover"
            >
              Create primary resume
              <ArrowRight size={16} />
            </Button>
          </div>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-8 border-t border-border pt-8 sm:grid-cols-2">
          <MethodPreview
            icon={<FileUp size={15} />}
            title="Start from scratch"
            description="Upload an existing resume to parse, or build from a blank canvas."
          />
          <MethodPreview
            icon={<Wand2 size={15} />}
            title="Generate from a job description"
            description="Paste a JD and we'll create a tailored, ATS-optimized resume."
          />
        </div>
      </div>
    </div>
  );
}

type MethodPreviewProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function MethodPreview({ icon, title, description }: MethodPreviewProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-surface text-stone-dark">
        {icon}
      </div>
      <div>
        <div className="text-sm font-semibold">{title}</div>
        <div className="mt-0.5 text-xs leading-relaxed text-muted">
          {description}
        </div>
      </div>
    </div>
  );
}
