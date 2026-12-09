"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import {
  Bookmark,
  Download,
  FolderOpen,
  Trash2,
} from "lucide-react";
import { PlanResults } from "@/components/PlanResults";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  SavedEventPlan,
  deleteSavedPlan,
  loadSavedPlans,
} from "@/lib/savedPlans";

export default function MyPlansPage() {
  const [plans, setPlans] = useState<SavedEventPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SavedEventPlan | null>(null);

  useEffect(() => {
    const loaded = loadSavedPlans();
    setPlans(loaded);
    if (loaded.length > 0) {
      setSelectedPlan(loaded[0]);
    }
  }, []);

  const handleDelete = (id: string) => {
    const next = deleteSavedPlan(id);
    setPlans(next);
    if (selectedPlan?.id === id) {
      setSelectedPlan(next[0] ?? null);
    }
  };

  const handleExportJson = (plan: SavedEventPlan) => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${plan.eventType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${plan.date}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col">
        <SiteHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                My Saved Plans
              </h1>
              <p className="mt-1 text-sm text-purple-200">
                Plans saved locally in your browser (localStorage). Open,
                export, or delete anytime.
              </p>
            </div>

            <Link
              href="/planner"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FACC15] px-4 py-2.5 text-xs font-extrabold text-[#14081F] hover:bg-[#FDE047] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 sm:text-sm"
            >
              + Create New Plan
            </Link>
          </div>

          {plans.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center">
              <Bookmark
                className="mx-auto h-10 w-10 text-yellow-300"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-lg font-bold text-white">
                No saved plans yet
              </h2>
              <p className="mt-1 text-sm text-purple-200">
                Generate a plan in the Planner and click{" "}
                <span className="font-semibold text-yellow-300">Save Plan</span>{" "}
                to keep it here.
              </p>
              <Link
                href="/planner"
                className="mt-5 inline-flex items-center rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#14081F] hover:bg-[#FDE047]"
              >
                Go to Planner
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="no-print grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {plans.map((p) => {
                  const isSelected = selectedPlan?.id === p.id;
                  return (
                    <article
                      key={p.id}
                      className={`glass-card flex flex-col justify-between rounded-2xl p-5 transition ${
                        isSelected
                          ? "border-yellow-300 ring-1 ring-yellow-300/40"
                          : "hover:border-purple-300/35"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full border border-purple-300/25 bg-purple-900/50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-100">
                            {p.date}
                          </span>
                          <span className="text-xs font-bold text-yellow-300">
                            ₹{p.budget.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <h2 className="mt-3 text-base font-bold text-white">
                          {p.eventType}
                        </h2>
                        <p className="text-xs text-purple-200">
                          {p.location} · {p.guests} guests
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-purple-300/15 pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedPlan(p)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-3 py-1.5 text-xs font-bold text-[#14081F] hover:bg-[#FDE047] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                        >
                          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportJson(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-purple-300/25 bg-purple-900/50 px-2.5 py-1.5 text-xs font-semibold text-white hover:border-yellow-300/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          JSON
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${p.eventType} plan`}
                          onClick={() => handleDelete(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {selectedPlan && (
                <PlanResults
                  result={selectedPlan.result}
                  totalBudget={selectedPlan.budget}
                  guests={selectedPlan.guests}
                  eventDate={selectedPlan.date}
                  eventType={selectedPlan.eventType}
                  location={selectedPlan.location}
                />
              )}
            </div>
          )}
        </main>

        <SiteFooter />
      </div>
    </MotionConfig>
  );
}
