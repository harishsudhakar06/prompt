"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { EventForm, EventFormValues } from "@/components/EventForm";
import { PlanResults, ResultsSkeleton } from "@/components/PlanResults";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { saveEventPlan } from "@/lib/savedPlans";
import {
  ExecutionMode,
  OrchestratorResult,
  TraceEvent,
  createPlanRequestSchema,
} from "@/lib/schemas";

function getFutureDateIso(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function PlannerContent() {
  const searchParams = useSearchParams();

  const [values, setValues] = useState<EventFormValues>({
    eventType: "Wedding",
    location: "",
    preferences: ["Traditional"],
    date: getFutureDateIso(30),
    budget: "200000",
    guests: "150",
  });

  useEffect(() => {
    const qEvent = searchParams.get("event");
    const qLocation = searchParams.get("location");
    if (qEvent || qLocation) {
      setValues((prev) => ({
        ...prev,
        eventType: qEvent ?? prev.eventType,
        location: qLocation ?? prev.location,
      }));
    }
  }, [searchParams]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [trace, setTrace] = useState<TraceEvent[]>([]);
  const [result, setResult] = useState<OrchestratorResult | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [submittedMeta, setSubmittedMeta] = useState({
    budget: 200000,
    guests: 150,
    date: getFutureDateIso(30),
    eventType: "Wedding",
    location: "Your City",
    preferences: ["Traditional"] as string[],
  });
  const [executionMode, setExecutionMode] = useState<ExecutionMode | null>(
    null
  );
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);

  const handleTryExample = () => {
    setFieldErrors({});
    setGlobalError(null);
    setValues((prev) => ({
      ...prev,
      eventType: "Wedding",
      preferences: ["Traditional", "Veg only"],
      date: getFutureDateIso(45),
      budget: "200000",
      guests: "150",
    }));
  };

  const executePlanRequest = async () => {
    setFieldErrors({});
    setGlobalError(null);
    setIsSaved(false);

    // If location is left blank, pass "Your City" so the planner stays generic and recommends venue TYPES
    const effectiveLocation = values.location.trim() || "Your City";

    const payload = {
      eventType: values.eventType,
      location: effectiveLocation,
      preferences: values.preferences,
      date: values.date,
      budget: Number(values.budget),
      guests: Number(values.guests),
    };

    const parsed = createPlanRequestSchema().safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsLoading(true);
    setTrace([]);
    setResult(null);
    setExecutionMode(null);
    setFallbackReason(null);
    setSubmittedMeta({
      budget: parsed.data.budget,
      guests: parsed.data.guests,
      date: parsed.data.date,
      eventType: parsed.data.eventType,
      location: parsed.data.location,
      preferences: parsed.data.preferences,
    });

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => null)) as {
          error?: string;
          fieldErrors?: Record<string, string>;
        } | null;
        if (errBody?.fieldErrors) {
          setFieldErrors(errBody.fieldErrors);
        }
        setGlobalError(
          errBody?.error ?? `Request failed with status ${response.status}.`
        );
        return;
      }

      if (!response.body) {
        setGlobalError("No response stream received from server.");
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const rawEvents = buffer.split("\n\n");
        buffer = rawEvents.pop() ?? "";

        for (const chunk of rawEvents) {
          const lines = chunk.split("\n");
          let eventName = "message";
          let dataStr = "";

          for (const line of lines) {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataStr += line.slice(5).trim();
            }
          }

          if (!dataStr) continue;
          const parsedData = JSON.parse(dataStr);

          if (eventName === "meta") {
            const meta = parsedData as {
              mode?: ExecutionMode;
              fallbackReason?: string;
            };
            if (meta.mode) setExecutionMode(meta.mode);
            if (meta.fallbackReason) setFallbackReason(meta.fallbackReason);
          } else if (eventName === "trace") {
            setTrace((prev) => [...prev, parsedData as TraceEvent]);
          } else if (eventName === "result") {
            const finalResult = parsedData as OrchestratorResult;
            setResult(finalResult);
            if (finalResult.mode) setExecutionMode(finalResult.mode);
            if (finalResult.fallbackReason) {
              setFallbackReason(finalResult.fallbackReason);
            }
          } else if (eventName === "error") {
            const errorMsg =
              (parsedData as { error?: string }).error ??
              "AI service unavailable. Please try again.";
            setGlobalError(errorMsg);
            setTrace((prev) => [
              ...prev,
              {
                id: `trace-err-${Date.now()}`,
                timestamp: new Date().toISOString(),
                agent: "Orchestrator",
                task: "all",
                round: 0,
                status: "error",
                message: errorMsg,
              },
            ]);
          }
        }
      }
    } catch {
      setGlobalError(
        "AI service unavailable. Network error while communicating with the planner."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePlan = () => {
    if (!result) return;
    saveEventPlan({
      id: `plan-${Date.now()}`,
      createdAt: new Date().toISOString(),
      eventType: submittedMeta.eventType,
      location: submittedMeta.location,
      date: submittedMeta.date,
      budget: submittedMeta.budget,
      guests: submittedMeta.guests,
      preferences: submittedMeta.preferences,
      mode: result.mode,
      result,
    });
    setIsSaved(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        executionMode={executionMode ?? "live"}
        fallbackReason={fallbackReason}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        <div className="no-print">
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Multi-Agent Event Planner
          </h1>
          <p className="mt-1 text-sm text-purple-200">
            Plan any event anywhere in the world. Watch Mastermind, Workhorse,
            and Devil&apos;s Advocate build and verify your plan live.
          </p>
        </div>

        {globalError && (
          <div
            role="alert"
            className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-100"
          >
            <div className="flex items-center gap-2">
              <AlertCircle
                className="h-4 w-4 shrink-0 text-rose-300"
                aria-hidden="true"
              />
              <span>{globalError}</span>
            </div>
            <button
              type="button"
              onClick={executePlanRequest}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300/40 bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        <div className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <EventForm
              values={values}
              fieldErrors={fieldErrors}
              isLoading={isLoading}
              onChange={setValues}
              onSubmit={(e) => {
                e.preventDefault();
                executePlanRequest();
              }}
              onTryExample={handleTryExample}
            />
          </div>

          <div className="lg:col-span-7">
            <AgentActivityPanel trace={trace} isLoading={isLoading} />
          </div>
        </div>

        {isLoading && !result && <ResultsSkeleton />}

        {result && (
          <PlanResults
            result={result}
            totalBudget={submittedMeta.budget}
            guests={submittedMeta.guests}
            eventDate={submittedMeta.date}
            eventType={submittedMeta.eventType}
            location={submittedMeta.location}
            onSavePlan={handleSavePlan}
            isSaved={isSaved}
          />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

export default function PlannerPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#14081F] p-8 text-center text-purple-200">
            Loading planner...
          </div>
        }
      >
        <PlannerContent />
      </Suspense>
    </MotionConfig>
  );
}
