"use client";

import { ChevronDown, MessageCircleQuestion } from "lucide-react";
import { motion } from "framer-motion";

import { SectionBadge } from "@/components/ui/section-badge";

type Item = { q: string; a: string };

const ITEMS: Item[] = [
  {
    q: "Is my resume data private?",
    a: "Yes. Your resumes live in your account only and are never used to train AI models. We delete them on request within 24 hours.",
  },
  {
    q: "Will the AI invent experience I don't have?",
    a: "No. The tailor agent reorders and rephrases what's already on your resume to match the JD — it never adds skills you didn't claim.",
  },
  {
    q: "Can I cancel my paid plan anytime?",
    a: "Yes. Cancel from your account settings; you keep access until the end of the period.",
  },
  {
    q: "What file formats can I upload?",
    a: "PDF resumes are parsed client-side. DOCX support is on the roadmap.",
  },
  {
    q: "How does the AI interview practice work?",
    a: "Pick a role and difficulty. The agent reads the JD, asks role-relevant questions, listens to your spoken answer, and gives scored feedback.",
  },
  {
    q: "Do you support languages other than English?",
    a: "English only for now. Spanish and German are planned for Q3 2026.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="relative bg-background py-20 lg:py-28">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionBadge icon={MessageCircleQuestion}>FAQ</SectionBadge>

        <motion.h2
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mt-6 max-w-3xl text-balance text-center text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          Questions, answered.
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-12 max-w-3xl divide-y divide-border border-y border-border"
        >
          {ITEMS.map((item) => (
            <FaqItem key={item.q} item={item} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function FaqItem({ item }: { item: Item }) {
  return (
    <details className="group [&_svg]:open:rotate-180">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-base font-medium text-foreground transition-colors hover:text-primary marker:hidden [&::-webkit-details-marker]:hidden">
        <span>{item.q}</span>
        <ChevronDown
          size={18}
          className="shrink-0 text-muted transition-transform duration-200"
        />
      </summary>
      <div className="pb-5 pr-8 text-sm leading-relaxed text-muted">
        {item.a}
      </div>
    </details>
  );
}
