"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UpgradeModal } from "@/components/ui/upgrade-modal";
import { useStatsQuery } from "@/lib/queries/stats";
import { useSubscriptionListQuery } from "@/lib/queries/subscription";
import { cn } from "@/lib/utils";

const PLAN_LABEL: Record<string, string> = {
  starter: "Starter",
  "chefs-special": "Chef's Special",
};

const FREE_PLAN_LIMIT = Math.max(
  1,
  Number(process.env.NEXT_PUBLIC_FREE_PLAN_GENERATION_LIMIT) || 10,
);

export function SidebarPlanFooter() {
  const { data, isPending } = useSubscriptionListQuery();
  const [modalOpen, setModalOpen] = React.useState(false);

  const active = data?.find(
    (s) => s.status === "active" || s.status === "trialing",
  );
  const isFreeUser = !isPending && !active;

  const { data: stats } = useStatsQuery({ enabled: isFreeUser });

  if (isPending) return null;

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

  const total = stats
    ? stats.tailoredResumes + stats.coverLetters + stats.interviews
    : null;
  const percent =
    total === null ? 0 : Math.min(100, (total / FREE_PLAN_LIMIT) * 100);
  const atLimit = total !== null && total >= FREE_PLAN_LIMIT;

  return (
    <>
      <div className="flex flex-col gap-2.5 border-t border-border p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted">Free plan</span>
          <Button size="sm" onClick={() => setModalOpen(true)}>
            Upgrade
          </Button>
        </div>
        {total !== null && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span>AI generations</span>
              <span className="font-medium tabular-nums text-foreground">
                {total} / {FREE_PLAN_LIMIT}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={total}
              aria-valuemin={0}
              aria-valuemax={FREE_PLAN_LIMIT}
              className="h-1.5 w-full overflow-hidden rounded-full bg-background"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-300",
                  atLimit ? "bg-accent-red" : "bg-primary",
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        )}
      </div>
      <UpgradeModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
