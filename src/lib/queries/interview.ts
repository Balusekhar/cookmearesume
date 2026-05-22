import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { interviewKeys } from "@/lib/queries/keys";
import type {
  InterviewListItem,
  InterviewRecord,
  StartInterviewInput,
  StartInterviewResponse,
  SubmitAnswerInput,
  SubmitAnswerResponse,
} from "@/types/interview";

export function useInterviewsQuery() {
  return useQuery({
    queryKey: interviewKeys.lists(),
    queryFn: async () => {
      const { data } = await api.get<
        InterviewListItem[] | { interviews: InterviewListItem[] }
      >("/api/interview");
      if (Array.isArray(data)) return data;
      return Array.isArray(data?.interviews) ? data.interviews : [];
    },
  });
}

export function useInterviewQuery(id: string) {
  return useQuery({
    queryKey: interviewKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<InterviewRecord>(`/api/interview/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useStartInterviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: StartInterviewInput) => {
      const { data } = await api.post<StartInterviewResponse>(
        "/api/interview/start",
        input,
      );
      return data;
    },
    onSuccess: (data) => {
      const now = new Date().toISOString();
      const optimistic: InterviewRecord = {
        id: data.interviewId,
        userId: "",
        topic: data.topic,
        difficulty: data.difficulty,
        durationMinutes: data.durationMinutes,
        questionCount: data.questionCount,
        status: data.status,
        overallScore: null,
        overallFeedback: null,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        questions: data.questions.map((q) => ({
          id: q.id,
          interviewId: data.interviewId,
          orderIndex: q.orderIndex,
          question: q.question,
          answer: null,
          feedback: null,
          score: null,
          isCorrect: null,
          answeredAt: null,
          createdAt: now,
          updatedAt: now,
        })),
      };
      qc.setQueryData(interviewKeys.detail(data.interviewId), optimistic);
      qc.invalidateQueries({ queryKey: interviewKeys.lists() });
    },
  });
}

export function useSubmitAnswerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: SubmitAnswerInput;
    }) => {
      const { data } = await api.post<SubmitAnswerResponse>(
        `/api/interview/${id}/answer`,
        body,
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: interviewKeys.detail(id) });
    },
  });
}

export function useCompleteInterviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<InterviewRecord>(
        `/api/interview/${id}/complete`,
      );
      return data;
    },
    onSuccess: (data) => {
      qc.setQueryData(interviewKeys.detail(data.id), data);
      qc.invalidateQueries({ queryKey: interviewKeys.lists() });
    },
  });
}

export function useDeleteInterviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<{ id: string }>(
        `/api/interview/${id}`,
      );
      return data;
    },
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: interviewKeys.detail(id) });
      qc.invalidateQueries({ queryKey: interviewKeys.lists() });
    },
  });
}
