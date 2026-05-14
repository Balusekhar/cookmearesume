import type { ResumeSchema } from "./resume";

export interface AtsRewrite {
  section: "experience" | "project";
  parentId: string;
  bulletid: string;
  originalPoint: string;
  updatedPoint: string;
}

export interface AtsResumeResponse {
  primary: ResumeSchema;
  keywords: string[];
  rewrites: AtsRewrite[];
}

export interface AtsOverlay {
  keywords: string[];
  originals: Record<string, string>;
}
