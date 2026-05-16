"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus, Star } from "lucide-react";

import {
  CreateResumeModal,
  type CreateStep,
} from "@/components/dashboard/create-resume-modal";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Skeleton } from "@/components/ui/skeleton";

type DashboardResume = {
  id: string;
  title: string | null;
  name: string;
  isPrimaryResume: boolean;
  updatedAt: string | Date;
};

export default function DashboardPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<DashboardResume[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8787/api/resume", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setResumes(data);
        } else if (data && Array.isArray(data.resumes)) {
          setResumes(data.resumes);
        }
      })
      .catch((err) => console.error("Failed to fetch resumes:", err))
      .finally(() => setLoading(false));
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<CreateStep>("choose");
  const [isPrimaryFlow, setIsPrimaryFlow] = useState(false);

  const hasResumes = resumes.length > 0;
  const hasPrimary = resumes.some((r) => r.isPrimaryResume);

  const openModal = (asPrimary = false) => {
    setIsPrimaryFlow(asPrimary);
    setModalStep("choose");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalStep("choose");
    setIsPrimaryFlow(false);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
              Dashboard
            </h1>
            <p className="mt-2 text-base text-muted">
              Welcome to your dashboard. This is where you can manage your resumes
              and job hunts.
            </p>
          </div>
          {!loading && hasResumes && (
            <button
              onClick={() => openModal(false)}
              className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              <Plus size={16} />
              New Resume
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex aspect-square flex-col justify-between rounded-xl border border-border bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <Skeleton className="h-12 w-12 rounded-xl" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <div className="mt-6 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-5 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        ) : hasResumes ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {!hasPrimary && (
              <div className="col-span-full mb-2 flex items-center justify-between rounded-xl border border-border border-l-[3px] border-l-primary bg-white px-5 py-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <Star size={16} className="text-primary" />
                  <div>
                    <div className="text-sm font-semibold">No primary resume set</div>
                    <div className="text-xs text-muted">
                      Set a primary resume to auto-generate tailored versions from job descriptions.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openModal(true)}
                  className="rounded-md px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
                >
                  Create primary →
                </button>
              </div>
            )}
            
            {resumes.map((resume) => (
              <button
                key={resume.id}
                onClick={() => router.push(`/resume/${resume.id}/edit`)}
                className="group relative flex aspect-square flex-col justify-between rounded-xl border border-border bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                      <FileText size={24} />
                    </div>
                    {resume.isPrimaryResume && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                        <Star size={10} fill="currentColor" />
                        Primary
                      </span>
                    )}
                  </div>
                  <h3 className="mt-6 text-lg font-semibold leading-tight text-foreground line-clamp-3">
                    {resume.title || resume.name || "Untitled Resume"}
                  </h3>
                </div>
                <div className="text-xs font-medium text-muted">
                  Updated {new Date(resume.updatedAt).toLocaleDateString()}
                </div>
              </button>
            ))}
            
            <button
              onClick={() => openModal(false)}
              className="flex aspect-square flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-border bg-transparent p-6 text-muted transition-all hover:-translate-y-1 hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface">
                <Plus size={24} />
              </div>
              <span className="font-medium">Create New Resume</span>
            </button>
          </div>
        ) : (
          <EmptyState onCreate={() => openModal(true)} />
        )}
      </main>

      {modalOpen && (
        <CreateResumeModal
          step={modalStep}
          setStep={setModalStep}
          onClose={closeModal}
          isPrimary={isPrimaryFlow}
        />
      )}
    </div>
  );
}
