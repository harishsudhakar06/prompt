"use client";

import React from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Cpu,
  Hammer,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const VALIDATOR_CHECKS = [
  "Budget percentages must sum to 100% and line amounts must equal total budget.",
  "Schedule blocks must use valid 24-hour HH:MM times with zero overlaps.",
  "Checklist due dates must fall between today and the event date.",
  "Per-guest budget is checked against event-type bounds (with generic fallback for custom events).",
  "Recommendations must never contain fabricated URLs, domains, or phone numbers.",
  "Recommendation cost estimates cannot exceed their allocated budget share.",
  "Required event categories (Venue, Catering, and key classification needs) must be present.",
  "Location mismatch guard flags venues from competing cities.",
];

export default function HowItWorksPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <SiteHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-8 sm:px-6">
          <section className="space-y-3">
            <h1 className="text-2xl font-extrabold text-white sm:text-4xl">
              How Event Manager AI Works
            </h1>
            <p className="max-w-3xl text-sm text-purple-200 sm:text-base">
              Plan any event anywhere in the world. Event Manager AI coordinates
              three specialized agents, parallel execution, deterministic code
              validators, and local-aware recommendations (with extra built-in
              knowledge for India).
            </p>
          </section>

          {/* Visual Architecture Diagram */}
          <section
            aria-labelledby="arch-heading"
            className="glass-card rounded-2xl p-6"
          >
            <h2 id="arch-heading" className="mb-5 text-lg font-bold text-white">
              Multi-Agent Collaboration &amp; Revision Loop
            </h2>

            <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <div className="rounded-xl border border-violet-400/40 bg-violet-500/20 p-4">
                <div className="flex items-center gap-2 text-violet-200">
                  <Brain className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-bold text-white">1. Mastermind</h3>
                </div>
                <p className="mt-2 text-xs text-purple-100">
                  Classifies any free-text event type &amp; cultural context for
                  your destination, then dispatches 4 parallel task briefs.
                </p>
              </div>

              <ArrowRight
                className="hidden md:block h-5 w-5 text-yellow-300"
                aria-hidden="true"
              />

              <div className="rounded-xl border border-yellow-300/40 bg-yellow-400/15 p-4">
                <div className="flex items-center gap-2 text-yellow-300">
                  <Hammer className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-bold text-white">2. Workhorse</h3>
                </div>
                <p className="mt-2 text-xs text-purple-100">
                  Executes Schedule, Budget, Checklist, and local-aware
                  Recommendations concurrently via Promise.all in strict Zod
                  JSON.
                </p>
              </div>

              <ArrowRight
                className="hidden md:block h-5 w-5 text-yellow-300"
                aria-hidden="true"
              />

              <div className="rounded-xl border border-amber-400/40 bg-amber-500/20 p-4">
                <div className="flex items-center gap-2 text-amber-300">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-bold text-white">3. Devil&apos;s Advocate</h3>
                </div>
                <p className="mt-2 text-xs text-purple-100">
                  Runs 8 deterministic validators + LLM critique. Approves clean
                  plans or rejects with per-task feedback (up to 3 rounds).
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-amber-300/25 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-100">
              <RotateCcw className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>
                On rejection, only affected Workhorse tasks re-run in parallel
                with Devil&apos;s Advocate feedback (max 3 revision rounds).
              </span>
            </div>
          </section>

          {/* Deterministic Validators */}
          <section
            aria-labelledby="validators-heading"
            className="glass-card rounded-2xl p-6"
          >
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 text-emerald-400"
                aria-hidden="true"
              />
              <h2
                id="validators-heading"
                className="text-lg font-bold text-white"
              >
                Deterministic Devil&apos;s Advocate Checks
              </h2>
            </div>

            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {VALIDATOR_CHECKS.map((check) => (
                <li
                  key={check}
                  className="flex items-start gap-2.5 rounded-xl border border-purple-300/15 bg-purple-950/45 p-3.5 text-sm text-purple-100"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{check}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Tech Stack */}
          <section
            aria-labelledby="stack-heading"
            className="glass-card rounded-2xl p-6"
          >
            <div className="mb-4 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-yellow-300" aria-hidden="true" />
              <h2 id="stack-heading" className="text-lg font-bold text-white">
                Tech Stack &amp; Resilience
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm text-purple-100">
              <div className="rounded-xl border border-purple-300/15 bg-purple-950/45 p-4">
                <h3 className="font-bold text-yellow-300">Frontend</h3>
                <p className="mt-1 text-xs text-purple-200">
                  Next.js App Router, TypeScript, Tailwind CSS, Framer Motion,
                  Recharts, SSE streaming, localStorage persistence.
                </p>
              </div>
              <div className="rounded-xl border border-purple-300/15 bg-purple-950/45 p-4">
                <h3 className="font-bold text-yellow-300">AI &amp; Backend</h3>
                <p className="mt-1 text-xs text-purple-200">
                  Google Gemini via @google/generative-ai (GEMINI_MODEL), Zod
                  JSON enforcement with retry, in-memory rate limiting, plus
                  automatic Offline Smart Mode fallback.
                </p>
              </div>
              <div className="rounded-xl border border-purple-300/15 bg-purple-950/45 p-4">
                <h3 className="font-bold text-yellow-300">Verification</h3>
                <p className="mt-1 text-xs text-purple-200">
                  Vitest unit &amp; mocked-LLM orchestrator tests, Docker
                  standalone container for Render and Cloud Run.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <Link
                href="/planner"
                className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-5 py-3 text-sm font-extrabold text-[#14081F] hover:bg-[#FDE047]"
              >
                Try the Planner Live →
              </Link>
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
    </MotionConfig>
  );
}
