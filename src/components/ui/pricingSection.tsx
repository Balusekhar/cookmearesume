"use client";

import { Check, CreditCard } from "lucide-react";
import { motion } from "framer-motion";

import { SectionBadge } from "@/components/ui/section-badge";
import { GetStartedButton } from "@/components/getStartedButton";
import { cn } from "@/lib/utils";

type Tier = {
  name: string;
  tagline: string;
  price: string;
  priceSuffix: string;
  priceNote?: string;
  features: string[];
  cta: { label: string; href?: string; getStarted?: boolean };
  highlighted?: boolean;
};

const TIERS: Tier[] = [
  {
    name: "Free",
    tagline: "Kick the tires.",
    price: "$0",
    priceSuffix: "forever",
    features: [
      "1 resume version",
      "3 tailored applications / month",
      "Basic ATS keyword scan",
      "Community support",
    ],
    cta: { label: "Get started free", getStarted: true },
  },
  {
    name: "1 Month",
    tagline: "Active job hunt.",
    price: "$19",
    priceSuffix: "/ month",
    features: [
      "Unlimited resume versions",
      "Unlimited tailored applications",
      "Cover letter generator",
      "AI voice interview practice",
      "ATS keyword scanner",
      "Email support",
    ],
    cta: { label: "Start 1-month plan", href: "#" },
  },
  {
    name: "3 Months",
    tagline: "Best value.",
    price: "$49",
    priceSuffix: "total",
    priceNote: "$16/mo · Save 16%",
    features: [
      "Everything in 1 Month",
      "Priority AI processing",
      "Resume template library",
      "Application analytics",
      "Priority support",
    ],
    cta: { label: "Start 3-month plan", href: "#" },
    highlighted: true,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="relative bg-background py-20 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionBadge icon={CreditCard}>Pricing</SectionBadge>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mt-6 max-w-3xl text-balance text-center text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          Simple pricing. Land a job, recoup it in a week.
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-center text-base leading-relaxed text-muted sm:text-lg"
        >
          Start free. Upgrade only when you need more applications than your
          hand can type.
        </motion.p>

        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {TIERS.map((tier, i) => (
            <TierCard key={tier.name} tier={tier} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TierCard({ tier, delay }: { tier: Tier; delay: number }) {
  const dark = !!tier.highlighted;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      className={cn(
        "relative flex flex-col rounded-xl border p-8",
        dark
          ? "border-stone-dark bg-primary text-white shadow-xl shadow-stone-dark/15"
          : "border-border bg-background text-foreground",
      )}
    >
      {dark && (
        <div className="absolute -top-3 right-6 rounded-full bg-accent-yellow px-3 py-1 text-xs font-semibold uppercase tracking-wide text-stone-dark">
          Best value
        </div>
      )}

      <h3 className="text-xl font-semibold">{tier.name}</h3>
      <p
        className={cn(
          "mt-1 text-sm",
          dark ? "text-white/70" : "text-muted",
        )}
      >
        {tier.tagline}
      </p>

      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-5xl font-semibold tracking-tight">
          {tier.price}
        </span>
        <span
          className={cn(
            "text-sm",
            dark ? "text-white/70" : "text-muted",
          )}
        >
          {tier.priceSuffix}
        </span>
      </div>
      {tier.priceNote && (
        <p
          className={cn(
            "mt-1 text-xs",
            dark ? "text-white/60" : "text-muted",
          )}
        >
          {tier.priceNote}
        </p>
      )}

      <ul className="mt-8 flex flex-1 flex-col gap-3">
        {tier.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check
              size={16}
              strokeWidth={2.5}
              className="mt-0.5 shrink-0 text-accent-green"
            />
            <span
              className={cn(
                "text-sm leading-relaxed",
                dark ? "text-white/90" : "text-foreground",
              )}
            >
              {f}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {tier.cta.getStarted ? (
          <GetStartedButton className="w-full">
            {tier.cta.label}
          </GetStartedButton>
        ) : (
          <a
            href={tier.cta.href}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center rounded-md text-sm font-medium transition-all duration-200 active:scale-[0.98]",
              dark
                ? "bg-white text-stone-dark hover:bg-surface"
                : "border border-border bg-primary text-white hover:bg-surface",
            )}
          >
            {tier.cta.label}
          </a>
        )}
      </div>
    </motion.div>
  );
}
