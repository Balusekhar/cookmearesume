"use client";

import { isAxiosError } from "axios";
import { ArrowLeft, ArrowRight, Loader2, Wand2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useGenerateCoverLetterMutation } from "@/lib/queries/cover-letter";
import { useResumesQuery } from "@/lib/queries/resumes";
import { cn } from "@/lib/utils";

export default function NewCoverLetterPage() {
  const router = useRouter();
  const resumesQuery = useResumesQuery();
  const generateMutation = useGenerateCoverLetterMutation();

  const resumes = useMemo(
    () => resumesQuery.data ?? [],
    [resumesQuery.data],
  );
  const [selectedResumeId, setSelectedResumeId] = useState<string>("");
  const [jobDescription, setJobDescription] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [userContext, setUserContext] = useState("");
  const [error, setError] = useState<string | null>(null);

  const USER_CONTEXT_MAX = 300;
  const userContextLength = userContext.length;
  const userContextOverLimit = userContextLength > USER_CONTEXT_MAX;

  const defaultResumeId = useMemo(() => {
    if (resumes.length === 0) return "";
    const primary = resumes.find((r) => r.isPrimaryResume) ?? resumes[0];
    return primary.id;
  }, [resumes]);

  const resumeId = useMemo(() => {
    if (selectedResumeId && resumes.some((r) => r.id === selectedResumeId)) {
      return selectedResumeId;
    }
    return defaultResumeId;
  }, [selectedResumeId, resumes, defaultResumeId]);

  const submitting = generateMutation.isPending;
  const trimmedJd = jobDescription.trim();
  const canSubmit = useMemo(
    () =>
      trimmedJd.length >= 1 &&
      resumeId.length > 0 &&
      !userContextOverLimit &&
      !submitting,
    [trimmedJd, resumeId, userContextOverLimit, submitting],
  );

  const handleGenerate = () => {
    if (!canSubmit) return;
    setError(null);
    const trimmedCompany = company.trim();
    const trimmedJobTitle = jobTitle.trim();
    const trimmedUserContext = userContext.trim();
    generateMutation.mutate(
      {
        jobDescription: trimmedJd,
        resumeId,
        ...(trimmedCompany.length > 0 ? { company: trimmedCompany } : {}),
        ...(trimmedJobTitle.length > 0 ? { jobTitle: trimmedJobTitle } : {}),
        ...(trimmedUserContext.length > 0
          ? { userContext: trimmedUserContext }
          : {}),
      },
      {
        onSuccess: (data) => {
          router.push(`/cover-letter/${data.coverLetterId}/edit`);
        },
        onError: (err) => {
          if (isAxiosError(err)) {
            const status = err.response?.status;
            const serverMessage =
              typeof err.response?.data === "object" &&
              err.response?.data !== null &&
              "error" in err.response.data
                ? String((err.response.data as { error: unknown }).error)
                : undefined;
            if (status === 401) {
              toast.error("Sign in required");
              return;
            }
            if (status === 404) {
              setError(
                "Selected resume no longer exists. Pick a different one.",
              );
              return;
            }
            if (status === 400) {
              setError("Job description can't be empty.");
              return;
            }
            if (status === 502) {
              setError(
                serverMessage ??
                  "We couldn't generate this cover letter. Try again.",
              );
              return;
            }
            setError(serverMessage ?? "Something went wrong. Try again.");
            return;
          }
          console.error("[cover-letter] generate failed", err);
          setError("Something went wrong. Try again.");
        },
      },
    );
  };

  const noResumes =
    !resumesQuery.isLoading && !resumesQuery.isError && resumes.length === 0;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-foreground/10 bg-white px-6 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/cover-letter"
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
          <span className="text-base font-semibold text-ink">
            New cover letter
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 py-10">
        <div className="rounded-2xl border border-foreground/10 bg-white p-7 shadow-sm">
          <div className="mb-1 flex items-center gap-2">
            <Wand2 size={16} className="text-primary" />
            <h2 className="text-base font-semibold">
              Generate a tailored cover letter
            </h2>
          </div>
          <p className="mb-6 text-sm text-muted">
            Pick the resume to draw experience from, paste the job description,
            and we&apos;ll draft a cover letter you can edit on the next screen.
          </p>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="resume-picker"
                className="text-xs font-medium text-stone-dark"
              >
                Resume
              </label>
              {resumesQuery.isLoading ? (
                <div className="rounded-md border border-foreground/10 bg-surface px-3 py-2 text-sm text-muted">
                  Loading resumes…
                </div>
              ) : noResumes ? (
                <div className="rounded-md border border-foreground/10 bg-surface px-3 py-2 text-sm text-muted">
                  You don&apos;t have any resumes yet.{" "}
                  <Link
                    href="/dashboard"
                    className="font-medium text-primary underline-offset-2 hover:underline"
                  >
                    Create one first
                  </Link>
                  .
                </div>
              ) : (
                <select
                  id="resume-picker"
                  value={resumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  disabled={submitting}
                  className="block w-full appearance-none rounded-md border border-foreground/10 bg-white px-3 py-2 text-sm text-ink outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/30"
                >
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title?.trim() || r.name || "Untitled resume"}
                      {r.isPrimaryResume ? " (primary)" : ""}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="company"
                  className="text-xs font-medium text-stone-dark"
                >
                  Company <span className="text-muted">(optional)</span>
                </label>
                <input
                  id="company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Stripe"
                  disabled={submitting}
                  maxLength={200}
                  className="block w-full rounded-md border border-foreground/10 bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="job-title"
                  className="text-xs font-medium text-stone-dark"
                >
                  Job title <span className="text-muted">(optional)</span>
                </label>
                <input
                  id="job-title"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer"
                  disabled={submitting}
                  maxLength={200}
                  className="block w-full rounded-md border border-foreground/10 bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="job-description"
                className="text-xs font-medium text-stone-dark"
              >
                Job description
              </label>
              <textarea
                id="job-description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here…"
                disabled={submitting}
                className={cn(
                  "h-64 w-full resize-y rounded-xl border border-foreground/10 bg-white p-4 text-sm leading-relaxed text-ink outline-none transition-colors",
                  "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
                  error && "border-accent-red/60",
                )}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="user-context"
                  className="text-xs font-medium text-stone-dark"
                >
                  Extra context{" "}
                  <span className="text-muted">(optional)</span>
                </label>
                <span
                  className={cn(
                    "text-xs",
                    userContextOverLimit ? "text-accent-red" : "text-muted",
                  )}
                >
                  {userContextLength}/{USER_CONTEXT_MAX}
                </span>
              </div>
              <textarea
                id="user-context"
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                placeholder="About the company, vision and mission.."
                disabled={submitting}
                maxLength={USER_CONTEXT_MAX}
                className={cn(
                  "h-24 w-full resize-y rounded-xl border border-foreground/10 bg-white p-4 text-sm leading-relaxed text-ink outline-none transition-colors",
                  "placeholder:text-muted focus:border-primary focus:ring-1 focus:ring-primary/30",
                  userContextOverLimit && "border-accent-red/60",
                )}
              />
            </div>

            {error && (
              <p
                className="text-xs font-medium text-accent-red"
                role="alert"
              >
                {error}
              </p>
            )}

            <div className="flex items-center justify-between">
              <div className="text-xs text-muted">
                {submitting
                  ? "Generation takes 5–20 seconds."
                  : "Paste the full posting for best results."}
              </div>
              <Button
                type="button"
                onClick={handleGenerate}
                disabled={!canSubmit || noResumes}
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
                    Generate
                    <ArrowRight size={14} />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
