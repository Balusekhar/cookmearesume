import { Mail, Sparkles } from "lucide-react";

export default function CoverLetterPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            Cover letters
          </h1>
          <p className="mt-2 text-base text-muted">
            Draft a cover letter tailored to a specific job description.
          </p>
        </div>

        <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-white p-12 text-center shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-stone-dark">
            <Mail size={32} />
          </div>
          <h2 className="mt-6 text-xl font-semibold">Coming soon</h2>
          <p className="mt-2 max-w-md text-sm text-muted">
            We&apos;re building a cover-letter generator that turns your primary
            resume and a job description into a tailored, ready-to-send letter.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-2 text-xs font-medium text-primary">
            <Sparkles size={14} />
            On the roadmap
          </div>
        </div>
      </main>
    </div>
  );
}
