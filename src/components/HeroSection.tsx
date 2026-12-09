"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDown, Sparkles, Zap } from "lucide-react";

interface HeroSectionProps {
  onPlanClick: () => void;
  onTryExample: () => void;
}

export function HeroSection({ onPlanClick, onTryExample }: HeroSectionProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="no-print relative mx-auto max-w-6xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pt-14"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-3xl space-y-6"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-violet-200 backdrop-blur-md">
          <Zap className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          Autonomous 3-Agent Collaboration · Real-Time Critique Loop
        </div>

        <h1
          id="hero-heading"
          className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-300 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl sm:leading-tight"
        >
          Plan any event in minutes with 3 AI agents that argue until it&apos;s
          right
        </h1>

        <p className="mx-auto max-w-2xl text-base text-slate-300 sm:text-lg">
          Mastermind strategizes, Workhorse executes in parallel, and Devil&apos;s
          Advocate stress-tests every rupee, minute, and deadline before you see
          the plan.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onPlanClick}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1020]"
          >
            Plan my event
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onTryExample}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-slate-100 backdrop-blur-md transition hover:border-cyan-400/40 hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1020]"
          >
            <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            Try example
          </button>
        </div>
      </motion.div>
    </section>
  );
}
