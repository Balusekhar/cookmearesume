"use client";

import { ArrowLeft, Download, Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { findBulletById } from "@/lib/ats-overlay";
import type { AtsOverlay } from "@/types/ats";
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
  initialAtsOverlay?: AtsOverlay;
  backHref?: string;
};

export function ResumeEdit({
  initialResume,
  initialAtsOverlay,
  backHref = "/dashboard",
}: Props) {
  const controller = useResume(initialResume);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<AtsOverlay | undefined>(
    initialAtsOverlay,
  );

  const revertBullet = useCallback(
    (bulletid: string) => {
      const original = overlay?.originals[bulletid];
      if (original === undefined) return;

      const loc = findBulletById(controller.resume, bulletid);
      if (loc) {
        const list =
          loc.section === "experience"
            ? controller.resume.experience
            : controller.resume.projects;
        const parent = list[loc.parentIndex];
        const nextBullets = parent.bulletPoints.map((b, i) =>
          i === loc.bulletIndex ? { ...b, value: original } : b,
        );
        if (loc.section === "experience") {
          controller.updateExperience(loc.parentIndex, {
            bulletPoints: nextBullets,
          });
        } else {
          controller.updateProject(loc.parentIndex, {
            bulletPoints: nextBullets,
          });
        }
      }

      setOverlay((o) => {
        if (!o) return o;
        const nextOriginals = { ...o.originals };
        delete nextOriginals[bulletid];
        return { ...o, originals: nextOriginals };
      });
    },
    [overlay, controller],
  );

  const handleSave = async () => {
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
    setSaving(true);
    setSaveError(null);
    try {
      const { id: _id, ...body } = controller.resume;
      const res = await fetch(
        `http://localhost:8787/api/resume/${resumeId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      if (!res.ok) {
        throw new Error(`save request failed: ${res.status}`);
      }
      toast.success("Resume saved");
      router.push("/dashboard");
    } catch (err) {
      console.error("[resume] save failed", err);
      const message = "Couldn't save your resume — please try again.";
      setSaveError(message);
      toast.error(message);
      setSaving(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground print:block print:h-auto">
      <header className="z-20 flex shrink-0 items-center justify-between gap-3 border-b border-foreground/10 bg-white px-6 py-3 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
          <input
            value={controller.resume.title ?? ""}
            onChange={(e) =>
              controller.setField("title", e.target.value || undefined)
            }
            placeholder="Untitled resume"
            spellCheck={false}
            className="w-72 rounded-md border border-transparent bg-transparent px-2 py-1 text-base font-semibold text-ink outline-none transition-colors placeholder:font-normal placeholder:text-muted hover:border-foreground/10 hover:bg-surface focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary/30"
          />
        </div>
        <div className="flex items-center gap-2">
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
          {overlay && (
            <span className="text-xs font-medium text-muted">
              Saving coming soon for tailored resumes
            </span>
          )}
          <Button
            onClick={handleSave}
            size="sm"
            disabled={saving || !!overlay}
            title={
              overlay ? "Saving tailored resumes is coming soon" : undefined
            }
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
          {overlay && (
            <div className="mb-3 rounded-xl border border-accent-yellow/40 bg-accent-yellow/5 p-3">
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-accent-gold">
                Keywords from the job description
              </div>
              {overlay.keywords.length === 0 ? (
                <div className="text-xs text-muted">
                  No keyword-driven suggestions for this JD.
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {overlay.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="inline-flex items-center rounded-full bg-accent-yellow/15 px-2 py-0.5 text-[11px] font-medium text-ink"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          <ResumeEditForm
            {...controller}
            overlay={overlay}
            onRevertBullet={revertBullet}
          />
        </aside>
        <main className="flex flex-1 justify-center overflow-y-auto bg-surface px-8 py-10 print:block print:overflow-visible print:bg-white print:p-0">
          <ResumePreview resume={controller.resume} atsOverlay={overlay} />
        </main>
      </div>
    </div>
  );
}
