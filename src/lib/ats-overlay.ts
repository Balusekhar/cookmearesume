import type { ResumeSchema } from "@/types/resume";
import type { AtsRewrite } from "@/types/ats";

export function applyAtsRewrites(
  resume: ResumeSchema,
  rewrites: AtsRewrite[],
): { resume: ResumeSchema; rewrittenBulletIds: string[] } {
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
  const rewrittenBulletIds: string[] = [];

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
    parent.bulletPoints[idx] = {
      ...parent.bulletPoints[idx],
      value: r.updatedPoint,
    };
    rewrittenBulletIds.push(r.bulletid);
  }
  return { resume: next, rewrittenBulletIds };
}

export function mergeSkills(
  existing: string[],
  incoming: string[],
): { skills: string[]; addedLower: string[] } {
  const existingLower = new Set(existing.map((s) => s.trim().toLowerCase()));
  const skills = existing.slice();
  const addedLower: string[] = [];
  for (const raw of incoming) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (existingLower.has(lower)) continue;
    existingLower.add(lower);
    skills.push(trimmed);
    addedLower.push(lower);
  }
  return { skills, addedLower };
}
