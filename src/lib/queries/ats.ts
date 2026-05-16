import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { resumeKeys } from "@/lib/queries/keys";
import type { AtsKeywordsResponse, AtsRewriteResponse } from "@/types/ats";

export function useExtractKeywordsMutation() {
  return useMutation({
    mutationFn: async ({ jobDescription }: { jobDescription: string }) => {
      const { data } = await api.post<AtsKeywordsResponse>(
        "/api/resume/ats/keywords",
        { jobDescription },
      );
      return data;
    },
  });
}

export function useGenerateRewriteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      keywords,
      userContext,
      company,
      jobTitle,
    }: {
      keywords: string[];
      userContext?: string;
      company?: string;
      jobTitle?: string;
    }) => {
      const body: {
        keywords: string[];
        userContext?: string;
        company?: string;
        jobTitle?: string;
      } = { keywords };
      if (userContext && userContext.length > 0) body.userContext = userContext;
      if (company && company.length > 0) body.company = company;
      if (jobTitle && jobTitle.length > 0) body.jobTitle = jobTitle;
      const { data } = await api.post<AtsRewriteResponse>(
        "/api/resume/ats/rewrite",
        body,
      );
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}
