"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Hammer,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";

const STEPS = [
  {
    name: "Mastermind",
    role: "Classifies any event & cultural context, then assigns 4 parallel Workhorse tasks.",
    icon: Brain,
    accent: "border-violet-400/35 bg-violet-500/20 text-violet-200",
    badge: "bg-violet-500/25 text-violet-100 border-violet-400/35",
  },
  {
    name: "Workhorse",
    role: "Builds schedule, budget, checklist, and local recommendations concurrently in JSON.",
    icon: Hammer,
    accent: "border-yellow-300/40 bg-yellow-400/20 text-yellow-200",
    badge: "bg-yellow-400/20 text-yellow-200 border-yellow-300/40",
  },
  {
    name: "Devil's Advocate",
    role: "Audits math, overlaps, URLs & budget realism—triggering up to 3 revision loops.",
    icon: ShieldAlert,
    accent: "border-amber-400/40 bg-amber-500/20 text-amber-200",
    badge: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  },
] as const;

export function HowItWorksStrip() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="no-print mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="how-it-works-heading"
          className="text-sm font-semibold uppercase tracking-wider text-purple-200"
        >
          How the 3-Agent Loop Works
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-200">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Feedback loop: Devil&apos;s Advocate → Workhorse (max 3x)
        </span>
      </div>

      <div className="relative grid grid-cols-1 gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.08 }}
              className="glass-card relative flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${step.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${step.badge}`}
                  >
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{step.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-purple-200">
                  {step.role}
                </p>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  className="pointer-events-none hidden md:flex absolute -right-3.5 top-1/2 z-10 -translate-y-1/2 h-7 w-7 items-center justify-center rounded-full border border-purple-300/25 bg-[#14081F] text-yellow-300 shadow-md"
                  aria-hidden="true"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="mt-3 hidden md:grid md:grid-cols-3 md:gap-4"
      >
        <div />
        <div className="col-span-2 flex items-center justify-center">
          <div className="flex w-4/5 items-center gap-2 rounded-full border border-amber-300/25 bg-amber-500/10 px-4 py-1 text-xs font-medium text-amber-200">
            <RotateCcw className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span>
              Validation failures or critique issues automatically trigger a
              targeted Workhorse revision
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
