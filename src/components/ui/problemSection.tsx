"use client";

import { motion } from "framer-motion";
import { TriangleAlert } from "lucide-react";

export function ProblemSection() {
  return (
    <section id="problem" className="relative bg-background pt-20 lg:pt-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4 }}
          className="mx-auto flex w-fit items-center gap-2 rounded-md border border-border bg-surface px-3 py-1"
        >
          <TriangleAlert size={14} className="text-foreground" />
          <span className="text-xs font-medium text-foreground">
            The Problem
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mt-6 max-w-3xl text-balance text-center text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          Job hunting today is broken
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-center text-base leading-relaxed text-muted sm:text-lg"
        >
          You spend hours rewriting the same resume, draft cover letters that
          read like a template, and walk into interviews hoping nobody asks the
          question you forgot to prepare for.
        </motion.p>

        <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
          <ProblemCard
            delay={0}
            title="Resumes that get filtered out"
            body="ATS bots reject the majority of resumes before a human ever sees them. You're sending the same document to every role and hoping it sticks."
            illustration={<ResumeStackIllustration />}
          />
          <ProblemCard
            delay={0.1}
            title="Cover letters that take forever"
            body="An hour staring at a blank page to write three paragraphs that still sound generic. Then you paste the same one into the next ten applications."
            illustration={<CoverLetterIllustration />}
          />
          <ProblemCard
            delay={0.2}
            title="Interviews you walk into blind"
            body="You skim the job description once, rehearse two answers in the shower, and hope they don't ask about the gap on your resume."
            illustration={<InterviewIllustration />}
          />
        </div>
      </div>

      <div className="mt-24 border-y border-border">
        <div
          aria-hidden="true"
          className="h-8 bg-[repeating-linear-gradient(135deg,var(--color-border)_0,var(--color-border)_1px,transparent_1px,transparent_10px)]"
        />
      </div>
    </section>
  );
}

function ProblemCard({
  title,
  body,
  illustration,
  delay,
}: {
  title: string;
  body: string;
  illustration: React.ReactNode;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay }}
      className="group flex flex-col bg-background p-8"
    >
      <div className="flex h-44 items-center justify-center text-muted/40 transition-colors duration-300 group-hover:text-primary">
        {illustration}
      </div>
      <h3 className="mt-2 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
    </motion.div>
  );
}

function ResumeStackIllustration() {
  return (
    <svg
      viewBox="0 0 240 170"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <g transform="translate(82 14) rotate(-9 46 60)">
        <rect width="92" height="120" rx="3" strokeWidth="1.5" fill="var(--color-background)" />
        <text x="10" y="18" fontSize="9" fill="currentColor" stroke="none" fontFamily="system-ui">
          Resume v1
        </text>
      </g>
      <g transform="translate(72 26) rotate(-4 46 60)">
        <rect width="92" height="120" rx="3" strokeWidth="1.5" fill="var(--color-background)" />
        <text x="10" y="18" fontSize="9" fill="currentColor" stroke="none" fontFamily="system-ui">
          Resume v2
        </text>
      </g>
      <g transform="translate(62 38)">
        <rect width="92" height="120" rx="3" strokeWidth="1.5" fill="var(--color-background)" />
        <text x="10" y="18" fontSize="9" fill="currentColor" stroke="none" fontFamily="system-ui">
          Resume v3
        </text>
        <line x1="10" y1="36" x2="80" y2="36" strokeWidth="1.2" />
        <line x1="10" y1="48" x2="68" y2="48" strokeWidth="1.2" />
        <line x1="10" y1="62" x2="82" y2="62" strokeWidth="1.2" />
        <line x1="10" y1="74" x2="58" y2="74" strokeWidth="1.2" />
        <line x1="10" y1="88" x2="78" y2="88" strokeWidth="1.2" />
        <line x1="10" y1="100" x2="64" y2="100" strokeWidth="1.2" />
      </g>
      <line x1="55" y1="42" x2="170" y2="158" strokeWidth="2.5" />
      <line x1="170" y1="42" x2="55" y2="158" strokeWidth="2.5" />
    </svg>
  );
}

function CoverLetterIllustration() {
  return (
    <svg
      viewBox="0 0 240 170"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <g transform="translate(48 12)">
        <rect width="110" height="146" rx="3" strokeWidth="1.5" fill="var(--color-background)" />
        <line x1="12" y1="22" x2="74" y2="22" strokeWidth="1.4" />
        <line x1="12" y1="44" x2="98" y2="44" strokeWidth="1" strokeDasharray="2 4" />
        <line x1="12" y1="56" x2="92" y2="56" strokeWidth="1" strokeDasharray="2 4" />
        <line x1="12" y1="68" x2="98" y2="68" strokeWidth="1" strokeDasharray="2 4" />
        <line x1="12" y1="80" x2="78" y2="80" strokeWidth="1" strokeDasharray="2 4" />
        <line x1="78" y1="74" x2="78" y2="84" strokeWidth="1.8" />
      </g>
      <g transform="translate(170 96)">
        <circle cx="22" cy="22" r="24" strokeWidth="1.5" fill="var(--color-background)" />
        <line x1="22" y1="22" x2="22" y2="8" strokeWidth="1.5" />
        <line x1="22" y1="22" x2="32" y2="27" strokeWidth="1.5" />
        <circle cx="22" cy="22" r="1.4" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

function InterviewIllustration() {
  return (
    <svg
      viewBox="0 0 240 170"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-full w-auto"
    >
      <g transform="translate(95 28)">
        <circle cx="25" cy="22" r="20" strokeWidth="1.6" fill="var(--color-background)" />
        <path
          d="M-5 112 c0 -32 18 -50 30 -50 c12 0 30 18 30 50"
          strokeWidth="1.6"
          fill="var(--color-background)"
        />
      </g>
      <g fill="currentColor" stroke="none" fontFamily="system-ui" fontWeight="600">
        <text x="42" y="42" fontSize="26">?</text>
        <text x="186" y="56" fontSize="34">?</text>
        <text x="180" y="22" fontSize="16">?</text>
        <text x="198" y="124" fontSize="22">?</text>
        <text x="46" y="130" fontSize="20">?</text>
      </g>
    </svg>
  );
}
