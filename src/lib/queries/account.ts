"use client";

import { useMutation } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";

export function useDeleteAccountMutation() {
  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.deleteUser();
      if (error) throw new Error(error.message ?? "Failed to delete account");
    },
  });
}
