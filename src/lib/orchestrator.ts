import { runDevilsAdvocate } from "@/agents/devilsAdvocate";
import { runMastermind } from "@/agents/mastermind";
import {
  runBudgetTask,
  runChecklistTask,
  runRecommendationsTask,
  runScheduleTask,
} from "@/agents/workhorse";
import { LLMProvider } from "@/lib/llm";
import {
  BudgetTaskOutput,
  ChecklistTaskOutput,
  OrchestratorResult,
  PlanOutput,
  PlanRequest,
  RecommendationsTaskOutput,
  ScheduleTaskOutput,
  TraceEvent,
  getTodayIsoDate,
} from "@/lib/schemas";

export const MAX_REVISION_ROUNDS = 3;

export interface OrchestratorOptions {
  llm: LLMProvider;
  referenceDate?: string;
  maxRevisions?: number;
  onTrace?: (event: TraceEvent) => void;
}

export async function orchestrateEventPlan(
  request: PlanRequest,
  options: OrchestratorOptions
): Promise<OrchestratorResult> {
  const {
    llm,
    referenceDate = getTodayIsoDate(),
    maxRevisions = MAX_REVISION_ROUNDS,
    onTrace,
  } = options;

  const trace: TraceEvent[] = [];
  let seq = 0;

  const emit = (
    event: Omit<TraceEvent, "id" | "timestamp">
  ): TraceEvent => {
    seq += 1;
    const full: TraceEvent = {
      ...event,
      id: `trace-${seq}`,
      timestamp: new Date().toISOString(),
    };
    trace.push(full);
    onTrace?.(full);
    return full;
  };

  emit({
    agent: "Orchestrator",
    task: "all",
    round: 0,
    status: "started",
    message:
      llm.getMode?.() === "offline"
        ? "Running in Offline Smart Mode (deterministic planner active)."
        : "Running in Live AI mode (Google Gemini).",
    details: llm.getFallbackReason?.(),
  });

  // --- Stage 1: Mastermind ---
  emit({
    agent: "Mastermind",
    task: "all",
    round: 0,
    status: "started",
    message: `Classifying "${request.eventType}" in ${request.location} for ${request.guests} guests (${request.budget.toLocaleString("en-IN")} budget).`,
  });

  const mastermindPlan = await runMastermind(llm, request, referenceDate);

  emit({
    agent: "Mastermind",
    task: "all",
    round: 0,
    status: "completed",
    message: `Classified as "${mastermindPlan.eventClassification.category}". Assigned 4 parallel Workhorse tasks.`,
    details: mastermindPlan.strategySummary,
  });

  // --- Stage 2 & 3: Workhorse (4 parallel tasks) + Devil's Advocate loop ---
  let currentFeedback: {
    schedule?: string;
    budget?: string;
    checklist?: string;
    recommendations?: string;
  } = {};

  let currentPlan: PlanOutput | null = null;
  let approved = false;
  let revisions = 0;
  let lastIssues: string[] = [];

  for (let round = 0; round <= maxRevisions; round++) {
    const isRevision = round > 0;

    const hasSpecificFeedback =
      Boolean(currentFeedback.schedule) ||
      Boolean(currentFeedback.budget) ||
      Boolean(currentFeedback.checklist) ||
      Boolean(currentFeedback.recommendations);

    const runSchedule =
      !isRevision || !hasSpecificFeedback || Boolean(currentFeedback.schedule);
    const runBudget =
      !isRevision || !hasSpecificFeedback || Boolean(currentFeedback.budget);
    const runChecklist =
      !isRevision || !hasSpecificFeedback || Boolean(currentFeedback.checklist);
    const runRecommendations =
      !isRevision ||
      !hasSpecificFeedback ||
      Boolean(currentFeedback.recommendations);

    const activeTaskNames = [
      runSchedule ? "schedule" : null,
      runBudget ? "budget" : null,
      runChecklist ? "checklist" : null,
      runRecommendations ? "recommendations" : null,
    ].filter(Boolean) as Array<
      "schedule" | "budget" | "checklist" | "recommendations"
    >;

    emit({
      agent: "Workhorse",
      task: "all",
      round,
      status: isRevision ? "retry" : "started",
      message: isRevision
        ? `Revision round ${round}/${maxRevisions}: updating ${activeTaskNames.join(", ")} based on Devil's Advocate feedback.`
        : "Executing Schedule, Budget, Checklist, and Recommendations tasks in parallel.",
    });

    const prevPlan: PlanOutput | null = currentPlan;

    const [scheduleRes, budgetRes, checklistRes, recommendationsRes]: [
      ScheduleTaskOutput,
      BudgetTaskOutput,
      ChecklistTaskOutput,
      RecommendationsTaskOutput,
    ] = await Promise.all([
      runSchedule
        ? runScheduleTask(
            llm,
            request,
            mastermindPlan.tasks.schedule,
            mastermindPlan.eventClassification,
            currentFeedback.schedule
          ).then((res) => {
            emit({
              agent: "Workhorse",
              task: "schedule",
              round,
              status: "completed",
              message: `Generated ${res.schedule.length} schedule blocks.`,
            });
            return res;
          })
        : Promise.resolve({ schedule: prevPlan!.schedule }),

      runBudget
        ? runBudgetTask(
            llm,
            request,
            mastermindPlan.tasks.budget,
            mastermindPlan.eventClassification,
            currentFeedback.budget
          ).then((res) => {
            emit({
              agent: "Workhorse",
              task: "budget",
              round,
              status: "completed",
              message: `Allocated budget across ${res.budget.length} categories.`,
            });
            return res;
          })
        : Promise.resolve({ budget: prevPlan!.budget }),

      runChecklist
        ? runChecklistTask(
            llm,
            request,
            mastermindPlan.tasks.checklist,
            referenceDate,
            mastermindPlan.eventClassification,
            currentFeedback.checklist
          ).then((res) => {
            emit({
              agent: "Workhorse",
              task: "checklist",
              round,
              status: "completed",
              message: `Prepared ${res.checklist.length} checklist action items.`,
            });
            return res;
          })
        : Promise.resolve({ checklist: prevPlan!.checklist }),

      runRecommendations
        ? runRecommendationsTask(
            llm,
            request,
            mastermindPlan.tasks.recommendations,
            mastermindPlan.eventClassification,
            currentFeedback.recommendations
          ).then((res) => {
            emit({
              agent: "Workhorse",
              task: "recommendations",
              round,
              status: "completed",
              message: `Curated ${res.recommendations.length} recommendation categories for ${request.location}.`,
            });
            return res;
          })
        : Promise.resolve({ recommendations: prevPlan!.recommendations }),
    ]);

    currentPlan = {
      schedule: scheduleRes.schedule,
      budget: budgetRes.budget,
      checklist: checklistRes.checklist,
      recommendations: recommendationsRes.recommendations,
    };

    // --- Stage 3: Devil's Advocate Audit ---
    emit({
      agent: "Devil's Advocate",
      task: "all",
      round,
      status: "started",
      message: `Auditing round ${round} output (deterministic rules + recommendations + LLM critique).`,
    });

    const audit = await runDevilsAdvocate(
      llm,
      request,
      currentPlan,
      referenceDate,
      mastermindPlan.eventClassification
    );

    if (audit.approved) {
      approved = true;
      revisions = round;
      emit({
        agent: "Devil's Advocate",
        task: "all",
        round,
        status: "approved",
        message: "Plan approved! All deterministic checks, recommendations, and critiques passed.",
        details: audit.summary,
      });
      break;
    }

    lastIssues = audit.issues;
    revisions = round;
    emit({
      agent: "Devil's Advocate",
      task: "all",
      round,
      status: "rejected",
      message:
        round < maxRevisions
          ? `Rejected round ${round} (${audit.issues.length} issue${audit.issues.length === 1 ? "" : "s"}). Sending specific feedback to Workhorse.`
          : `Rejected on final revision round ${round}/${maxRevisions}. Returning best-effort plan with warnings.`,
      issues: audit.issues,
      details: audit.summary,
    });

    const fallbackNote =
      audit.issues.length > 0 ? audit.issues.join(" ") : audit.summary;

    currentFeedback = {
      schedule: audit.taskFeedback.schedule,
      budget: audit.taskFeedback.budget,
      checklist: audit.taskFeedback.checklist,
      recommendations: audit.taskFeedback.recommendations,
    };

    if (
      !currentFeedback.schedule &&
      !currentFeedback.budget &&
      !currentFeedback.checklist &&
      !currentFeedback.recommendations
    ) {
      currentFeedback = {
        schedule: fallbackNote,
        budget: fallbackNote,
        checklist: fallbackNote,
        recommendations: fallbackNote,
      };
    }
  }

  const finalMode = llm.getMode?.() ?? "live";
  const fallbackReason = llm.getFallbackReason?.();

  emit({
    agent: "Orchestrator",
    task: "all",
    round: revisions,
    status: approved ? "approved" : "completed",
    message: approved
      ? `Completed in ${revisions} revision round${revisions === 1 ? "" : "s"} (${finalMode === "offline" ? "Offline Smart Mode" : "Live AI"}).`
      : `Completed after max ${maxRevisions} revision rounds with ${lastIssues.length} unresolved warning(s).`,
  });

  return {
    plan: currentPlan!,
    classification: mastermindPlan.eventClassification,
    trace,
    approved,
    revisions,
    warnings: approved ? [] : lastIssues,
    mode: finalMode,
    fallbackReason,
  };
}
