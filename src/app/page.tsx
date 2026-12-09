"use client";

import React from "react";
import Link from "next/link";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Baby,
  Briefcase,
  Building2,
  Cake,
  Compass,
  Gem,
  Gift,
  GraduationCap,
  Heart,
  Home,
  Mic2,
  Music,
  PartyPopper,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { HowItWorksStrip } from "@/components/HowItWorksStrip";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const POPULAR_EVENT_IDEAS = [
  {
    name: "Wedding",
    descriptor: "Ceremony, feast, guests",
    icon: Heart,
    chipClass: "bg-rose-50 text-rose-600 border-rose-200 group-hover:bg-rose-100",
  },
  {
    name: "Birthday Party",
    descriptor: "Cake, games, celebration",
    icon: Cake,
    chipClass: "bg-amber-50 text-amber-600 border-amber-200 group-hover:bg-amber-100",
  },
  {
    name: "Baby Shower",
    descriptor: "Gifts, decor, brunch",
    icon: Baby,
    chipClass: "bg-pink-50 text-pink-600 border-pink-200 group-hover:bg-pink-100",
  },
  {
    name: "Engagement",
    descriptor: "Rings, dinner, portraits",
    icon: Gem,
    chipClass: "bg-violet-50 text-violet-600 border-violet-200 group-hover:bg-violet-100",
  },
  {
    name: "Corporate Offsite",
    descriptor: "Retreat, workshops, dining",
    icon: Briefcase,
    chipClass: "bg-sky-50 text-sky-600 border-sky-200 group-hover:bg-sky-100",
  },
  {
    name: "Conference",
    descriptor: "Keynotes, panels, networking",
    icon: Building2,
    chipClass: "bg-indigo-50 text-indigo-600 border-indigo-200 group-hover:bg-indigo-100",
  },
  {
    name: "Product Launch",
    descriptor: "Reveal, demos, press",
    icon: Rocket,
    chipClass: "bg-cyan-50 text-cyan-600 border-cyan-200 group-hover:bg-cyan-100",
  },
  {
    name: "Housewarming",
    descriptor: "Blessings, welcome, meal",
    icon: Home,
    chipClass: "bg-emerald-50 text-emerald-600 border-emerald-200 group-hover:bg-emerald-100",
  },
  {
    name: "Anniversary",
    descriptor: "Tribute, music, dinner",
    icon: Sparkles,
    chipClass: "bg-purple-50 text-purple-600 border-purple-200 group-hover:bg-purple-100",
  },
  {
    name: "College Fest",
    descriptor: "Contests, stage, sponsors",
    icon: GraduationCap,
    chipClass: "bg-blue-50 text-blue-600 border-blue-200 group-hover:bg-blue-100",
  },
  {
    name: "Festival Celebration",
    descriptor: "Diwali, Pongal, Christmas",
    icon: PartyPopper,
    chipClass: "bg-orange-50 text-orange-600 border-orange-200 group-hover:bg-orange-100",
  },
  {
    name: "Naming Ceremony",
    descriptor: "Rituals, blessings, favors",
    icon: Gift,
    chipClass: "bg-teal-50 text-teal-600 border-teal-200 group-hover:bg-teal-100",
  },
  {
    name: "Farewell Party",
    descriptor: "Speeches, memories, dinner",
    icon: Mic2,
    chipClass: "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200 group-hover:bg-fuchsia-100",
  },
  {
    name: "Music Concert",
    descriptor: "Stage, sound, crowd",
    icon: Music,
    chipClass: "bg-indigo-50 text-indigo-600 border-indigo-200 group-hover:bg-indigo-100",
  },
  {
    name: "Charity Gala",
    descriptor: "Auction, dining, donors",
    icon: Sparkles,
    chipClass: "bg-emerald-50 text-emerald-600 border-emerald-200 group-hover:bg-emerald-100",
  },
] as const;

export default function HomePage() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <SiteHeader />

        <main className="flex-1">
          {/* Hero */}
          <section
            aria-labelledby="home-hero-heading"
            className="mx-auto max-w-6xl px-4 pb-12 pt-12 text-center sm:px-6 sm:pt-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="mx-auto max-w-3xl space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-indigo-800 shadow-sm">
                <Zap className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                Global Multi-Agent Event Planner · 3 Collaborating AI Agents
              </div>

              <h1
                id="home-hero-heading"
                className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-tight"
              >
                Plan any event in minutes with{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  3 AI agents that argue until it&apos;s right
                </span>
              </h1>

              <p className="mx-auto max-w-2xl text-base text-slate-600 sm:text-lg">
                Tell us your event, budget and location. Three AI agents build
                your schedule, budget split, checklist and local recommendations
                with Google Maps links, anywhere in the world.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/planner"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  Open Event Planner
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition duration-150 hover:border-indigo-300 hover:bg-indigo-50/70 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <Compass className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  Explore Ideas
                </Link>
              </div>
            </motion.div>
          </section>

          <HowItWorksStrip />

          {/* Popular Event Ideas */}
          <section
            aria-labelledby="popular-ideas-heading"
            className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"
          >
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="popular-ideas-heading"
                  className="text-2xl font-bold text-slate-900"
                >
                  Popular Event Ideas
                </h2>
                <p className="text-sm text-slate-600">
                  Pick any event type to pre-fill the planner for your chosen
                  location.
                </p>
              </div>
              <Link
                href="/planner"
                className="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-indigo-700 hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                or type a custom event
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {POPULAR_EVENT_IDEAS.map((idea) => {
                const Icon = idea.icon;
                const href = `/planner?event=${encodeURIComponent(idea.name)}`;
                return (
                  <Link
                    key={idea.name}
                    href={href}
                    className="glass-card glass-card-interactive group flex flex-col justify-between rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${idea.chipClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="mt-3">
                      <h3 className="text-sm font-bold text-slate-900">
                        {idea.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {idea.descriptor}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </main>

        <SiteFooter />
      </div>
      </AuthGuard>
    </MotionConfig>
  );
}
