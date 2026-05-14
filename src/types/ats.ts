import type { ResumeSchema } from "./resume";

export interface AtsRewrite {
  section: "experience" | "project";
  parentId: string;
  bulletid: string;
  originalPoint: string;
  updatedPoint: string;
}

export interface AtsKeywordsResponse {
  keywords: string[];
}

export interface AtsRewriteResponse {
  newResumeId: string;
  primary: ResumeSchema;
  summary: string;
  rewrites: AtsRewrite[];
}

export interface AtsHighlights {
  rewrittenBulletIds: string[];
  summaryChanged: boolean;
  addedSkills: string[];
}
