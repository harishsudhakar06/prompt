import { getTamilNaduGroundingContext } from "@/data/tamilnadu";
import { LLMProvider } from "@/lib/llm";
import {
  BudgetTaskOutput,
  BudgetTaskOutputSchema,
  ChecklistTaskOutput,
  ChecklistTaskOutputSchema,
  EventClassification,
  MastermindPlan,
  PlanRequest,
  RECOMMENDATION_CATEGORIES,
  RecommendationsTaskOutput,
  RecommendationsTaskOutputSchema,
  ScheduleTaskOutput,
  ScheduleTaskOutputSchema,
  getTodayIsoDate,
} from "@/lib/schemas";

const SCHEDULE_SYSTEM_PROMPT = `You are Workhorse (Schedule Specialist).
Produce a realistic, chronological, non-overlapping day-of-event schedule tailored to the event type, location, and preferences.
Rules:
- Use 24-hour "HH:MM" format for startTime and endTime.
- Every item must have endTime strictly after startTime.
- No two items may overlap in time.
- Return 5 to 10 well-paced blocks.
- Respond ONLY with valid JSON:
{
  "schedule": [
    {
      "id": "sch-1",
      "title": "string",
      "startTime": "09:00",
      "endTime": "10:00",
      "owner": "string",
      "description": "string"
    }
  ]
}`;

const BUDGET_SYSTEM_PROMPT = `You are Workhorse (Budget Specialist).
Produce a practical budget breakdown tailored to the event type, location, preferences, and guest count.
Rules:
- Align categories with the event's recommendation categories (e.g., Venue, Catering, Decoration, Photography/Videography, Entertainment/Music, Transport/Accommodation, Gifts/Return gifts, Shopping/Malls).
- Percentages MUST sum to exactly 100.
- Amounts MUST sum to the exact total budget, and each amount must equal (percentage / 100) * totalBudget.
- Respond ONLY with valid JSON:
{
  "budget": [
    {
      "category": "string",
      "percentage": 40,
      "amount": 80000,
      "notes": "string"
    }
  ]
}`;

const CHECKLIST_SYSTEM_PROMPT = `You are Workhorse (Checklist Specialist).
Produce a comprehensive preparation checklist leading up to and including the event date.
Rules:
- Include 6 to 12 actionable tasks tailored to the event's cultural context and preferences.
- Every dueDate MUST be in "YYYY-MM-DD" format.
- Every dueDate MUST be >= today's date AND <= the event date.
- priority MUST be one of "High", "Medium", or "Low".
- Respond ONLY with valid JSON:
{
  "checklist": [
    {
      "id": "chk-1",
      "task": "string",
      "category": "string",
      "dueDate": "YYYY-MM-DD",
      "priority": "High"
    }
  ]
}`;

const RECOMMENDATIONS_SYSTEM_PROMPT = `You are Workhorse (Local Recommendations Specialist).
Provide practical vendor, venue, catering, shopping/mall, and service recommendations tailored to the target location and event budget.
STRICT RULES:
- Valid categories are ONLY: ${RECOMMENDATION_CATEGORIES.join(", ")}.
- Always include at least "Venue", "Catering", and other categories relevant to the event (such as "Decoration", "Photography/Videography", "Shopping/Malls", "Gifts/Return gifts", "Entertainment/Music", "Transport/Accommodation").
- Give 2 to 3 suggestions per category.
- Prefer real well-known venues, malls, markets, or chains in the target location. If unsure of a specific business name, suggest a clear descriptive TYPE + neighborhood (e.g. "AC Kalyana Mandapam in Anna Nagar").
- NEVER fabricate URLs, domains, phone numbers, or star ratings anywhere in any field.
- Keep estimatedCostMin <= estimatedCostMax and ensure estimatedCostMin does NOT exceed (suggestedBudgetShare / 100) * totalBudget.
- Use "INR" for Indian locations or the appropriate local currency code otherwise.
- Respond ONLY with valid JSON:
{
  "recommendations": [
    {
      "category": "Venue",
      "suggestions": [
        {
          "name": "string",
          "type": "string",
          "whyItFits": "string",
          "estimatedCostMin": 40000,
          "estimatedCostMax": 60000,
          "currency": "INR",
          "suggestedBudgetShare": 30,
          "bookingTip": "string"
        }
      ]
    }
  ]
}`;

export async function runScheduleTask(
  llm: LLMProvider,
  request: PlanRequest,
  assignment: MastermindPlan["tasks"]["schedule"],
  classification?: EventClassification,
  feedback?: string
): Promise<ScheduleTaskOutput> {
  const userPrompt = [
    `Event Type: ${request.eventType}`,
    `Location: ${request.location}`,
    `Preferences: ${request.preferences.join(", ") || "Standard"}`,
    `Event Date: ${request.date}`,
    `Guests: ${request.guests}`,
    classification ? `Cultural Context: ${classification.culturalContext}` : "",
    `Objective: ${assignment.objective}`,
    `Constraints: ${assignment.constraints.join("; ")}`,
    feedback
      ? `\nREVISION FEEDBACK FROM DEVIL'S ADVOCATE (MUST FIX):\n${feedback}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return llm.generateJSON(
    {
      systemPrompt: SCHEDULE_SYSTEM_PROMPT,
      userPrompt,
      temperature: feedback ? 0.2 : 0.35,
    },
    ScheduleTaskOutputSchema
  );
}

export async function runBudgetTask(
  llm: LLMProvider,
  request: PlanRequest,
  assignment: MastermindPlan["tasks"]["budget"],
  classification?: EventClassification,
  feedback?: string
): Promise<BudgetTaskOutput> {
  const userPrompt = [
    `Event Type: ${request.eventType}`,
    `Location: ${request.location}`,
    `Preferences: ${request.preferences.join(", ") || "Standard"}`,
    `Total Budget: ${request.budget} (approx ${Math.round(request.budget / request.guests)} per guest)`,
    `Guests: ${request.guests}`,
    classification
      ? `Key Needs to Cover: ${classification.keyNeeds.join(", ")}`
      : "",
    `Objective: ${assignment.objective}`,
    `Constraints: ${assignment.constraints.join("; ")}`,
    `Verify mathematically that sum(percentage) === 100 and sum(amount) === ${request.budget}.`,
    feedback
      ? `\nREVISION FEEDBACK FROM DEVIL'S ADVOCATE (MUST FIX):\n${feedback}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return llm.generateJSON(
    {
      systemPrompt: BUDGET_SYSTEM_PROMPT,
      userPrompt,
      temperature: feedback ? 0.15 : 0.3,
    },
    BudgetTaskOutputSchema
  );
}

export async function runChecklistTask(
  llm: LLMProvider,
  request: PlanRequest,
  assignment: MastermindPlan["tasks"]["checklist"],
  referenceDate: string = getTodayIsoDate(),
  classification?: EventClassification,
  feedback?: string
): Promise<ChecklistTaskOutput> {
  const userPrompt = [
    `Event Type: ${request.eventType}`,
    `Location: ${request.location}`,
    `Preferences: ${request.preferences.join(", ") || "Standard"}`,
    `Today's Date: ${referenceDate}`,
    `Event Date: ${request.date}`,
    `Guests: ${request.guests}`,
    `Total Budget: ${request.budget}`,
    classification ? `Cultural Context: ${classification.culturalContext}` : "",
    `Objective: ${assignment.objective}`,
    `Constraints: ${assignment.constraints.join("; ")}`,
    `All dueDate values MUST satisfy ${referenceDate} <= dueDate <= ${request.date}.`,
    feedback
      ? `\nREVISION FEEDBACK FROM DEVIL'S ADVOCATE (MUST FIX):\n${feedback}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return llm.generateJSON(
    {
      systemPrompt: CHECKLIST_SYSTEM_PROMPT,
      userPrompt,
      temperature: feedback ? 0.2 : 0.35,
    },
    ChecklistTaskOutputSchema
  );
}

export async function runRecommendationsTask(
  llm: LLMProvider,
  request: PlanRequest,
  assignment: MastermindPlan["tasks"]["recommendations"],
  classification?: EventClassification,
  feedback?: string
): Promise<RecommendationsTaskOutput> {
  const tnContext = getTamilNaduGroundingContext(request.location);

  const userPrompt = [
    `Event Type: ${request.eventType}`,
    `Target Location (MUST match): ${request.location}`,
    `Preferences: ${request.preferences.join(", ") || "Standard"}`,
    `Guests: ${request.guests}`,
    `Total Budget: ${request.budget}`,
    classification
      ? `Event Category: ${classification.category}; Cultural Context: ${classification.culturalContext}; Key Needs: ${classification.keyNeeds.join(", ")}`
      : "",
    `Objective: ${assignment.objective}`,
    `Constraints: ${assignment.constraints.join("; ")}`,
    tnContext ? `\n${tnContext}` : "",
    feedback
      ? `\nREVISION FEEDBACK FROM DEVIL'S ADVOCATE (MUST FIX):\n${feedback}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  return llm.generateJSON(
    {
      systemPrompt: RECOMMENDATIONS_SYSTEM_PROMPT,
      userPrompt,
      temperature: feedback ? 0.2 : 0.35,
    },
    RecommendationsTaskOutputSchema
  );
}
