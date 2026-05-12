import type {
  AcheivementItem,
  BulletPoint,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeLink,
  ResumeLinks,
  ResumeSchema,
} from "@/types/resume";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string");
}

function asBulletPointArray(value: unknown): BulletPoint[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => {
    if (typeof v === "string") {
      return { value: v };
    }
    if (v && typeof v === "object") {
      const bp = v as Record<string, unknown>;
      const bulletid = asOptionalString(bp.bulletid);
      const bulletValue = asString(bp.value);
      return bulletid ? { bulletid, value: bulletValue } : { value: bulletValue };
    }
    return { value: "" };
  });
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function stripHostPrefix(url: string, host: string): string {
  // Reduce e.g. "https://www.linkedin.com/in/foo/" to "foo"
  let cleaned = url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  const lower = cleaned.toLowerCase();
  const hostLower = host.toLowerCase();
  if (lower.startsWith(hostLower)) {
    cleaned = cleaned.slice(host.length).replace(/^\//, "");
  }
  // Drop LinkedIn's optional `in/` segment
  cleaned = cleaned.replace(/^in\//i, "");
  return cleaned.replace(/\/$/, "");
}

function ingestLink(value: unknown): ResumeLink | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  const text = asString(v.text);
  const url = asString(v.url);
  if (!text && !url) return undefined;
  return { text, url };
}

function ingestLinks(value: unknown): ResumeLinks {
  if (!value || typeof value !== "object") return {};
  const v = value as Record<string, unknown>;
  const out: ResumeLinks = {};
  const linkedin = ingestLink(v.linkedin);
  const github = ingestLink(v.github);
  const other = ingestLink(v.other);
  if (linkedin) {
    out.linkedin = {
      text: linkedin.text || "LinkedIn",
      url: stripHostPrefix(linkedin.url, "linkedin.com"),
    };
  }
  if (github) {
    out.github = {
      text: github.text || "GitHub",
      url: stripHostPrefix(github.url, "github.com"),
    };
  }
  if (other) out.other = other;
  return out;
}

function ingestEducation(value: unknown): EducationItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const v = (raw ?? {}) as Record<string, unknown>;
    return {
      schoolName: asString(v.schoolName),
      degree: asString(v.degree),
      startDate: asOptionalString(v.startDate),
      endDate: asOptionalString(v.endDate),
      gpa: asOptionalString(v.gpa),
      coursework: asStringArray(v.coursework),
    };
  });
}

function ingestExperience(value: unknown): ExperienceItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const v = (raw ?? {}) as Record<string, unknown>;
    return {
      id: asOptionalString(v.id),
      companyName: asString(v.companyName),
      jobTitle: asString(v.jobTitle),
      jobType: asOptionalString(v.jobType),
      startDate: asOptionalString(v.startDate),
      endDate: asOptionalString(v.endDate),
      location: asOptionalString(v.location),
      bulletPoints: asBulletPointArray(v.bulletPoints),
    };
  });
}

function ingestProjects(value: unknown): ProjectItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const v = (raw ?? {}) as Record<string, unknown>;
    return {
      id: asOptionalString(v.id),
      projectName: asString(v.projectName),
      techStack: asStringArray(v.techStack),
      projectUrl: asOptionalString(v.projectUrl),
      startDate: asOptionalString(v.startDate),
      endDate: asOptionalString(v.endDate),
      bulletPoints: asBulletPointArray(v.bulletPoints),
    };
  });
}

function ingestCertifications(value: unknown): CertificationItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const v = (raw ?? {}) as Record<string, unknown>;
    return {
      certificationName: asString(v.certificationName),
      credentialUrl: asOptionalString(v.credentialUrl),
    };
  });
}

function ingestAchievements(value: unknown): AcheivementItem[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const v = (raw ?? {}) as Record<string, unknown>;
    return {
      certificationName: asString(v.certificationName),
      bulletPoints: asBulletPointArray(v.bulletPoints),
    };
  });
}

export function ingestParsedResume(input: unknown): ResumeSchema {
  const v = (input ?? {}) as Record<string, unknown>;
  return {
    name: asString(v.name),
    email: asString(v.email),
    phone: asOptionalString(v.phone),
    location: asOptionalString(v.location),
    title: asOptionalString(v.title),
    links: ingestLinks(v.links),
    education: ingestEducation(v.education),
    skills: asStringArray(v.skills),
    experience: ingestExperience(v.experience),
    projects: ingestProjects(v.projects),
    certifications: ingestCertifications(v.certifications),
    achievements: ingestAchievements(v.achievements),
    languages: asStringArray(v.languages),
  };
}

export function emptyResume(): ResumeSchema {
  return {
    name: "",
    email: "",
    links: {},
    education: [],
    skills: [],
    experience: [],
    projects: [],
    certifications: [],
    achievements: [],
    languages: [],
  };
}

export function isResumeSchemaShape(value: unknown): value is ResumeSchema {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.name === "string" &&
    typeof v.email === "string" &&
    Array.isArray(v.education) &&
    Array.isArray(v.experience) &&
    Array.isArray(v.projects) &&
    Array.isArray(v.skills)
  );
}
