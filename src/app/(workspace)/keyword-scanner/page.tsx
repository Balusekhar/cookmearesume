"use client";

import { isAxiosError } from "axios";
import { Check, Copy, Loader2, ScanSearch, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useExtractKeywordsMutation } from "@/lib/queries/ats";
import { cn } from "@/lib/utils";

export default function KeywordScannerPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const extractMutation = useExtractKeywordsMutation();
  const submitting = extractMutation.isPending;
  const canSubmit = jobDescription.trim().length >= 50;

  const handleGenerate = () => {
    if (!canSubmit || submitting) return;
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
          setCopied(false);
          setJobDescription("");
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
          console.error("[keyword-scanner] extraction failed", err);
          toast.error("Failed to extract keywords");
        },
      },
    );
  };

  const handleCopy = async () => {
    if (keywords.length === 0) return;
    const text = keywords.join(", ");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Keywords copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("[keyword-scanner] copy failed", err);
      toast.error("Couldn't copy keywords");
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-3xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            Keyword scanner
          </h1>
          <p className="mt-2 text-base text-muted">
            Paste a job description and pull out the keywords an ATS will look
            for.
          </p>
        </div>

        {keywords.length > 0 && (
          <div className="mb-6 rounded-2xl border border-foreground/10 bg-white p-6 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-accent-gold" />
                <h2 className="text-base font-semibold">
                  {keywords.length} keyword{keywords.length === 1 ? "" : "s"}
                </h2>
              </div>
              <Button
                onClick={handleCopy}
                size="sm"
                variant="outline"
                className="gap-1.5"
              >
                {copied ? (
                  <>
                    <Check size={14} />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <ul className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <li
                  key={kw}
                  className="rounded-lg border border-foreground/10 bg-background px-3 py-1.5 text-sm text-ink"
                >
                  {kw}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl border border-foreground/10 bg-white p-7 shadow-sm">
          <div className="mb-1 flex items-center gap-2">
            <ScanSearch size={16} className="text-primary" />
            <h2 className="text-base font-semibold">
              Paste the job description
            </h2>
          </div>
          <p className="mb-4 text-sm text-muted">
            We&apos;ll surface the keywords this posting cares about. Nothing is
            saved.
          </p>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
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
              {jobDescription.length > 0
                ? `${jobDescription.length} characters · need at least 50`
                : "Tip: paste the full posting for best results"}
            </div>
            <Button
              onClick={handleGenerate}
              disabled={!canSubmit}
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
                  Generate
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
