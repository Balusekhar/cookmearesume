import Link from "next/link";
import { ArrowRight, FileText, Mail } from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            Welcome back
          </h1>
          <p className="mt-2 text-base text-muted">
            Pick up where you left off — manage resumes or draft a new cover letter.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Link
            href="/dashboard"
            className="group flex flex-col justify-between rounded-xl border border-border bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                <FileText size={24} />
              </div>
              <h2 className="mt-6 text-lg font-semibold leading-tight">
                Resumes
              </h2>
              <p className="mt-1 text-sm text-muted">
                Edit, tailor, and manage every version of your resume.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Open dashboard
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>

          <Link
            href="/cover-letter"
            className="group flex flex-col justify-between rounded-xl border border-border bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                <Mail size={24} />
              </div>
              <h2 className="mt-6 text-lg font-semibold leading-tight">
                Cover letters
              </h2>
              <p className="mt-1 text-sm text-muted">
                Generate cover letters tailored to each job description.
              </p>
            </div>
            <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Open cover letters
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
