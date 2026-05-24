"use client";

import type { ComponentType } from "react";
import {
  FileText,
  LayoutDashboard,
  Mail,
  Mic,
  ScanSearch,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";

import { SectionBadge } from "@/components/ui/section-badge";

type IconProps = { size?: number; className?: string };

type Feature = {
  icon: ComponentType<IconProps>;
  tile: string;
  title: string;
  body: string;
};

const FEATURES: Feature[] = [
  {
    icon: FileText,
    tile: "bg-accent-red",
    title: "Resume Tailor",
    body: "Match your resume to any JD in seconds, keep your voice, beat the ATS.",
  },
  {
    icon: Mail,
    tile: "bg-stone-dark",
    title: "Cover Letter Generator",
    body: "Personalized cover letters that don't sound like a template.",
  },
  {
    icon: Mic,
    tile: "bg-accent-green",
    title: "AI Voice Interview",
    body: "Practice real questions with an AI that's read the job description.",
  },
  {
    icon: ScanSearch,
    tile: "bg-primary",
    title: "ATS Keyword Scanner",
    body: "See exactly which keywords the bots are scoring you on.",
  },
  {
    icon: LayoutDashboard,
    tile: "bg-accent-yellow",
    title: "Application Dashboard",
    body: "Track every role, every draft, every interview in one place.",
  },
  {
    icon: SlidersHorizontal,
    tile: "bg-accent-gold",
    title: "Customizable Templates",
    body: "Change fonts, font sizes, margins, and spacing, make your resume look exactly the way you want.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative bg-background py-20 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionBadge icon={Sparkles}>Features</SectionBadge>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mt-6 max-w-3xl text-balance text-center text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          Everything in one workspace
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-center text-base leading-relaxed text-muted sm:text-lg"
        >
          From the first draft to the final interview — built to land jobs, not
          just file applications.
        </motion.p>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} delay={(i % 3) * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  feature,
  delay,
}: {
  feature: Feature;
  delay: number;
}) {
  const Icon = feature.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      className="group flex flex-col bg-background p-8"
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-md text-white transition-transform duration-300 group-hover:scale-110 ${feature.tile}`}
      >
        <Icon size={20} className="text-white" />
      </div>
      <h3 className="mt-6 text-lg font-semibold text-foreground">
        {feature.title}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-muted">{feature.body}</p>
    </motion.div>
  );
}
