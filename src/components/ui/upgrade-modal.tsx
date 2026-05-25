"use client";

import { useEffect } from "react";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

import {
  useUpgradeSubscriptionMutation,
  type SubscriptionPlan,
} from "@/lib/queries/subscription";
import { cn } from "@/lib/utils";

type Tier = {
  plan: SubscriptionPlan;
  name: string;
  tagline: string;
  price: string;
  priceSuffix: string;
  priceNote?: string;
  features: string[];
  highlighted?: boolean;
};

const TIERS: Tier[] = [
  {
    plan: "starter",
    name: "Starter",
    tagline: "Active job hunt.",
    price: "$19",
    priceSuffix: "/ month",
    features: [
      "Unlimited resume versions",
      "Unlimited tailored applications",
      "Cover letter generator",
      "AI voice interview practice",
      "ATS keyword scanner",
    ],
  },
  {
    plan: "chefs-special",
    name: "Chef's Special",
    tagline: "Best value.",
    price: "$49",
    priceSuffix: "total",
    priceNote: "$16/mo · Save 16%",
    features: [
      "Everything in Starter",
      "Priority AI processing",
      "Resume template library",
      "Application analytics",
      "Priority support",
    ],
    highlighted: true,
  },
];

type UpgradeModalProps = {
  open: boolean;
  onClose: () => void;
};

export function UpgradeModal({ open, onClose }: UpgradeModalProps) {
  const upgrade = useUpgradeSubscriptionMutation();
  const pendingPlan =
    upgrade.isPending && upgrade.variables ? upgrade.variables.plan : null;

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !upgrade.isPending) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, upgrade.isPending, onClose]);

  if (!open) return null;

  const handleSelect = (plan: SubscriptionPlan) => {
    upgrade.mutate(
      { plan },
      {
        onError: () =>
          toast.error("Couldn't start checkout. Please try again."),
      },
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        if (!upgrade.isPending) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-6 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl animate-in zoom-in-95 fade-in duration-200"
      >
        <header className="flex items-start justify-between border-b border-border px-7 py-5">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Choose your plan
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Unlock unlimited tailored applications, cover letters, and
              interview practice.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={upgrade.isPending}
            className="rounded p-1.5 text-muted transition-colors hover:bg-surface disabled:opacity-50"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </header>

        <div className="grid grid-cols-1 gap-4 p-7 sm:grid-cols-2">
          {TIERS.map((tier) => (
            <TierCard
              key={tier.plan}
              tier={tier}
              loading={pendingPlan === tier.plan}
              disabled={upgrade.isPending}
              onSelect={() => handleSelect(tier.plan)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

type TierCardProps = {
  tier: Tier;
  loading: boolean;
  disabled: boolean;
  onSelect: () => void;
};

function TierCard({ tier, loading, disabled, onSelect }: TierCardProps) {
  const dark = !!tier.highlighted;
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        "group relative flex flex-col rounded-xl border p-6 text-left transition-all",
        "hover:-translate-y-px hover:shadow-md",
        "disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-none",
        dark
          ? "border-stone-dark bg-primary text-white shadow-xl shadow-stone-dark/15"
          : "border-border bg-white text-foreground shadow-sm",
      )}
    >
      {dark && (
        <div className="absolute -top-2.5 right-5 rounded-full bg-accent-yellow px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-dark">
          Best value
        </div>
      )}

      <h4 className="text-lg font-semibold">{tier.name}</h4>
      <p className={cn("mt-0.5 text-xs", dark ? "text-white/70" : "text-muted")}>
        {tier.tagline}
      </p>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tracking-tight">
          {tier.price}
        </span>
        <span className={cn("text-xs", dark ? "text-white/70" : "text-muted")}>
          {tier.priceSuffix}
        </span>
      </div>
      {tier.priceNote && (
        <p
          className={cn(
            "mt-0.5 text-[11px]",
            dark ? "text-white/60" : "text-muted",
          )}
        >
          {tier.priceNote}
        </p>
      )}

      <ul className="mt-5 flex flex-1 flex-col gap-2">
        {tier.features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check
              size={14}
              strokeWidth={2.5}
              className={cn(
                "mt-0.5 shrink-0",
                dark ? "text-accent-yellow" : "text-accent-green",
              )}
            />
            <span
              className={cn(
                "text-xs leading-relaxed",
                dark ? "text-white/90" : "text-foreground",
              )}
            >
              {f}
            </span>
          </li>
        ))}
      </ul>

      <div
        className={cn(
          "mt-6 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          dark
            ? "bg-white text-primary group-hover:bg-white/90"
            : "bg-primary text-primary-foreground group-hover:bg-primary-hover",
        )}
      >
        {loading && <Loader2 size={14} className="animate-spin" />}
        {loading ? "Redirecting…" : "Choose this plan"}
      </div>
    </button>
  );
}
