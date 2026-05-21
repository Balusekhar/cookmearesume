"use client";

import { ArrowLeft, Download, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useSaveResumeMutation } from "@/lib/queries/resumes";
import type { AtsHighlights } from "@/types/ats";
import type {
  AcheivementItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeLink,
  ResumeSchema,
} from "@/types/resume";

import { ResumeEditForm } from "./resume-edit-form";
import { ResumePreview } from "./resume-preview";

type LinkKey = "linkedin" | "github" | "other";

export function useResume(initial: ResumeSchema) {
  const [resume, setResume] = useState<ResumeSchema>(initial);

  const setField = useCallback(
    <K extends keyof ResumeSchema>(key: K, value: ResumeSchema[K]) => {
      setResume((p) => ({ ...p, [key]: value }));
    },
    [],
  );

  const setLink = useCallback((key: LinkKey, value: ResumeLink | undefined) => {
    setResume((p) => {
      const next = { ...p.links };
      if (value && (value.text || value.url)) next[key] = value;
      else delete next[key];
      return { ...p, links: next };
    });
  }, []);

  const addEducation = useCallback(
    () =>
      setResume((p) => ({
        ...p,
        education: [...p.education, { schoolName: "", degree: "", coursework: [] }],
      })),
    [],
  );
  const updateEducation = useCallback(
    (i: number, patch: Partial<EducationItem>) =>
      setResume((p) => ({
        ...p,
        education: p.education.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
      })),
    [],
  );
  const removeEducation = useCallback(
    (i: number) =>
      setResume((p) => ({
        ...p,
        education: p.education.filter((_, idx) => idx !== i),
      })),
    [],
  );

  const addExperience = useCallback(
    () =>
      setResume((p) => ({
        ...p,
        experience: [
          ...p.experience,
          {
            companyName: "",
            jobTitle: "",
            bulletPoints: [],
          },
        ],
      })),
    [],
  );
  const updateExperience = useCallback(
    (i: number, patch: Partial<ExperienceItem>) =>
      setResume((p) => ({
        ...p,
        experience: p.experience.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
      })),
    [],
  );
  const removeExperience = useCallback(
    (i: number) =>
      setResume((p) => ({
        ...p,
        experience: p.experience.filter((_, idx) => idx !== i),
      })),
    [],
  );

  const addProject = useCallback(
    () =>
      setResume((p) => ({
        ...p,
        projects: [
          ...p.projects,
          {
            projectName: "",
            techStack: [],
            bulletPoints: [],
          },
        ],
      })),
    [],
  );
  const updateProject = useCallback(
    (i: number, patch: Partial<ProjectItem>) =>
      setResume((p) => ({
        ...p,
        projects: p.projects.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
      })),
    [],
  );
  const removeProject = useCallback(
    (i: number) =>
      setResume((p) => ({
        ...p,
        projects: p.projects.filter((_, idx) => idx !== i),
      })),
    [],
  );

  const addCertification = useCallback(
    () =>
      setResume((p) => ({
        ...p,
        certifications: [...p.certifications, { certificationName: "" }],
      })),
    [],
  );
  const updateCertification = useCallback(
    (i: number, patch: Partial<CertificationItem>) =>
      setResume((p) => ({
        ...p,
        certifications: p.certifications.map((c, idx) =>
          idx === i ? { ...c, ...patch } : c,
        ),
      })),
    [],
  );
  const removeCertification = useCallback(
    (i: number) =>
      setResume((p) => ({
        ...p,
        certifications: p.certifications.filter((_, idx) => idx !== i),
      })),
    [],
  );

  const addAchievement = useCallback(
    () =>
      setResume((p) => ({
        ...p,
        achievements: [
          ...p.achievements,
          {
            certificationName: "",
            bulletPoints: [],
          },
        ],
      })),
    [],
  );
  const updateAchievement = useCallback(
    (i: number, patch: Partial<AcheivementItem>) =>
      setResume((p) => ({
        ...p,
        achievements: p.achievements.map((a, idx) =>
          idx === i ? { ...a, ...patch } : a,
        ),
      })),
    [],
  );
  const removeAchievement = useCallback(
    (i: number) =>
      setResume((p) => ({
        ...p,
        achievements: p.achievements.filter((_, idx) => idx !== i),
      })),
    [],
  );

  return {
    resume,
    setField,
    setLink,
    addEducation,
    updateEducation,
    removeEducation,
    addExperience,
    updateExperience,
    removeExperience,
    addProject,
    updateProject,
    removeProject,
    addCertification,
    updateCertification,
    removeCertification,
    addAchievement,
    updateAchievement,
    removeAchievement,
  };
}

export type ResumeStateController = ReturnType<typeof useResume>;

type Props = {
  initialResume: ResumeSchema;
  highlights?: AtsHighlights;
  backHref?: string;
};

export function ResumeEdit({
  initialResume,
  highlights,
  backHref = "/dashboard",
}: Props) {
  const controller = useResume(initialResume);
  const router = useRouter();
  const saveMutation = useSaveResumeMutation();
  const saving = saveMutation.isPending;
  const [saveError, setSaveError] = useState<string | null>(null);

  const saveAndNavigate = (targetHref: string) => {
    if (saving) return;
    if (!controller.resume.title?.trim()) {
      const message = "Add a name to your resume";
      setSaveError(message);
      toast.error(message);
      return;
    }
    const resumeId = controller.resume.id;
    if (!resumeId) {
      const message = "Missing resume id — can't save.";
      setSaveError(message);
      toast.error(message);
      return;
    }
    setSaveError(null);
    const { id: _id, ...body } = controller.resume;
    void _id;
    saveMutation.mutate(
      { id: resumeId, body },
      {
        onSuccess: () => {
          toast.success("Resume saved");
          router.push(targetHref);
        },
        onError: (err) => {
          console.error("[resume] save failed", err);
          const message = "Couldn't save your resume — please try again.";
          setSaveError(message);
          toast.error(message);
        },
      },
    );
  };

  const handleSave = () => {
    saveAndNavigate("/dashboard");
  };

  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (saving) return;
    saveAndNavigate(backHref);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground print:block print:h-auto">
      <header className="z-20 flex shrink-0 items-center gap-3 border-b border-foreground/10 bg-white px-6 py-3 print:hidden">
        <div className="flex flex-1 items-center gap-3">
          <Link
            href={backHref}
            onClick={handleBackClick}
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink ${
              saving ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <ArrowLeft size={14} />
            Back
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <input
            value={controller.resume.title ?? ""}
            onChange={(e) =>
              controller.setField("title", e.target.value || undefined)
            }
            placeholder="Untitled resume"
            spellCheck={false}
            className="w-72 rounded-md border border-transparent bg-transparent px-2 py-1 text-center text-base font-semibold text-ink outline-none transition-colors placeholder:font-normal placeholder:text-muted hover:border-foreground/10 hover:bg-surface focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary/30"
          />
        </div>
        <div className="flex flex-1 items-center justify-end gap-2">
          {saveError && (
            <span
              role="alert"
              className="text-xs font-medium text-accent-red"
            >
              {saveError}
            </span>
          )}
          <Button
            onClick={() => window.print()}
            size="sm"
            variant="outline"
            className="gap-1.5"
            disabled={saving}
          >
            <Download size={14} />
            Download
          </Button>
          <Button
            onClick={handleSave}
            size="sm"
            disabled={saving}
            className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary-hover"
          >
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 print:block">
        <aside className="w-[480px] shrink-0 overflow-y-auto border-r border-foreground/10 bg-white p-4 print:hidden">
          <ResumeEditForm {...controller} highlights={highlights} />
        </aside>
        <main className="flex flex-1 justify-center overflow-y-auto bg-surface px-8 py-10 print:block print:overflow-visible print:bg-white print:p-0">
          <ResumePreview resume={controller.resume} highlights={highlights} />
        </main>
      </div>
    </div>
  );
}
