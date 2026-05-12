"use client";

import { FileText, MoreHorizontal, Plus, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Resume = {
  id: string;
  name: string;
  createdAt: string;
  isPrimary: boolean;
};

type ResumesListProps = {
  resumes: Resume[];
  hasPrimary: boolean;
  onNew: () => void;
  onCreatePrimary: () => void;
  onOpen: (id: string) => void;
};

export function ResumesList({
  resumes,
  hasPrimary,
  onNew,
  onCreatePrimary,
  onOpen,
}: ResumesListProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 duration-300">
      {!hasPrimary && <NoPrimaryBanner onCreate={onCreatePrimary} />}

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Your resumes</h2>
          <p className="text-sm text-muted">
            {resumes.length} {resumes.length === 1 ? "resume" : "resumes"}
          </p>
        </div>
        <Button
          onClick={onNew}
          size="sm"
          className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          <Plus size={15} />
          New resume
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-white">
        <div className="grid grid-cols-12 gap-4 border-b border-border bg-background px-6 py-3 text-xs font-medium uppercase tracking-wider text-muted">
          <div className="col-span-5">Resume</div>
          <div className="col-span-4">Target role</div>
          <div className="col-span-2">Created</div>
          <div className="col-span-1" />
        </div>

        {resumes.map((resume) => (
          <ResumeRow key={resume.id} resume={resume} onClick={() => onOpen(resume.id)} />
        ))}
      </div>
    </div>
  );
}

function NoPrimaryBanner({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="mb-6 flex items-center justify-between rounded-xl border border-border border-l-[3px] border-l-primary bg-white px-5 py-4">
      <div className="flex items-center gap-3">
        <Star size={16} className="text-primary" />
        <div>
          <div className="text-sm font-semibold">No primary resume set</div>
          <div className="text-xs text-muted">
            Set a primary resume to auto-generate tailored versions from job
            descriptions.
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onCreate}
        className="rounded-md px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/5"
      >
        Create primary →
      </button>
    </div>
  );
}

function ResumeRow({ resume, onClick }: { resume: Resume; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "group grid grid-cols-12 items-center gap-4 border-b border-border px-6 py-4 transition-colors last:border-b-0",
        "cursor-pointer hover:bg-foreground/[0.018]",
      )}
    >
      <div className="col-span-5 flex min-w-0 items-center gap-3">
        <div
          className={cn(
            "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md",
            resume.isPrimary ? "bg-primary/10" : "bg-surface",
          )}
        >
          <FileText
            size={15}
            className={resume.isPrimary ? "text-primary" : "text-stone-dark"}
          />
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium">{resume.name}</span>
          {resume.isPrimary && (
            <span className="inline-flex flex-shrink-0 items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
              <Star size={9} fill="currentColor" strokeWidth={0} />
              Primary
            </span>
          )}
        </div>
      </div>
      <div className="col-span-2 text-sm text-muted">{resume.createdAt}</div>

      <div className="col-span-1 flex justify-end opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          className="rounded p-1.5 text-muted transition-colors hover:bg-surface"
          aria-label="Resume actions"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>
    </div>
  );
}
