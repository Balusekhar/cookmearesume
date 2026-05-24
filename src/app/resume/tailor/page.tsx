"use client";

import { ArrowLeft, ArrowRight, Loader2, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { ResumeEdit } from "@/components/resume-edit/resume-edit";
import { Button } from "@/components/ui/button";
import { applyAtsRewrites, mergeSkills } from "@/lib/ats-overlay";
import {
  useExtractKeywordsMutation,
  useGenerateRewriteMutation,
} from "@/lib/queries/ats";
import { ingestParsedResume } from "@/lib/resume-ingest";
import { cn } from "@/lib/utils";
import type { AtsHighlights } from "@/types/ats";
import type { ResumeSchema } from "@/types/resume";
import { isAxiosError } from "axios";

const USER_CONTEXT_MAX = 250;
const TARGET_FIELD_MAX = 200;

type Step = "jd" | "keywords" | "editing";

type TailorResult = {
  resume: ResumeSchema;
  highlights: AtsHighlights;
};

export default function TailorResumePage() {
  const [step, setStep] = useState<Step>("jd");
  const [jobDescription, setJobDescription] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [userContext, setUserContext] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [tailored, setTailored] = useState<TailorResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const extractMutation = useExtractKeywordsMutation();
  const rewriteMutation = useGenerateRewriteMutation();
  const submitting = extractMutation.isPending || rewriteMutation.isPending;

  const canSubmitJd = jobDescription.trim().length >= 50;
  const canGenerate = selected.size >= 1;

  const handleExtract = () => {
    if (!canSubmitJd || submitting) return;
    setError(null);
    extractMutation.mutate(
      { jobDescription },
      {
        onSuccess: (json) => {
          if (!Array.isArray(json.keywords)) {
            toast.error("Failed to extract keywords");
            return;
          }
          setKeywords(json.keywords);
          setSelected(new Set());
          setStep("keywords");
        },
        onError: (err) => {
          const status = isAxiosError(err) ? err.response?.status : undefined;
          if (status === 401) {
            toast.error("Sign in required");
            return;
          }
          if (status === 400) {
            setError("Job description can't be empty.");
            return;
          }
          console.error("[ats] keyword extraction failed", err);
          toast.error("Failed to extract keywords");
        },
      },
    );
  };

  const handleGenerate = () => {
    if (!canGenerate || submitting) return;
    setError(null);
    const trimmedContext = userContext.trim();
    const trimmedCompany = company.trim();
    const trimmedJobTitle = jobTitle.trim();
    rewriteMutation.mutate(
      {
        keywords: [...selected],
        userContext: trimmedContext.length > 0 ? trimmedContext : undefined,
        company: trimmedCompany.length > 0 ? trimmedCompany : undefined,
        jobTitle: trimmedJobTitle.length > 0 ? trimmedJobTitle : undefined,
      },
      {
        onSuccess: (json) => {
          if (
            typeof json.newResumeId !== "string" ||
            !json.primary ||
            !Array.isArray(json.rewrites)
          ) {
            toast.error("Failed to generate rewrites");
            return;
          }

          const normalized = ingestParsedResume(json.primary);
          const { resume: withRewrites, rewrittenBulletIds } = applyAtsRewrites(
            normalized,
            json.rewrites,
          );
          const { skills, addedLower } = mergeSkills(withRewrites.skills, [
            ...selected,
          ]);
          const finalResume: ResumeSchema = {
            ...withRewrites,
            id: json.newResumeId,
            summary: json.summary,
            skills,
          };

          setTailored({
            resume: finalResume,
            highlights: {
              rewrittenBulletIds,
              summaryChanged:
                typeof json.summary === "string" && json.summary.length > 0,
              addedSkills: addedLower,
            },
          });
          setStep("editing");
        },
        onError: (err) => {
          const status = isAxiosError(err) ? err.response?.status : undefined;
          if (status === 401) {
            toast.error("Sign in required");
            return;
          }
          if (status === 400) {
            setError("Pick at least one keyword.");
            return;
          }
          if (status === 404) {
            toast.error("Set a primary resume first", {
              description:
                "Generating a tailored resume needs a primary resume to start from.",
            });
            return;
          }
          console.error("[ats] rewrite failed", err);
          toast.error("Failed to generate rewrites");
        },
      },
    );
  };

  if (step === "editing" && tailored) {
    return (
      <ResumeEdit
        initialResume={tailored.resume}
        highlights={tailored.highlights}
        backHref="/dashboard"
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-foreground/10 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
          <span className="text-base font-semibold text-ink">
            Tailor resume to a job description
          </span>
        </div>
        <Stepper step={step} />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10">
        {step === "jd" && (
          <JDView
            value={jobDescription}
            onChange={setJobDescription}
            onSubmit={handleExtract}
            disabled={!canSubmitJd}
            submitting={submitting}
            error={error}
          />
        )}
        {step === "keywords" && (
          <KeywordsView
            keywords={keywords}
            selected={selected}
            onToggle={(k) =>
              setSelected((prev) => {
                const next = new Set(prev);
                if (next.has(k)) next.delete(k);
                else next.add(k);
                return next;
              })
            }
            userContext={userContext}
            onUserContextChange={(v) =>
              setUserContext(v.slice(0, USER_CONTEXT_MAX))
            }
            company={company}
            onCompanyChange={(v) => setCompany(v.slice(0, TARGET_FIELD_MAX))}
            jobTitle={jobTitle}
            onJobTitleChange={(v) => setJobTitle(v.slice(0, TARGET_FIELD_MAX))}
            onBack={() => {
              setStep("jd");
              setError(null);
            }}
            onSubmit={handleGenerate}
            disabled={!canGenerate}
            submitting={submitting}
            error={error}
          />
        )}
      </main>
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const items: { id: Step; label: string }[] = [
    { id: "jd", label: "Job description" },
    { id: "keywords", label: "Keywords" },
    { id: "editing", label: "Review" },
  ];
  const activeIdx = items.findIndex((i) => i.id === step);
  return (
    <ol className="flex items-center gap-2 text-xs font-medium">
      {items.map((it, i) => (
        <li key={it.id} className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
              i <= activeIdx
                ? "bg-primary text-primary-foreground"
                : "bg-surface text-muted",
            )}
          >
            {i + 1}
          </span>
          <span className={i <= activeIdx ? "text-ink" : "text-muted"}>
            {it.label}
          </span>
          {i < items.length - 1 && (
            <span className="mx-1 h-px w-6 bg-foreground/15" aria-hidden />
          )}
        </li>
      ))}
    </ol>
  );
}

function JDView({
  value,
  onChange,
  onSubmit,
  disabled,
  submitting,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  submitting: boolean;
  error: string | null;
}) {
  return (
    <div className="rounded-2xl border border-foreground/10 bg-white p-7 shadow-sm">
      <div className="mb-1 flex items-center gap-2">
        <Wand2 size={16} className="text-primary" />
        <h2 className="text-base font-semibold">Paste the job description</h2>
      </div>
      <p className="mb-4 text-sm text-muted">
        We&apos;ll extract the keywords from this posting. You&apos;ll pick which
        ones to optimize your resume for in the next step.
      </p>

      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the full job description here…"
        disabled={submitting}
        className={cn(
          "h-64 w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed text-foreground outline-none transition-colors",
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
          {value.length > 0
            ? `${value.length} characters · need at least 50`
            : "Tip: paste the full posting for best results"}
        </div>
        <Button
          onClick={onSubmit}
          disabled={disabled}
          loading={submitting}
          size="sm"
          className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {submitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Extracting…
            </>
          ) : (
            <>
              Extract keywords
              <ArrowRight size={14} />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function KeywordsView({
  keywords,
  selected,
  onToggle,
  userContext,
  onUserContextChange,
  company,
  onCompanyChange,
  jobTitle,
  onJobTitleChange,
  onBack,
  onSubmit,
  disabled,
  submitting,
  error,
}: {
  keywords: string[];
  selected: Set<string>;
  onToggle: (kw: string) => void;
  userContext: string;
  onUserContextChange: (v: string) => void;
  company: string;
  onCompanyChange: (v: string) => void;
  jobTitle: string;
  onJobTitleChange: (v: string) => void;
  onBack: () => void;
  onSubmit: () => void;
  disabled: boolean;
  submitting: boolean;
  error: string | null;
}) {
  const sorted = useMemo(() => keywords.slice(), [keywords]);

  return (
    <div className="rounded-2xl border border-foreground/10 bg-white p-7 shadow-sm">
      <div className="mb-1 flex items-center gap-2">
        <Sparkles size={16} className="text-accent-gold" />
        <h2 className="text-base font-semibold">Pick keywords to optimize for</h2>
      </div>
      <p className="mb-4 text-sm text-muted">
        Selected keywords drive the rewrite — they&apos;ll be woven into bullet
        points and added to your skills section. Pick the ones that matter most.
      </p>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-dashed border-foreground/15 bg-background p-6 text-center text-sm text-muted">
          No keywords were returned for this JD.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {sorted.map((kw) => {
            const isChecked = selected.has(kw);
            return (
              <label
                key={kw}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                  isChecked
                    ? "border-primary bg-primary/5 text-ink"
                    : "border-foreground/10 bg-background text-ink hover:border-primary/40",
                )}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggle(kw)}
                  disabled={submitting}
                  className="h-4 w-4 rounded border-foreground/20 text-primary focus:ring-primary"
                />
                <span className="truncate">{kw}</span>
              </label>
            );
          })}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="target-company"
            className="mb-1.5 block text-xs font-medium text-stone-dark"
          >
            Company <span className="text-muted">(optional)</span>
          </label>
          <input
            id="target-company"
            type="text"
            value={company}
            onChange={(e) => onCompanyChange(e.target.value)}
            maxLength={TARGET_FIELD_MAX}
            disabled={submitting}
            placeholder="e.g. Acme Corp"
            className={cn(
              "w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors",
              "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
            )}
          />
        </div>
        <div>
          <label
            htmlFor="target-job-title"
            className="mb-1.5 block text-xs font-medium text-stone-dark"
          >
            Job title <span className="text-muted">(optional)</span>
          </label>
          <input
            id="target-job-title"
            type="text"
            value={jobTitle}
            onChange={(e) => onJobTitleChange(e.target.value)}
            maxLength={TARGET_FIELD_MAX}
            disabled={submitting}
            placeholder="e.g. Senior Backend Engineer"
            className={cn(
              "w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors",
              "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
            )}
          />
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="user-context"
          className="mb-1.5 block text-xs font-medium text-stone-dark"
        >
          Anything else the AI should know? <span className="text-muted">(optional)</span>
        </label>
        <textarea
          id="user-context"
          value={userContext}
          onChange={(e) => onUserContextChange(e.target.value)}
          maxLength={USER_CONTEXT_MAX}
          disabled={submitting}
          rows={2}
          placeholder="e.g. Lean toward backend bullets; downplay anything frontend. My current role is staff-level."
          className={cn(
            "w-full resize-none rounded-lg border border-foreground/10 bg-background p-3 text-sm leading-relaxed text-foreground outline-none transition-colors",
            "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
          )}
        />
        <div className="mt-1 text-right text-[11px] text-muted">
          {userContext.length}/{USER_CONTEXT_MAX}
        </div>
      </div>

      {error && (
        <p className="mt-3 text-xs font-medium text-accent-red" role="alert">
          {error}
        </p>
      )}

      <div className="mt-5 flex items-center justify-between">
        <Button
          onClick={onBack}
          disabled={submitting}
          size="sm"
          variant="outline"
          className="gap-1.5"
        >
          <ArrowLeft size={14} />
          Back
        </Button>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">
            {selected.size}/{sorted.length} selected
          </span>
          <Button
            onClick={onSubmit}
            disabled={disabled}
            loading={submitting}
            size="sm"
            className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles size={14} />
                Generate rewrite
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
