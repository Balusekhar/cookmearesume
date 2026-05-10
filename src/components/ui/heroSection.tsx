"use client";

import { Check, Download } from "lucide-react";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex flex-1 flex-col overflow-hidden bg-primary-dark">
      <div
        aria-hidden="true"
        className="absolute inset-0 h-full w-full bg-[linear-gradient(to_right,rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.18)_1px,transparent_1px)] bg-[size:6rem_4rem]"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(68,125,253,0.45),transparent_70%)]"
      />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-primary-dark"
      />

      <div className="container relative">
        <div className="relative z-10 mx-auto flex w-full max-w-(--hero-content-width) flex-col gap-10 pt-(--hero-padding-top) [--hero-content-width:45rem] [--hero-padding-top:3.25rem] xs:gap-10 lg:gap-20 lg:[--hero-content-width:67.5rem] lg:[--hero-padding-top:5.5rem]">
          <div className="flex w-full flex-col items-center justify-center">
            <div className="mb-4 flex flex-row items-center gap-2 border border-white/20 p-0.5">
              <div className="flex flex-row items-center gap-2 bg-white/25 px-2 py-1">
                <Check className="size-4 text-white" strokeWidth={3} />
                <span className="text-sm leading-none text-white">
                  Resumes that beat the bots.
                </span>
              </div>
            </div>

            <h1 className="text-balance text-center text-3xl font-medium text-white lg:text-6xl">
              The workspace for your resume and job hunt
            </h1>

            <div className="mt-4 flex max-w-prose flex-col gap-3">
              <p className="text-balance text-center text-sm font-light text-white lg:text-base">
                Build, tailor, and perfect your resume in minutes — track applications, generate cover letters, and impress recruiters.
              </p>
            </div>

            <div className="mt-6 flex flex-col items-center gap-4">
              <div className="flex flex-row flex-wrap justify-center gap-4">
                <a
                  href="/download"
                  className={cn(
                    "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-medium lg:px-6",
                    "border border-white/40 bg-white text-primary-dark",
                    "shadow-[inset_0px_-2px_0px_rgba(0,0,0,0.05),inset_0px_2px_0px_rgba(255,255,255,0.5)]",
                    "transition-colors hover:bg-surface",
                  )}>
                  Download free
                  <Download className="size-3" />
                </a>
                <a
                  href="/compare"
                  className={cn(
                    "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-medium lg:px-6",
                    "border border-white/30 bg-white/5 text-white",
                    "transition-colors hover:bg-white/10",
                  )}>
                  See comparisons
                </a>
              </div>
              <p className="text-center text-sm text-white/70">
                Need setup help? Browse{" "}
                <a
                  href="/docs"
                  className="underline decoration-white/30 underline-offset-4 hover:text-white">
                  the docs
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


