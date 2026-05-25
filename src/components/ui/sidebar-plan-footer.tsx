"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UpgradeModal } from "@/components/ui/upgrade-modal";
import { useSubscriptionListQuery } from "@/lib/queries/subscription";

const PLAN_LABEL: Record<string, string> = {
  starter: "Starter",
  "chefs-special": "Chef's Special",
};

export function SidebarPlanFooter() {
  const { data, isPending } = useSubscriptionListQuery();
  const [modalOpen, setModalOpen] = React.useState(false);

  if (isPending) return null;

  const active = data?.find(
    (s) => s.status === "active" || s.status === "trialing",
  );

  if (active) {
    const label = PLAN_LABEL[active.plan] ?? active.plan;
    return (
      <div className="border-t border-border p-3">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          <Sparkles size={12} strokeWidth={2.5} />
          {label} plan
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between border-t border-border p-3">
        <span className="text-xs font-medium text-muted">Free plan</span>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          Upgrade
        </Button>
      </div>
      <UpgradeModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
