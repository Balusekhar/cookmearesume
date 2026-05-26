"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { sessionsKeys } from "@/lib/queries/keys";

export type AuthSession = {
  id: string;
  token: string;
  userId: string;
  expiresAt: string | Date;
  createdAt: string | Date;
  updatedAt: string | Date;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export function useSessionsQuery() {
  return useQuery({
    queryKey: sessionsKeys.list(),
    queryFn: async (): Promise<AuthSession[]> => {
      const { data, error } = await authClient.listSessions();
      if (error) throw new Error(error.message ?? "Failed to load sessions");
      return (data ?? []) as AuthSession[];
    },
  });
}

export function useRevokeSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ token }: { token: string }) => {
      const { error } = await authClient.revokeSession({ token });
      if (error) throw new Error(error.message ?? "Failed to revoke session");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: sessionsKeys.list() });
    },
  });
}

export function useRevokeOtherSessionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.revokeOtherSessions();
      if (error)
        throw new Error(error.message ?? "Failed to revoke other sessions");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: sessionsKeys.list() });
    },
  });
}
