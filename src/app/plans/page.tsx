"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
import {
  Bookmark,
  Download,
  FolderOpen,
  LogIn,
  Trash2,
} from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { PlanResults } from "@/components/PlanResults";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  AUTH_CHANGE_EVENT,
  UserSession,
  loadUserSession,
} from "@/lib/auth";
import {
  SavedEventPlan,
  deleteSavedPlan,
  loadSavedPlans,
} from "@/lib/savedPlans";

export default function MyPlansPage() {
  const [plans, setPlans] = useState<SavedEventPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<SavedEventPlan | null>(null);
  const [session, setSession] = useState<UserSession | null>(null);

  useEffect(() => {
    const loaded = loadSavedPlans();
    setPlans(loaded);
    if (loaded.length > 0) {
      setSelectedPlan(loaded[0]);
    }
    const syncAuth = () => setSession(loadUserSession());
    syncAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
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
      <AuthGuard>
      <div className="min-h-screen flex flex-col">
        <SiteHeader />

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
          <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {session && !session.isGuest
                  ? `${session.name}'s Saved Plans`
                  : "My Saved Plans"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Plans saved locally in your browser (localStorage). Open,
                export, or delete anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(!session || session.isGuest) && (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-indigo-800 shadow-sm hover:bg-indigo-50 sm:text-sm"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign in
                </Link>
              )}
              <Link
                href="/planner"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 sm:text-sm"
              >
                + Create New Plan
              </Link>
            </div>
          </div>

          {plans.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center">
              <Bookmark
                className="mx-auto h-10 w-10 text-indigo-600"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-lg font-bold text-slate-900">
                No saved plans yet
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Generate a plan in the Planner and click{" "}
                <span className="font-semibold text-indigo-700">Save Plan</span>{" "}
                to keep it here.
              </p>
              <Link
                href="/planner"
                className="mt-5 inline-flex items-center rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-md"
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
                      className={`glass-card glass-card-interactive flex flex-col justify-between rounded-2xl p-5 ${
                        isSelected
                          ? "border-indigo-500 ring-2 ring-indigo-500/20"
                          : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                            {p.date}
                          </span>
                          <span className="text-xs font-bold text-emerald-700">
                            ₹{p.budget.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <h2 className="mt-3 text-base font-bold text-slate-900">
                          {p.eventType}
                        </h2>
                        <p className="text-xs text-slate-600">
                          {p.location} · {p.guests} guests
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                        <button
                          type="button"
                          onClick={() => setSelectedPlan(p)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                        >
                          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportJson(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          JSON
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${p.eventType} plan`}
                          onClick={() => handleDelete(p.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
      </AuthGuard>
    </MotionConfig>
  );
}
