export type DateValue = string; // e.g. "Aug 2023", "2025-05", etc.

export interface ResumeSchema {
  id?: string;
  title?: string;                // resume name in the UI
  role?: string;                 // target role / headline

  name: string;
  email: string;
  phone?: string;
  location?: string;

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
  id: string;
  companyName: string;
  startDate?: DateValue;
  endDate?: DateValue;
  location?: string;
  jobTitle: string;
  jobType?: string;              // e.g. Full time, Contract, Internship
  bulletPoints: string[];        // each “• …” line as one entry
}

export interface ProjectItem {
  id: string;
  projectName: string;
  techStack: string[];
  projectUrl?: string;
  startDate?: DateValue;
  endDate?: DateValue;
  bulletPoints: string[];
}

export interface CertificationItem {
  certificationName: string;
  credentialUrl?: string;
  issuer?: string;
  issueDate?: DateValue;
}

export interface AcheivementItem {
  certificationName: string;
  bulletPoints: string[];
}

export type ResumeScore = "EXCELLENT" | "GOOD" | "AVERAGE" | "POOR";