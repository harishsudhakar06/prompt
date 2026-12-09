"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  Hammer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { AgentRole, TraceEvent } from "@/lib/schemas";

interface AgentActivityPanelProps {
  trace: TraceEvent[];
  isLoading: boolean;
}

const PIPELINE_NODES: Array<{
  role: "Mastermind" | "Workhorse" | "Devil's Advocate";
  icon: React.ComponentType<{ className?: string }>;
  subtitle: string;
  activeBorder: string;
  activeGlow: string;
  iconColor: string;
}> = [
  {
    role: "Mastermind",
    icon: Brain,
    subtitle: "Classify & brief",
    activeBorder: "border-violet-400 bg-violet-50",
    activeGlow: "shadow-md shadow-violet-200",
    iconColor: "text-violet-600",
  },
  {
    role: "Workhorse",
    icon: Hammer,
    subtitle: "4 parallel tasks",
    activeBorder: "border-sky-400 bg-sky-50",
    activeGlow: "shadow-md shadow-sky-200",
    iconColor: "text-sky-600",
  },
  {
    role: "Devil's Advocate",
    icon: ShieldAlert,
    subtitle: "Audit & critique",
    activeBorder: "border-amber-400 bg-amber-50",
    activeGlow: "shadow-md shadow-amber-200",
    iconColor: "text-amber-600",
  },
];

const AGENT_BADGE_CLASSES: Record<AgentRole, string> = {
  Mastermind: "border-violet-200 bg-violet-50 text-violet-900",
  Workhorse: "border-sky-200 bg-sky-50 text-sky-900",
  "Devil's Advocate": "border-amber-200 bg-amber-50 text-amber-900",
  Orchestrator: "border-indigo-200 bg-indigo-50 text-indigo-900",
};

function AgentIcon({ agent }: { agent: AgentRole }) {
  switch (agent) {
    case "Mastermind":
      return <Brain className="h-4 w-4 text-violet-600" aria-hidden="true" />;
    case "Workhorse":
      return <Hammer className="h-4 w-4 text-sky-600" aria-hidden="true" />;
    case "Devil's Advocate":
      return (
        <ShieldAlert className="h-4 w-4 text-amber-600" aria-hidden="true" />
      );
    default:
      return <Activity className="h-4 w-4 text-indigo-600" aria-hidden="true" />;
  }
}

export function AgentActivityPanel({
  trace,
  isLoading,
}: AgentActivityPanelProps) {
  const latestEvent = trace[trace.length - 1];
  const activeAgent = isLoading ? latestEvent?.agent : undefined;
  const maxRound = trace.reduce((acc, ev) => Math.max(acc, ev.round), 0);
  const hasRevisions = trace.some(
    (ev) => ev.status === "rejected" || ev.status === "retry" || ev.round > 0
  );
  const isEmpty = trace.length === 0;

  return (
    <section
      aria-labelledby="agent-activity-heading"
      className="glass-card flex h-full flex-col rounded-2xl p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2
            id="agent-activity-heading"
            className="text-lg font-bold text-slate-900"
          >
            Live Agent Pipeline
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Revision {maxRound} of 3
          </span>
          {isLoading && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
              <span
                className="h-2 w-2 animate-pulse rounded-full bg-indigo-600"
                aria-hidden="true"
              />
              Live stream
            </span>
          )}
        </div>
      </div>

      {/* Horizontal 3-node animated pipeline */}
      <div
        className={`mb-5 rounded-xl border border-indigo-100 bg-slate-50/80 p-4 transition-opacity ${
          isEmpty ? "opacity-75" : "opacity-100"
        }`}
      >
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {PIPELINE_NODES.map((node, index) => {
            const Icon = node.icon;
            const isActive = activeAgent === node.role;
            const hasCompleted = trace.some(
              (ev) =>
                ev.agent === node.role &&
                (ev.status === "completed" || ev.status === "approved")
            );

            return (
              <React.Fragment key={node.role}>
                <motion.div
                  animate={isActive ? { scale: [1, 1.03, 1] } : { scale: 1 }}
                  transition={
                    isActive
                      ? { repeat: Infinity, duration: 1.4, ease: "easeInOut" }
                      : { duration: 0.2 }
                  }
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition ${
                    isActive
                      ? `${node.activeBorder} ${node.activeGlow}`
                      : hasCompleted
                        ? "border-indigo-200 bg-white shadow-sm"
                        : "border-slate-200 bg-white/70"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${node.iconColor}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {node.role}
                    </p>
                    <p className="truncate text-[11px] text-slate-600">
                      {node.subtitle}
                    </p>
                  </div>
                </motion.div>

                {index < PIPELINE_NODES.length - 1 && (
                  <div
                    className="hidden sm:flex items-center justify-center text-indigo-400"
                    aria-hidden="true"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-center">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
              hasRevisions
                ? "border-amber-300 bg-amber-50 text-amber-900"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            <RotateCcw
              className={`h-3 w-3 ${hasRevisions ? "animate-spin text-amber-600" : ""}`}
              style={{ animationDuration: "4s" }}
              aria-hidden="true"
            />
            {hasRevisions
              ? `Revision loop triggered (Round ${maxRound} of 3)`
              : "Devil's Advocate → Workhorse loop ready"}
          </div>
        </div>
      </div>

      {/* Trace Timeline */}
      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="custom-scrollbar flex-1 space-y-3 overflow-y-auto pr-1 max-h-[430px]"
      >
        {isEmpty ? (
          <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/40 p-5 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Pipeline Preview Ready
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Enter any event type &amp; location, or click{" "}
              <span className="font-semibold text-indigo-700">Try example</span>{" "}
              to stream live collaboration.
            </p>
          </div>
        ) : (
          <ol className="relative space-y-3 border-l-2 border-indigo-100 pl-4">
            <AnimatePresence initial={false}>
              {trace.map((item) => {
                const isRejected = item.status === "rejected";
                const isError = item.status === "error";
                const isApproved = item.status === "approved";
                const isRetry = item.status === "retry";

                const cardStyle =
                  isRejected || isError
                    ? "border-rose-300 bg-rose-50"
                    : isApproved
                      ? "border-emerald-300 bg-emerald-50"
                      : isRetry
                        ? "border-amber-300 bg-amber-50"
                        : "border-slate-200 bg-white";

                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`relative rounded-xl border p-3.5 text-sm shadow-sm ${cardStyle}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <AgentIcon agent={item.agent} />
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${AGENT_BADGE_CLASSES[item.agent]}`}
                        >
                          {item.agent}
                        </span>
                        {item.task && item.task !== "all" && (
                          <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                            {item.task}
                          </span>
                        )}
                        {item.round > 0 && (
                          <span className="text-xs font-medium text-slate-600">
                            Round {item.round}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {(isRejected || isError) && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                            <XCircle
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            {isError ? "Error" : "Rejected"}
                          </span>
                        )}
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Approved
                          </span>
                        )}
                        {isRetry && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                            <RefreshCw
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Revising
                          </span>
                        )}
                        <time
                          dateTime={item.timestamp}
                          className="text-xs text-slate-500"
                        >
                          {new Date(item.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </time>
                      </div>
                    </div>

                    <p
                      className={`mt-2 font-medium ${
                        isRejected || isError
                          ? "text-rose-950"
                          : isApproved
                            ? "text-emerald-950"
                            : "text-slate-900"
                      }`}
                    >
                      {item.message}
                    </p>

                    {item.details && (
                      <p className="mt-1 text-xs text-slate-600">
                        {item.details}
                      </p>
                    )}

                    {item.issues && item.issues.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs font-medium text-rose-900">
                        {item.issues.map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        )}
      </div>
    </section>
  );
}
