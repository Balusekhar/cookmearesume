export type DateValue = string; // e.g. "Aug 2023", "2025-05", etc.

export interface BulletPoint {
  bulletid?: string;             // server-generated; absent on freshly-created bullets
  value: string;
}

export interface ResumeSchema {
  id?: string;
  title?: string;                // resume name in the UI
  name: string;
  email: string;
  phone?: string;
  location?: string;
  summary?: string;

  links: ResumeLinks;

  education: EducationItem[];
  skills: string[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AcheivementItem[];
  languages: string[];
}

export interface ResumeLinks {
  linkedin?: ResumeLink;
  github?: ResumeLink;
  other?: ResumeLink;
}

export interface ResumeLink {
  text: string;                  // link label in UI
  url: string;
}

export interface ResumeSections {
  education?: string;
  skills?: string;
  experience?: string;
  projects?: string;
  certifications?: string;
}

export interface EducationItem {
  schoolName: string;
  startDate?: DateValue;
  endDate?: DateValue;
  gpa?: string;
  degree: string;
  coursework: string[];          // list of course names
}

export interface ExperienceItem {
  id?: string;                   // server-generated
  companyName: string;
  startDate?: DateValue;
  endDate?: DateValue;
  location?: string;
  jobTitle: string;
  jobType?: string;              // e.g. Full time, Contract, Internship
  bulletPoints: BulletPoint[];   // each “• …” line as one entry with id and value
}

export interface ProjectItem {
  id?: string;                   // server-generated
  projectName: string;
  techStack: string[];
  projectUrl?: string;
  startDate?: DateValue;
  endDate?: DateValue;
  bulletPoints: BulletPoint[];
}

export interface CertificationItem {
  certificationName: string;
  credentialUrl?: string;
}

export interface AcheivementItem {
  certificationName: string;
  bulletPoints: BulletPoint[];
}

export type ResumeScore = "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";