import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { coverLetterKeys } from "@/lib/queries/keys";
import type {
  CoverLetterGenerateInput,
  CoverLetterGenerateResponse,
  CoverLetterRecord,
  CoverLetterSaveBody,
} from "@/types/cover-letter";

export function useGenerateCoverLetterMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CoverLetterGenerateInput) => {
      const { data } = await api.post<CoverLetterGenerateResponse>(
        "/api/cover-letter/generate",
        input,
      );
      return data;
    },
    onSuccess: (data) => {
      const now = new Date().toISOString();
      const optimistic: CoverLetterRecord = {
        id: data.coverLetterId,
        userId: "",
        resumeId: null,
        name: null,
        email: null,
        phone: null,
        location: null,
        todayDate: null,
        title: data.title,
        company: data.company,
        jobTitle: data.jobTitle,
        jobDescription: null,
        userContext: data.userContext,
        content: { paragraphs: data.paragraphs },
        createdAt: now,
        updatedAt: now,
      };
      qc.setQueryData(coverLetterKeys.detail(data.coverLetterId), optimistic);
      qc.invalidateQueries({ queryKey: coverLetterKeys.lists() });
    },
  });
}

export function useCoverLettersQuery() {
  return useQuery({
    queryKey: coverLetterKeys.lists(),
    queryFn: async () => {
      const { data } = await api.get<
        CoverLetterRecord[] | { coverLetters: CoverLetterRecord[] }
      >("/api/cover-letter");
      if (Array.isArray(data)) return data;
      return Array.isArray(data?.coverLetters) ? data.coverLetters : [];
    },
  });
}

export function useCoverLetterQuery(id: string) {
  return useQuery({
    queryKey: coverLetterKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<CoverLetterRecord>(
        `/api/cover-letter/${id}`,
      );
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useDeleteCoverLetterMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<{ id: string }>(
        `/api/cover-letter/${id}`,
      );
      return data;
    },
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: coverLetterKeys.detail(id) });
      qc.invalidateQueries({ queryKey: coverLetterKeys.lists() });
    },
  });
}

export function useSaveCoverLetterMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: CoverLetterSaveBody;
    }) => {
      const { data } = await api.put<CoverLetterRecord>(
        `/api/cover-letter/${id}`,
        body,
      );
      return data;
    },
    onSuccess: (data, { id }) => {
      qc.setQueryData(coverLetterKeys.detail(id), data);
      qc.invalidateQueries({ queryKey: coverLetterKeys.lists() });
    },
  });
}
