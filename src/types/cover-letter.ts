export type CoverLetterGenerateInput = {
  jobDescription: string;
  resumeId: string;
  company?: string;
  jobTitle?: string;
  userContext?: string;
};

export type CoverLetterGenerateResponse = {
  coverLetterId: string;
  title: string;
  company: string | null;
  jobTitle: string | null;
  userContext: string | null;
  paragraphs: string[];
};

export type CoverLetterRecord = {
  id: string;
  userId: string;
  resumeId: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  todayDate: string | null;
  title: string | null;
  company: string | null;
  jobTitle: string | null;
  jobDescription: string | null;
  userContext: string | null;
  content: { paragraphs: string[] } | null;
  createdAt: string;
  updatedAt: string;
};

export type CoverLetterSaveBody = {
  title?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  todayDate?: string | null;
  userContext?: string | null;
  content?: { paragraphs: string[] } | null;
};
