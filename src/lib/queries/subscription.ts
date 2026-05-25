"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { subscriptionKeys } from "@/lib/queries/keys";

export type SubscriptionPlan = "starter" | "chefs-special";

export type Subscription = {
  id: string;
  plan: string;
  status:
    | "active"
    | "canceled"
    | "incomplete"
    | "incomplete_expired"
    | "past_due"
    | "paused"
    | "trialing"
    | "unpaid";
  stripeSubscriptionId?: string;
  periodStart?: string | Date;
  periodEnd?: string | Date;
  cancelAtPeriodEnd?: boolean;
  cancelAt?: string | Date;
  canceledAt?: string | Date;
};

export function useSubscriptionListQuery() {
  return useQuery({
    queryKey: subscriptionKeys.list(),
    queryFn: async (): Promise<Subscription[]> => {
      const { data, error } = await authClient.subscription.list();
      if (error) throw new Error(error.message ?? "Failed to load subscriptions");
      return (data ?? []) as Subscription[];
    },
  });
}

export function useActiveSubscription() {
  const query = useSubscriptionListQuery();
  const active =
    query.data?.find(
      (s) => s.status === "active" || s.status === "trialing",
    ) ?? null;
  return { ...query, active };
}

export function useUpgradeSubscriptionMutation() {
  return useMutation({
    mutationFn: async ({ plan }: { plan: SubscriptionPlan }) => {
      const returnUrl = `${window.location.origin}/dashboard`;
      const { error } = await authClient.subscription.upgrade({
        plan,
        successUrl: returnUrl,
        cancelUrl: returnUrl,
      });
      if (error) throw new Error(error.message ?? "Failed to start checkout");
    },
  });
}

export function useBillingPortalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ returnUrl }: { returnUrl: string }) => {
      const { error } = await authClient.subscription.billingPortal({
        returnUrl,
      });
      if (error) throw new Error(error.message ?? "Failed to open billing portal");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: subscriptionKeys.list() });
    },
  });
}
