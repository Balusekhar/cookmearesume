export const resumeKeys = {
  all: ["resumes"] as const,
  lists: () => [...resumeKeys.all, "list"] as const,
  detail: (id: string) => [...resumeKeys.all, "detail", id] as const,
};

export const coverLetterKeys = {
  all: ["cover-letter"] as const,
  lists: () => [...coverLetterKeys.all, "list"] as const,
  detail: (id: string) => [...coverLetterKeys.all, "detail", id] as const,
};

export const interviewKeys = {
  all: ["interview"] as const,
  lists: () => [...interviewKeys.all, "list"] as const,
  detail: (id: string) => [...interviewKeys.all, "detail", id] as const,
};

export const subscriptionKeys = {
  all: ["subscription"] as const,
  list: () => [...subscriptionKeys.all, "list"] as const,
};

export const statsKeys = {
  all: ["stats"] as const,
};

export const sessionsKeys = {
  all: ["sessions"] as const,
  list: () => [...sessionsKeys.all, "list"] as const,
};
