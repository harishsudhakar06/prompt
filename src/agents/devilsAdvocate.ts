import { LLMProvider } from "@/lib/llm";
import {
  DevilsAdvocateCritique,
  DevilsAdvocateCritiqueSchema,
  EventClassification,
  PlanOutput,
  PlanRequest,
  getTodayIsoDate,
} from "@/lib/schemas";
import { validatePlanDeterministically } from "@/lib/validators";

const SYSTEM_PROMPT = `You are Devil's Advocate, an exacting event quality auditor.
Review the proposed schedule, budget, checklist, and vendor/venue recommendations for realism, logical flow, cultural fit for the location, and strict rule compliance.

Deterministic checks are run separately in code and provided to you.
Reject ("approved": false) if ANY deterministic check fails OR if you spot logical flaws:
- Missing core categories needed by the event
- Fabricated URLs, domains, phone numbers, or ratings in recommendations
- Recommendations whose cost estimate exceeds their budget share
- Location mismatch (recommending venues from another city)
- Unrealistic schedule timing or missing essentials for the event type

Respond ONLY with valid JSON matching:
{
  "approved": true | false,
  "summary": "string",
  "issues": ["string"],
  "taskFeedback": {
    "schedule": "optional specific fix instructions",
    "budget": "optional specific fix instructions",
    "checklist": "optional specific fix instructions",
    "recommendations": "optional specific fix instructions"
  }
}`;

export interface DevilsAdvocateResult extends DevilsAdvocateCritique {
  deterministicValid: boolean;
  deterministicIssues: string[];
}

export async function runDevilsAdvocate(
  llm: LLMProvider,
  request: PlanRequest,
  plan: PlanOutput,
  referenceDate: string = getTodayIsoDate(),
  classification?: EventClassification
): Promise<DevilsAdvocateResult> {
  const deterministic = validatePlanDeterministically(
    plan,
    request,
    referenceDate,
    classification
  );

  const userPrompt = [
    `Event Request:`,
    JSON.stringify(request, null, 2),
    classification ? `Classification:\n${JSON.stringify(classification, null, 2)}` : "",
    `Today's Date: ${referenceDate}`,
    ``,
    `Deterministic Audit Result:`,
    deterministic.valid
      ? "PASSED all deterministic checks."
      : `FAILED deterministic checks:\n- ${deterministic.issues.join("\n- ")}`,
    ``,
    `Proposed Plan:`,
    JSON.stringify(plan, null, 2),
    ``,
    `Audit this plan strictly. If deterministic checks failed, you MUST set approved=false.`,
  ]
    .filter(Boolean)
    .join("\n");

  const llmCritique = await llm.generateJSON(
    {
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.2,
    },
    DevilsAdvocateCritiqueSchema
  );

  const mergedIssues = Array.from(
    new Set([...deterministic.issues, ...llmCritique.issues])
  );

  const mergedTaskFeedback: DevilsAdvocateCritique["taskFeedback"] = {
    schedule: combineFeedback(
      deterministic.taskFeedback.schedule,
      llmCritique.taskFeedback.schedule
    ),
    budget: combineFeedback(
      deterministic.taskFeedback.budget,
      llmCritique.taskFeedback.budget
    ),
    checklist: combineFeedback(
      deterministic.taskFeedback.checklist,
      llmCritique.taskFeedback.checklist
    ),
    recommendations: combineFeedback(
      deterministic.taskFeedback.recommendations,
      llmCritique.taskFeedback.recommendations
    ),
  };

  const approved =
    deterministic.valid && llmCritique.approved && mergedIssues.length === 0;

  return {
    approved,
    summary: approved
      ? llmCritique.summary
      : deterministic.valid
        ? llmCritique.summary
        : `Rejected due to ${mergedIssues.length} validation/quality issue(s).`,
    issues: approved ? [] : mergedIssues,
    taskFeedback: approved ? {} : mergedTaskFeedback,
    deterministicValid: deterministic.valid,
    deterministicIssues: deterministic.issues,
  };
}

function combineFeedback(a?: string, b?: string): string | undefined {
  const parts = [a?.trim(), b?.trim()].filter(Boolean) as string[];
  if (parts.length === 0) return undefined;
  return Array.from(new Set(parts)).join(" ");
}
