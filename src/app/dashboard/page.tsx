"use client";

import { useState } from "react";

import {
  CreateResumeModal,
  type CreateStep,
} from "@/components/dashboard/create-resume-modal";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  ResumesList,
  type Resume,
} from "@/components/dashboard/resumes-list";

const INITIAL_RESUMES: Resume[] = [

];

export default function DashboardPage() {
  const [resumes] = useState<Resume[]>(INITIAL_RESUMES);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<CreateStep>("choose");
  const [jobDescription, setJobDescription] = useState("");
  const [isPrimaryFlow, setIsPrimaryFlow] = useState(false);

  const hasResumes = resumes.length > 0;
  const hasPrimary = resumes.some((r) => r.isPrimary);

  const openModal = (asPrimary = false) => {
    setIsPrimaryFlow(asPrimary);
    setModalStep("choose");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setJobDescription("");
    setModalStep("choose");
    setIsPrimaryFlow(false);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-7xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-12">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            Dashboard
          </h1>
          <p className="mt-2 text-base text-muted">
            Welcome to your dashboard. This is where you can manage your resumes
            and job hunts.
          </p>
        </div>

        {hasResumes ? (
          <ResumesList
            resumes={resumes}
            hasPrimary={hasPrimary}
            onNew={() => openModal(false)}
            onCreatePrimary={() => openModal(true)}
          />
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
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
        />
      )}

      <div className="fixed bottom-6 left-6 flex h-10 w-10 items-center justify-center rounded-full bg-stone-dark text-sm font-medium text-white">
        N
      </div>
    </div>
  );
}
