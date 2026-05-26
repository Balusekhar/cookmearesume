"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  CreateResumeModal,
  type CreateStep,
} from "@/components/dashboard/create-resume-modal";
import { EmptyState } from "@/components/dashboard/empty-state";
import { CardMenu } from "@/components/ui/card-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useDeleteResumeMutation,
  useResumesQuery,
  useSetPrimaryResumeMutation,
} from "@/lib/queries/resumes";

export default function DashboardPage() {
  const router = useRouter();
  const { data, isPending } = useResumesQuery();
  const resumes = data ?? [];
  const loading = isPending;

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<CreateStep>("choose");
  const [isPrimaryFlow, setIsPrimaryFlow] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const deleteResume = useDeleteResumeMutation();
  const setPrimary = useSetPrimaryResumeMutation();

  const hasResumes = resumes.length > 0;
  const hasPrimary = resumes.some((r) => r.isPrimaryResume);
  const pendingDelete = resumes.find((r) => r.id === pendingDeleteId) ?? null;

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

  const handleSetPrimary = (id: string, title: string) => {
    setPrimary.mutate(id, {
      onSuccess: () => toast.success(`"${title}" is now your primary resume.`),
      onError: () => toast.error("Couldn't set primary resume."),
    });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const title =
      pendingDelete.title || pendingDelete.name || "Untitled Resume";
    deleteResume.mutate(pendingDelete.id, {
      onSuccess: ({ newPrimaryId }) => {
        setPendingDeleteId(null);
        if (newPrimaryId) {
          const promoted = resumes.find((r) => r.id === newPrimaryId);
          toast.success(
            promoted
              ? `Deleted "${title}". "${promoted.title || promoted.name || "Untitled Resume"}" is now your primary.`
              : `Deleted "${title}". A new primary was assigned.`,
          );
        } else {
          toast.success(`Deleted "${title}".`);
        }
      },
      onError: () => toast.error("Couldn't delete this resume."),
    });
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

            {resumes.map((resume) => {
              const cardTitle =
                resume.title || resume.name || "Untitled Resume";
              const goto = () => router.push(`/resume/${resume.id}/edit`);
              return (
                <div
                  key={resume.id}
                  role="button"
                  tabIndex={0}
                  onClick={goto}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      goto();
                    }
                  }}
                  className="group relative flex aspect-square cursor-pointer flex-col justify-between rounded-xl border border-border bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-primary hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-stone-dark transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                        <FileText size={24} />
                      </div>
                      <div className="flex items-center gap-1">
                        {resume.isPrimaryResume && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                            <Star size={10} fill="currentColor" />
                            Primary
                          </span>
                        )}
                        <CardMenu
                          ariaLabel={`Actions for ${cardTitle}`}
                          items={[
                            ...(!resume.isPrimaryResume
                              ? [
                                  {
                                    label: "Set as primary",
                                    icon: <Star size={14} />,
                                    onSelect: () =>
                                      handleSetPrimary(resume.id, cardTitle),
                                    disabled: setPrimary.isPending,
                                  },
                                ]
                              : []),
                            {
                              label: "Delete",
                              icon: <Trash2 size={14} />,
                              destructive: true,
                              onSelect: () => setPendingDeleteId(resume.id),
                            },
                          ]}
                        />
                      </div>
                    </div>
                    <h3 className="mt-6 text-lg font-semibold leading-tight text-foreground line-clamp-2">
                      {cardTitle}
                    </h3>
                    {!resume.isPrimaryResume && (resume.company || resume.jobTitle) && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted line-clamp-1">
                        <Sparkles size={11} className="shrink-0 text-accent-gold" />
                        <span className="truncate">
                          Tailored for {[resume.company, resume.jobTitle].filter(Boolean).join(" · ")}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-xs font-medium text-muted">
                    Updated {new Date(resume.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })}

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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this resume?"
        description={
          pendingDelete?.isPrimaryResume
            ? `"${pendingDelete.title || pendingDelete.name || "Untitled Resume"}" is your primary resume. Your most recently updated remaining resume will become the new primary.`
            : `"${pendingDelete?.title || pendingDelete?.name || "Untitled Resume"}" will be permanently removed. This can't be undone.`
        }
        confirmLabel="Delete"
        destructive
        loading={deleteResume.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteResume.isPending) setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
