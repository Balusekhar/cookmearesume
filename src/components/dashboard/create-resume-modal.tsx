"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileUp,
  Loader2,
  Sparkles,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { parsePdf } from "@/lib/parse-pdf";
import { applyAtsRewrites, ATS_OVERLAY_KEY } from "@/lib/ats-overlay";
import { ingestParsedResume, isResumeSchemaShape } from "@/lib/resume-ingest";
import { cn } from "@/lib/utils";
import type { AtsOverlay, AtsResumeResponse } from "@/types/ats";

const MAX_PDF_BYTES = 10 * 1024 * 1024;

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
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  const pickFile = (candidate: File | undefined) => {
    if (!candidate) return;
    const isPdf =
      candidate.type === "application/pdf" ||
      candidate.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setFile(null);
      setError("Only PDF files are supported.");
      return;
    }
    if (candidate.size > MAX_PDF_BYTES) {
      setFile(null);
      setError("File is over 10 MB. Try a smaller PDF.");
      return;
    }
    setError(null);
    setFile(candidate);
  };

  const handleParse = async () => {
    if (!file || parsing) return;
    setParsing(true);
    setError(null);
    try {
      const { text } = await parsePdf(file);
      const res = await fetch("http://localhost:8787/api/resume/parse", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const json = (await res.json().catch(() => null)) as
        | { isResume: boolean; reason?: string; data: unknown }
        | null;
      if (!res.ok || !json) {
        throw new Error(`parse request failed: ${res.status}`);
      }

      if (!json.isResume) {
        toast.error("That doesn't look like a resume", {
          description:
            json.reason ?? "We couldn't recognize this document as a resume.",
        });
        setFile(null);
        setParsing(false);
        return;
      }

      const normalized = ingestParsedResume(json.data);
      sessionStorage.setItem(
        "cookmearesume:draft",
        JSON.stringify(normalized),
      );
      onComplete();
      router.push("/dashboard/resume/edit");
    } catch (err) {
      console.error("[resume] pdf parse failed", err);
      setError("Couldn't read this PDF — try another file.");
      setParsing(false);
    }
  };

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
          pickFile(e.dataTransfer.files[0]);
        }}
        className={cn(
          "block cursor-pointer rounded-xl border-2 border-dashed border-border bg-background p-10 text-center transition-colors",
          dragging && "border-primary bg-primary/5",
          error && "border-accent-red/60",
        )}
      >
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          disabled={parsing}
          onChange={(e) => {
            pickFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white">
          {file ? (
            <Check size={20} className="text-primary" />
          ) : (
            <Upload size={18} className="text-stone-dark" />
          )}
        </div>
        {file ? (
          <div>
            <div className="mb-1 text-sm font-medium">{file.name}</div>
            <button
              type="button"
              disabled={parsing}
              onClick={(e) => {
                e.preventDefault();
                setFile(null);
                setError(null);
              }}
              className="text-xs text-muted underline disabled:no-underline disabled:opacity-50"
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
              PDF up to 10 MB · or{" "}
              <span className="underline">browse files</span>
            </div>
          </>
        )}
      </label>

      {error && (
        <p className="mt-3 text-xs font-medium text-accent-red" role="alert">
          {error}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onComplete}
          disabled={parsing}
          className="text-sm font-medium text-muted hover:underline disabled:no-underline disabled:opacity-50"
        >
          Skip — start with a blank resume
        </button>
        <Button
          onClick={handleParse}
          disabled={!file || parsing}
          size="sm"
          className={cn(
            "gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
            parsing &&
              "animate-parsing disabled:opacity-100 disabled:pointer-events-auto disabled:cursor-wait",
          )}
        >
          {parsing ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Parsing…
            </>
          ) : (
            <>
              Parse &amp; continue
              <ArrowRight size={14} />
            </>
          )}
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
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canSubmit = jobDescription.trim().length >= 50;

  const handleGenerate = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("http://localhost:8787/api/resume/ats-resume", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      });

      if (res.status === 404) {
        toast.error("Set a primary resume first", {
          description:
            "Generating from a JD needs a primary resume to tailor.",
        });
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        throw new Error(`ats request failed: ${res.status}`);
      }

      const json = (await res.json().catch(() => null)) as
        | AtsResumeResponse
        | null;
      if (!json || !isResumeSchemaShape(json.primary)) {
        throw new Error("invalid ats response");
      }

      const normalized = ingestParsedResume(json.primary);
      const { resume: applied, originals } = applyAtsRewrites(
        normalized,
        json.rewrites ?? [],
      );

      sessionStorage.setItem(
        "cookmearesume:draft",
        JSON.stringify(applied),
      );
      const overlay: AtsOverlay = {
        keywords: json.keywords ?? [],
        originals,
      };
      sessionStorage.setItem(ATS_OVERLAY_KEY, JSON.stringify(overlay));

      onComplete();
      router.push("/dashboard/resume/edit");
    } catch (err) {
      console.error("[resume] ats generate failed", err);
      const message = "Couldn't generate — please try again.";
      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  };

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
        disabled={submitting}
        className={cn(
          "h-48 w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground outline-none transition-colors",
          "placeholder:text-muted focus:border-primary",
          error && "border-accent-red/60",
        )}
      />

      {error && (
        <p className="mt-3 text-xs font-medium text-accent-red" role="alert">
          {error}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="text-xs text-muted">
          {jobDescription.length > 0
            ? `${jobDescription.length} characters`
            : "Tip: paste the full posting for best results"}
        </div>
        <Button
          onClick={handleGenerate}
          disabled={!canSubmit || submitting}
          size="sm"
          className={cn(
            "gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover",
            submitting &&
              "animate-parsing disabled:opacity-100 disabled:pointer-events-auto disabled:cursor-wait",
          )}
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Generating…
            </>
          ) : (
            <>
              <Sparkles size={14} />
              Generate resume
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
