"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";

import { SectionBadge } from "@/components/ui/section-badge";

const BULLETS: Array<{ dot: string; text: string }> = [
  {
    dot: "bg-accent-green",
    text: "Resumes that pass ATS bots and read like you wrote them",
  },
  {
    dot: "bg-primary",
    text: "Cover letters in minutes, not hours",
  },
  {
    dot: "bg-accent-yellow",
    text: "Voice-based AI interview practice tailored to the role",
  },
];

export function FixSection() {
  return (
    <section id="fix" className="relative bg-background py-20 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionBadge icon={Check}>The Fix</SectionBadge>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              One workspace. Every application.
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-6 text-base leading-relaxed text-muted sm:text-lg"
            >
              Paste a JD. CookMyJob tailors your resume to match, drafts a cover
              letter in your voice, and lets you practice the interview with an
              AI that&apos;s already read the role.
            </motion.p>

            <motion.ul
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-8 flex flex-col gap-4"
            >
              {BULLETS.map((b) => (
                <li key={b.text} className="flex items-start gap-3">
                  <span
                    className={`mt-2 inline-block h-2.5 w-2.5 shrink-0 rounded-full ${b.dot}`}
                  />
                  <span className="text-base text-foreground">{b.text}</span>
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <FixMockup />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function FixMockup() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-xl shadow-primary-dark/5">
        <div className="flex items-center gap-1.5 border-b border-border bg-background px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-accent-red" />
          <span className="h-3 w-3 rounded-full bg-accent-yellow" />
          <span className="h-3 w-3 rounded-full bg-accent-green" />
          <span className="ml-3 text-xs text-muted">
            resume.cookmyjob.app — Senior Frontend Engineer
          </span>
        </div>

        <div className="grid grid-cols-2 gap-px bg-border">
          <div className="bg-background p-5">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">
              Job description
            </div>
            <div className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-foreground">
              <p>
                We&apos;re hiring a Senior Frontend Engineer to build a{" "}
                <Mark>design-system</Mark> in <Mark>React</Mark> and{" "}
                <Mark>TypeScript</Mark>. You&apos;ll own{" "}
                <Mark>accessibility</Mark>, performance, and tooling across the
                product surface.
              </p>
              <p className="text-muted">
                Bonus: experience with <Mark>Next.js</Mark>,{" "}
                <Mark>Tailwind</Mark>, and component-library publishing.
              </p>
            </div>
          </div>

          <div
            className="bg-background p-5"
            style={{
              fontFamily:
                "var(--font-resume-serif), Georgia, 'Times New Roman', serif",
            }}
          >
            <div className="text-base font-semibold text-foreground">
              Alex Morgan
            </div>
            <div className="text-[10px] text-muted">
              Senior Frontend Engineer · Brooklyn, NY
            </div>
            <div className="mt-3 border-t border-border pt-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
              Experience
            </div>
            <div className="mt-2 space-y-1 text-[11px] leading-snug text-foreground">
              <p className="font-semibold">Frontend Lead · Linear-ish</p>
              <p>
                Led the <Mark>design-system</Mark> rewrite in{" "}
                <Mark>React</Mark> + <Mark>TypeScript</Mark>.
              </p>
              <p>
                Shipped <Mark>accessibility</Mark>-first primitives consumed by
                14 product teams.
              </p>
              <p>
                Migrated marketing site to <Mark>Next.js</Mark> +{" "}
                <Mark>Tailwind</Mark>.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-4 -right-3 flex items-center gap-1.5 rounded-full border border-accent-green/30 bg-accent-green/15 px-3 py-1 text-xs font-medium text-accent-green shadow-sm">
        <Check size={12} strokeWidth={3} />
        Tailored
      </div>
    </div>
  );
}

function Mark({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded bg-primary/15 px-1 text-primary-dark">
      {children}
    </span>
  );
}
