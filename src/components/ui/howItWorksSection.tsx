"use client";

import { Workflow } from "lucide-react";
import { motion } from "framer-motion";

import { SectionBadge } from "@/components/ui/section-badge";

type Step = {
  number: string;
  title: string;
  body: string;
  illustration: React.ReactNode;
};

const STEPS: Step[] = [
  {
    number: "01",
    title: "Paste the job description",
    body: "Drop in the URL or paste the full text. We handle the rest.",
    illustration: <PasteJDIllustration />,
  },
  {
    number: "02",
    title: "AI extracts the keywords that matter",
    body: "A keyword-extractor agent reads the JD and pulls the skills, tools, and signals recruiters score on.",
    illustration: <ExtractKeywordsIllustration />,
  },
  {
    number: "03",
    title: "You pick what to include",
    body: "Skim the extracted keywords, keep what's true to your experience, drop the rest.",
    illustration: <PickKeywordsIllustration />,
  },
  {
    number: "04",
    title: "We generate an ATS-ready resume",
    body: "Flagship LLMs draft a resume tuned to the JD, formatted to pass parsers and impress humans.",
    illustration: <GenerateResumeIllustration />,
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative bg-background py-20 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionBadge icon={Workflow}>How it works</SectionBadge>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mt-6 max-w-3xl text-balance text-center text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          From job posting to interview-ready in minutes
        </motion.h2>

        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((s, i) => (
            <StepCard key={s.number} step={s} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}

function StepCard({ step, delay }: { step: Step; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      className="group relative flex flex-col"
    >
      <div className="flex h-32 items-center justify-center text-muted/40 transition-colors duration-300 group-hover:text-primary">
        {step.illustration}
      </div>
      <div className="mt-4 text-4xl font-light tracking-tight text-muted/40">
        {step.number}
      </div>
      <h3 className="mt-2 text-lg font-semibold text-foreground">
        {step.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
    </motion.div>
  );
}

function PasteJDIllustration() {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <rect x="30" y="14" width="100" height="92" rx="4" strokeWidth="1.5" fill="var(--color-background)" />
      <line x1="42" y1="32" x2="100" y2="32" strokeWidth="1.4" />
      <line x1="42" y1="46" x2="118" y2="46" strokeWidth="1.2" />
      <line x1="42" y1="58" x2="110" y2="58" strokeWidth="1.2" />
      <line x1="42" y1="70" x2="118" y2="70" strokeWidth="1.2" />
      <line x1="42" y1="82" x2="96" y2="82" strokeWidth="1.2" />
      <line x1="42" y1="94" x2="112" y2="94" strokeWidth="1.2" />
    </svg>
  );
}

function ExtractKeywordsIllustration() {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <rect x="20" y="20" width="84" height="80" rx="4" strokeWidth="1.5" fill="var(--color-background)" />
      <line x1="30" y1="36" x2="92" y2="36" strokeWidth="1.2" />
      <line x1="30" y1="50" x2="82" y2="50" strokeWidth="1.2" />
      <line x1="30" y1="64" x2="92" y2="64" strokeWidth="1.2" />
      <line x1="30" y1="78" x2="74" y2="78" strokeWidth="1.2" />
      <rect x="33" y="44" width="26" height="10" rx="2" strokeWidth="1.4" fill="currentColor" fillOpacity="0.2" />
      <rect x="33" y="72" width="22" height="10" rx="2" strokeWidth="1.4" fill="currentColor" fillOpacity="0.2" />
      <g transform="translate(110 32)">
        <path d="M14 0 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z" strokeWidth="1.4" fill="var(--color-background)" />
      </g>
      <g transform="translate(124 64)">
        <path d="M8 0 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" strokeWidth="1.3" fill="var(--color-background)" />
      </g>
    </svg>
  );
}

function PickKeywordsIllustration() {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <rect x="22" y="14" width="116" height="92" rx="4" strokeWidth="1.5" fill="var(--color-background)" />
      {[0, 1, 2, 3].map((i) => {
        const y = 30 + i * 18;
        const checked = i === 0 || i === 2;
        return (
          <g key={i}>
            <rect x="34" y={y} width="12" height="12" rx="2" strokeWidth="1.4" fill={checked ? "currentColor" : "var(--color-background)"} fillOpacity={checked ? "0.85" : "1"} />
            {checked && (
              <polyline
                points={`${36.5},${y + 6.5} ${39},${y + 9} ${43.5},${y + 4}`}
                stroke="var(--color-background)"
                strokeWidth="1.6"
              />
            )}
            <line x1="54" y1={y + 7} x2={94 + ((i * 7) % 25)} y2={y + 7} strokeWidth="1.3" />
          </g>
        );
      })}
    </svg>
  );
}

function GenerateResumeIllustration() {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <rect x="40" y="10" width="84" height="100" rx="4" strokeWidth="1.5" fill="var(--color-background)" />
      <line x1="52" y1="26" x2="86" y2="26" strokeWidth="1.6" />
      <line x1="52" y1="36" x2="108" y2="36" strokeWidth="1.1" />
      <line x1="52" y1="50" x2="112" y2="50" strokeWidth="1.2" />
      <line x1="52" y1="60" x2="100" y2="60" strokeWidth="1.2" />
      <line x1="52" y1="74" x2="112" y2="74" strokeWidth="1.2" />
      <line x1="52" y1="84" x2="96" y2="84" strokeWidth="1.2" />
      <g transform="translate(106 78)">
        <circle cx="14" cy="14" r="14" strokeWidth="1.6" fill="var(--color-background)" />
        <polyline points="8,14 12.5,18 20,10" strokeWidth="1.8" />
      </g>
    </svg>
  );
}
