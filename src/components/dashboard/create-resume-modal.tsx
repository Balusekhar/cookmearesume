"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileUp,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type CreateStep = "choose" | "scratch" | "jd";

type CreateResumeModalProps = {
  step: CreateStep;
  setStep: (step: CreateStep) => void;
  onClose: () => void;
  isPrimary: boolean;
  jobDescription: string;
  setJobDescription: (value: string) => void;
};

export function CreateResumeModal({
  step,
  setStep,
  onClose,
  isPrimary,
  jobDescription,
  setJobDescription,
}: CreateResumeModalProps) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-6 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200"
      >
        <header className="flex items-center justify-between border-b border-border px-7 py-5">
          <div className="flex items-center gap-3">
            {step !== "choose" && (
              <button
                type="button"
                onClick={() => setStep("choose")}
                className="rounded p-1 text-muted transition-colors hover:bg-surface"
                aria-label="Back"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div>
              <h3 className="text-base font-semibold">
                {step === "choose" &&
                  (isPrimary ? "Create primary resume" : "New resume")}
                {step === "scratch" && "Start from scratch"}
                {step === "jd" && "Generate from job description"}
              </h3>
              {isPrimary && step === "choose" && (
                <p className="mt-0.5 text-xs text-muted">
                  This resume becomes the source for AI-generated variants.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-muted transition-colors hover:bg-surface"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </header>

        <div className="p-7">
          {step === "choose" && (
            <ChooseStep setStep={setStep} isPrimary={isPrimary} />
          )}
          {step === "scratch" && <ScratchStep onComplete={onClose} />}
          {step === "jd" && (
            <JDStep
              jobDescription={jobDescription}
              setJobDescription={setJobDescription}
              onComplete={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ChooseStep({
  setStep,
  isPrimary,
}: {
  setStep: (step: CreateStep) => void;
  isPrimary: boolean;
}) {
  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        {isPrimary
          ? "Choose how to build your primary resume. You can always edit it later."
          : "How would you like to create this resume?"}
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ChoiceCard
          icon={<FileUp size={18} />}
          title="Start from scratch"
          description="Upload an existing resume to parse, or skip to start with a blank canvas."
          onClick={() => setStep("scratch")}
        />
        <ChoiceCard
          icon={<Wand2 size={18} />}
          title="Generate from JD"
          description="Paste a job description and we'll create a tailored ATS-optimized resume."
          onClick={() => setStep("jd")}
          accent
        />
      </div>
    </div>
  );
}

type ChoiceCardProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  accent?: boolean;
};

function ChoiceCard({
  icon,
  title,
  description,
  onClick,
  accent = false,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group rounded-xl border border-border bg-white p-5 text-left shadow-sm transition-all",
        "hover:-translate-y-px hover:border-primary hover:shadow-md hover:shadow-primary/10",
      )}
    >
      <div
        className={cn(
          "mb-4 flex h-10 w-10 items-center justify-center rounded-lg",
          accent
            ? "bg-primary text-primary-foreground"
            : "bg-surface text-stone-dark",
        )}
      >
        {icon}
      </div>
      <div className="mb-1 text-sm font-semibold">{title}</div>
      <div className="mb-3 text-xs leading-relaxed text-muted">
        {description}
      </div>
      <div className="inline-flex items-center gap-1 text-xs font-medium text-primary">
        Continue
        <ArrowRight
          size={12}
          className="transition-transform group-hover:translate-x-0.5"
        />
      </div>
    </button>
  );
}

function ScratchStep({ onComplete }: { onComplete: () => void }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div>
      <p className="mb-4 text-sm text-muted">
        Upload your existing resume and we&apos;ll parse it for you, or skip
        ahead to build from a blank canvas.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) setFileName(file.name);
        }}
        className={cn(
          "block cursor-pointer rounded-xl border-2 border-dashed border-border bg-background p-10 text-center transition-colors",
          dragging && "border-primary bg-primary/5",
        )}
      >
        <input
          type="file"
          accept=".pdf,.docx,.doc"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setFileName(file.name);
          }}
        />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white">
          {fileName ? (
            <Check size={20} className="text-primary" />
          ) : (
            <Upload size={18} className="text-stone-dark" />
          )}
        </div>
        {fileName ? (
          <div>
            <div className="mb-1 text-sm font-medium">{fileName}</div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setFileName(null);
              }}
              className="text-xs text-muted underline"
            >
              Choose a different file
            </button>
          </div>
        ) : (
          <>
            <div className="mb-1 text-sm font-medium">
              Drop your resume here
            </div>
            <div className="text-xs text-muted">
              PDF or DOCX up to 10MB · or{" "}
              <span className="underline">browse files</span>
            </div>
          </>
        )}
      </label>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onComplete}
          className="text-sm font-medium text-muted hover:underline"
        >
          Skip — start with a blank resume
        </button>
        <Button
          onClick={onComplete}
          disabled={!fileName}
          size="sm"
          className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          Parse &amp; continue
          <ArrowRight size={14} />
        </Button>
      </div>
    </div>
  );
}

function JDStep({
  jobDescription,
  setJobDescription,
  onComplete,
}: {
  jobDescription: string;
  setJobDescription: (value: string) => void;
  onComplete: () => void;
}) {
  const canSubmit = jobDescription.trim().length >= 50;

  return (
    <div>
      <p className="mb-4 text-sm text-muted">
        Paste the full job description below. We&apos;ll extract requirements
        and generate a tailored, ATS-optimized resume.
      </p>

      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste the job description here…"
        className={cn(
          "h-48 w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground outline-none transition-colors",
          "placeholder:text-muted focus:border-primary",
        )}
      />

      <div className="mt-4 flex items-center justify-between">
        <div className="text-xs text-muted">
          {jobDescription.length > 0
            ? `${jobDescription.length} characters`
            : "Tip: paste the full posting for best results"}
        </div>
        <Button
          onClick={onComplete}
          disabled={!canSubmit}
          size="sm"
          className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          <Sparkles size={14} />
          Generate resume
        </Button>
      </div>
    </div>
  );
}
