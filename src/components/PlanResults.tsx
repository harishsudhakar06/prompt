"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  BookmarkCheck,
  CalendarPlus,
  CheckCircle2,
  CheckSquare,
  Clock,
  Download,
  IndianRupee,
  MapPin,
  PieChart as PieIcon,
  Users,
} from "lucide-react";
import { OrchestratorResult, ScheduleItem } from "@/lib/schemas";
import { BudgetSection } from "./BudgetSection";
import { ChecklistSection } from "./ChecklistSection";
import { RecommendationsSection } from "./RecommendationsSection";
import { ScheduleTimeline } from "./ScheduleTimeline";

interface PlanResultsProps {
  result: OrchestratorResult;
  totalBudget: number;
  guests: number;
  eventDate: string;
  eventType: string;
  location: string;
  onSavePlan?: () => void;
  isSaved?: boolean;
}

type ResultTab = "schedule" | "budget" | "checklist" | "recommendations";

function useAnimatedCount(target: number, durationMs: number = 650): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || durationMs <= 0) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toIcsTimestamp(dateIso: string, timeHm: string): string {
  const compactDate = dateIso.replace(/-/g, "");
  const [hh, mm] = timeHm.split(":");
  return `${compactDate}T${hh}${mm}00`;
}

export function downloadScheduleIcs(
  eventType: string,
  eventDate: string,
  schedule: ScheduleItem[]
) {
  const nowStamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Event Manager AI//Planner//EN",
    "CALSCALE:GREGORIAN",
  ];

  for (const item of schedule) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${item.id}-${eventDate}@event-manager-ai`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toIcsTimestamp(eventDate, item.startTime)}`,
      `DTEND:${toIcsTimestamp(eventDate, item.endTime)}`,
      `SUMMARY:${escapeIcsText(`${eventType}: ${item.title}`)}`,
      `DESCRIPTION:${escapeIcsText(`${item.description} (Owner: ${item.owner})`)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${eventType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${eventDate}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function ResultsSkeleton() {
  return (
    <section
      aria-label="Generating event plan"
      className="space-y-6 animate-pulse"
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="glass-card h-24 rounded-2xl p-5">
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-6 w-28 rounded bg-slate-300" />
          </div>
        ))}
      </div>
      <div className="glass-card h-72 rounded-2xl p-6">
        <div className="h-4 w-44 rounded bg-slate-300" />
        <div className="mt-6 space-y-3">
          <div className="h-12 w-full rounded-xl bg-slate-200" />
          <div className="h-12 w-full rounded-xl bg-slate-200" />
          <div className="h-12 w-3/4 rounded-xl bg-slate-200" />
        </div>
      </div>
    </section>
  );
}

export function PlanResults({
  result,
  totalBudget,
  guests,
  eventDate,
  eventType,
  location,
  onSavePlan,
  isSaved,
}: PlanResultsProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("schedule");

  const perGuest = guests > 0 ? Math.round(totalBudget / guests) : 0;
  const animatedBudget = useAnimatedCount(totalBudget, 320);
  const animatedPerGuest = useAnimatedCount(perGuest, 320);
  const animatedScheduleCount = useAnimatedCount(result.plan.schedule.length, 320);
  const animatedChecklistCount = useAnimatedCount(result.plan.checklist.length, 320);

  const tabs: Array<{
    id: ResultTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "schedule", label: "Schedule", icon: Clock },
    { id: "budget", label: "Budget", icon: PieIcon },
    { id: "checklist", label: "Checklist", icon: CheckSquare },
    { id: "recommendations", label: "Recommendations", icon: MapPin },
  ];

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveTab(tabs[(index + 1) % tabs.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveTab(tabs[(index - 1 + tabs.length) % tabs.length].id);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-labelledby="results-heading"
      className="space-y-6"
    >
      {/* Top Status & Export Actions */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="results-heading"
              className="text-xl font-bold text-slate-900"
            >
              {eventType} — {location}
            </h2>
            {result.classification && (
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                {result.classification.category}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {eventDate} · {guests.toLocaleString("en-IN")} guests · Completed in{" "}
            {result.revisions} revision round
            {result.revisions === 1 ? "" : "s"}.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          {result.approved ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Devil&apos;s Advocate Approved
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              Warnings ({result.warnings.length})
            </span>
          )}

          {onSavePlan && (
            <button
              type="button"
              onClick={onSavePlan}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                isSaved
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-300 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50"
              }`}
            >
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {isSaved ? "Saved to My Plans" : "Save Plan"}
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:border-indigo-300 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <Download className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            Download PDF
          </button>

          <button
            type="button"
            onClick={() =>
              downloadScheduleIcs(eventType, eventDate, result.plan.schedule)
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Add to calendar (.ics)
          </button>
        </div>
      </div>

      {!result.approved && result.warnings.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <p className="font-semibold">
            Remaining Devil&apos;s Advocate warnings after max revisions:
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-amber-900">
            {result.warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 4 Animated Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-card glass-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Total Budget</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            ₹{animatedBudget.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="glass-card glass-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Cost per Guest</span>
            <Users className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            ₹{animatedPerGuest.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="glass-card glass-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Schedule Blocks</span>
            <Clock className="h-4 w-4 text-sky-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {animatedScheduleCount}
          </p>
        </div>

        <div className="glass-card glass-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Checklist Tasks</span>
            <CheckSquare className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {animatedChecklistCount}
          </p>
        </div>
      </div>

      {/* Accessible Tabs */}
      <div
        role="tablist"
        aria-label="Event plan sections"
        className="no-print inline-flex flex-wrap gap-2 rounded-2xl border border-indigo-100 bg-white/90 p-1.5 shadow-sm"
      >
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                isSelected
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-800"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        <div
          id="panel-schedule"
          role="tabpanel"
          aria-labelledby="tab-schedule"
          className={
            activeTab === "schedule" ? "block" : "hidden print-only-block"
          }
        >
          <ScheduleTimeline items={result.plan.schedule} />
        </div>

        <div
          id="panel-budget"
          role="tabpanel"
          aria-labelledby="tab-budget"
          className={
            activeTab === "budget" ? "block" : "hidden print-only-block"
          }
        >
          <BudgetSection items={result.plan.budget} totalBudget={totalBudget} />
        </div>

        <div
          id="panel-checklist"
          role="tabpanel"
          aria-labelledby="tab-checklist"
          className={
            activeTab === "checklist" ? "block" : "hidden print-only-block"
          }
        >
          <ChecklistSection items={result.plan.checklist} />
        </div>

        <div
          id="panel-recommendations"
          role="tabpanel"
          aria-labelledby="tab-recommendations"
          className={
            activeTab === "recommendations"
              ? "block"
              : "hidden print-only-block"
          }
        >
          <RecommendationsSection
            groups={result.plan.recommendations}
            location={location}
          />
        </div>
      </div>
    </motion.section>
  );
}
