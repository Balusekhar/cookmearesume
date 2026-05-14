import type { ResumeSchema } from "@/types/resume";
import type { AtsOverlay, AtsRewrite } from "@/types/ats";

export const ATS_OVERLAY_KEY = "cookmearesume:ats-overlay";

export function applyAtsRewrites(
  resume: ResumeSchema,
  rewrites: AtsRewrite[],
): { resume: ResumeSchema; originals: Record<string, string> } {
  const next: ResumeSchema = {
    ...resume,
    experience: resume.experience.map((e) => ({
      ...e,
      bulletPoints: e.bulletPoints.slice(),
    })),
    projects: resume.projects.map((p) => ({
      ...p,
      bulletPoints: p.bulletPoints.slice(),
    })),
  };
  const originals: Record<string, string> = {};

  for (const r of rewrites) {
    const list = r.section === "experience" ? next.experience : next.projects;
    const parent = list.find((x) => x.id === r.parentId);
    if (!parent) {
      console.warn("[ats] parent not found", r);
      continue;
    }
    const idx = parent.bulletPoints.findIndex((b) => b.bulletid === r.bulletid);
    if (idx === -1) {
      console.warn("[ats] bullet not found", r);
      continue;
    }
    originals[r.bulletid] = parent.bulletPoints[idx].value;
    parent.bulletPoints[idx] = {
      ...parent.bulletPoints[idx],
      value: r.updatedPoint,
    };
  }
  return { resume: next, originals };
}

export function isAtsOverlayShape(v: unknown): v is AtsOverlay {
  if (!v || typeof v !== "object") return false;
  const o = v as Record<string, unknown>;
  return (
    Array.isArray(o.keywords) &&
    o.originals !== null &&
    typeof o.originals === "object"
  );
}

export function findBulletById(
  resume: ResumeSchema,
  bulletid: string,
):
  | { section: "experience" | "project"; parentIndex: number; bulletIndex: number }
  | null {
  for (let i = 0; i < resume.experience.length; i++) {
    const idx = resume.experience[i].bulletPoints.findIndex(
      (b) => b.bulletid === bulletid,
    );
    if (idx !== -1) {
      return { section: "experience", parentIndex: i, bulletIndex: idx };
    }
  }
  for (let i = 0; i < resume.projects.length; i++) {
    const idx = resume.projects[i].bulletPoints.findIndex(
      (b) => b.bulletid === bulletid,
    );
    if (idx !== -1) {
      return { section: "project", parentIndex: i, bulletIndex: idx };
    }
  }
  return null;
}
