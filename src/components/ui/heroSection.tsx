"use client";

import { Check, Play, ChefHat } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-var(--navbar-height))] flex-1 flex-col justify-center overflow-hidden bg-primary-dark py-20 lg:py-32"
    >
      {/* Grid Pattern with theme-based opacity */}
      <div
        aria-hidden="true"
        className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:6rem_4rem]"
      />

      {/* Floating Ambient Glows (No hardcoded colors, using theme opacity) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.15, 0.9, 1],
            x: [0, 30, -15, 0],
            y: [0, -20, 10, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-40 left-10 h-[30rem] w-[30rem] rounded-full bg-primary/20 blur-[100px]"
        />
        <motion.div
          animate={{
            scale: [1, 0.9, 1.1, 1],
            x: [0, -30, 20, 0],
            y: [0, 20, -10, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-20 right-10 h-[25rem] w-[25rem] rounded-full bg-accent-yellow/10 blur-[80px]"
        />
      </div>

      {/* Bottom overlay gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-primary-dark"
      />

      <div className="container relative z-10">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center text-center">

          {/* Badge: Resumes that beat the bots */}
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 flex flex-row items-center gap-2 border border-white/20 bg-white/10 p-0.5 rounded-full backdrop-blur-sm"
          >
            <div className="flex flex-row items-center gap-2 bg-white/20 px-4 py-1.5 rounded-full">
              <Check className="size-4 text-white" strokeWidth={3} />
              <span className="text-xs font-semibold tracking-wide text-white uppercase">
                Resumes that beat the bots.
              </span>
            </div>
          </motion.div>

          {/* Headline with improved font size, line-height, and soft styling */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]"
          >
            The workspace for your Job Hunt
          </motion.h1>

          {/* Subheading description */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 flex max-w-2xl flex-col gap-3"
          >
            <p className="text-balance text-base font-light text-white/80 sm:text-lg leading-relaxed">
              Build, tailor, and perfect your resume in minutes — track applications, generate cover letters, practice AI interviews, and impress recruiters.
            </p>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col items-center gap-6"
          >
            <div className="flex flex-row flex-wrap justify-center gap-4">
                            <a
                href="/compare"
                className={cn(
                  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-sm font-medium",
                  "border border-white/25 bg-white/10 text-white backdrop-blur-sm shadow-lg",
                  "transition-all duration-200 hover:bg-white/20 hover:border-white/40 hover:scale-[1.02] active:scale-[0.98]"
                )}
              >
                Watch Video
                 <Play className="size-4" />
              </a>
              <a
                href="/download"
                className={cn(
                  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-sm font-medium",
                  "border border-white/40 bg-white text-primary-dark shadow-lg",
                  "transition-all duration-200 hover:bg-surface hover:scale-[1.02] active:scale-[0.98]"
                )}
              >
                Start Cooking
                 <ChefHat className="size-4" />
              </a>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
