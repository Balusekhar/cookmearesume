export type InterviewDifficulty = "easy" | "medium" | "hard";
export type InterviewDuration = 10 | 20 | 30;
export type InterviewStatus = "started" | "incomplete" | "completed";

export type InterviewQuestionRecord = {
  id: string;
  interviewId: string;
  orderIndex: number;
  question: string;
  answer: string | null;
  feedback: string | null;
  score: number | null;
  isCorrect: boolean | null;
  answeredAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InterviewListItem = {
  id: string;
  topic: string | null;
  difficulty: InterviewDifficulty | null;
  durationMinutes: InterviewDuration | null;
  questionCount: number | null;
  status: InterviewStatus | null;
  overallScore: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
};

export type InterviewRecord = InterviewListItem & {
  userId: string;
  overallFeedback: string | null;
  questions: InterviewQuestionRecord[];
};

export type StartInterviewInput = {
  topic: string;
  difficulty: InterviewDifficulty;
  durationMinutes: InterviewDuration;
};

export type StartInterviewResponse = {
  interviewId: string;
  status: InterviewStatus;
  topic: string | null;
  difficulty: InterviewDifficulty | null;
  durationMinutes: InterviewDuration | null;
  questionCount: number | null;
  questions: { id: string; orderIndex: number; question: string }[];
};

export type SubmitAnswerInput = { questionId: string; answer: string };
export type SubmitAnswerResponse = { ok: true; status: InterviewStatus };
