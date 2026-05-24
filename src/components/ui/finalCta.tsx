"use client";

import { Play } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

export function FinalCtaSection() {
  return (
    <section
      id="final-cta"
      className="relative overflow-hidden bg-primary-dark py-24 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:6rem_4rem]"
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.15, 0.9, 1], x: [0, 30, -15, 0], y: [0, -20, 10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[100px]"
        />
      </div>

      <div className="container relative z-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Stop applying. Start landing.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 max-w-xl text-balance text-base font-light leading-relaxed text-white/80 sm:text-lg"
          >
            Your next role is one tailored resume away.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-10 flex flex-row flex-wrap justify-center gap-4"
          >
            <a
              href="/download"
              className={cn(
                "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-sm font-medium",
                "border border-white/40 bg-white text-primary-dark shadow-lg",
                "transition-all duration-200 hover:bg-surface hover:scale-[1.02] active:scale-[0.98]",
              )}
            >
              Watch Video
              <Play className="size-4 fill-current" />
            </a>
            <a
              href="/compare"
              className={cn(
                "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-sm font-medium",
                "border border-white/25 bg-white/10 text-white backdrop-blur-sm shadow-lg",
                "transition-all duration-200 hover:bg-white/20 hover:border-white/40 hover:scale-[1.02] active:scale-[0.98]",
              )}
            >
              Start Cooking
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
