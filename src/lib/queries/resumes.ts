import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { resumeKeys } from "@/lib/queries/keys";
import { ingestParsedResume } from "@/lib/resume-ingest";
import type { ResumeSchema } from "@/types/resume";

export type DashboardResume = {
  id: string;
  title: string | null;
  name: string;
  isPrimaryResume: boolean;
  updatedAt: string | Date;
  createdAt: string | Date;
  company?: string | null;
  jobTitle?: string | null;
};

export function useResumesQuery() {
  return useQuery({
    queryKey: resumeKeys.lists(),
    queryFn: async () => {
      const { data } = await api.get<
        DashboardResume[] | { resumes: DashboardResume[] }
      >("/api/resume");
      if (Array.isArray(data)) return data;
      return Array.isArray(data?.resumes) ? data.resumes : [];
    },
  });
}

export function useResumeQuery(id: string) {
  return useQuery({
    queryKey: resumeKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<unknown>(`/api/resume/${id}`);
      return data;
    },
    select: (raw): ResumeSchema => {
      const normalized = ingestParsedResume(raw);
      if (!normalized.id) normalized.id = id;
      return normalized;
    },
    enabled: Boolean(id),
  });
}

export function useSaveResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: Omit<ResumeSchema, "id">;
    }) => api.put(`/api/resume/${id}`, body),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: resumeKeys.lists() });
      qc.invalidateQueries({ queryKey: resumeKeys.detail(id) });
    },
  });
}

type DeleteResumeResponse = {
  id: string;
  newPrimaryId: string | null;
};

export function useDeleteResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<DeleteResumeResponse>(
        `/api/resume/${id}`,
      );
      return data;
    },
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: resumeKeys.detail(id) });
      qc.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}

export function useSetPrimaryResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<unknown>(`/api/resume/${id}/primary`);
      return data;
    },
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: resumeKeys.lists() });
      qc.invalidateQueries({ queryKey: resumeKeys.detail(id) });
    },
  });
}

type ParseResumeResponse = {
  isResume: boolean;
  reason?: string;
  resume: unknown;
};

export function useParseResumeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ text }: { text: string }) => {
      const { data } = await api.post<ParseResumeResponse>(
        "/api/resume/parse",
        { text },
      );
      return data;
    },
    onSuccess: (data) => {
      if (data.isResume && data.resume) {
        qc.invalidateQueries({ queryKey: resumeKeys.lists() });
      }
    },
  });
}
