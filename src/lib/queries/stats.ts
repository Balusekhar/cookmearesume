import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api-client";
import { statsKeys } from "@/lib/queries/keys";

export type UsageStats = {
  resumes: number;
  coverLetters: number;
  interviews: number;
};

export function useStatsQuery(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: statsKeys.all,
    queryFn: async () => {
      const { data } = await api.get<UsageStats>("/api/stats");
      return data;
    },
    enabled: options.enabled ?? true,
  });
}
