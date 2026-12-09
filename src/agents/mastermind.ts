import { getTamilNaduGroundingContext } from "@/data/tamilnadu";
import { LLMProvider } from "@/lib/llm";
import {
  MastermindPlan,
  MastermindPlanSchema,
  PlanRequest,
  getTodayIsoDate,
} from "@/lib/schemas";

const SYSTEM_PROMPT = `You are Mastermind, the lead AI event strategist.
First, classify the user's free-text event request (even if unconventional or culturally specific) into:
- category (e.g., "Traditional Ceremony", "Corporate", "Milestone Celebration", "Festival", "Academic / Tech")
- culturalContext (specific regional/cultural customs for the given location, e.g., Tamil Nadu wedding rituals, corporate norms, etc.)
- keyNeeds (3 to 6 essential logistics/categories this event requires, e.g., ["Venue", "Catering", "Decoration", "Photography/Videography", "Shopping/Malls"])

Then break down the plan into four parallel Workhorse tasks:
1. "schedule": Realistic day-of timeline in 24h HH:MM format with zero overlaps.
2. "budget": Budget allocation summing to exactly 100% and the exact total budget, aligned with the event's core categories.
3. "checklist": Preparation checklist with due dates between today and the event date.
4. "recommendations": 2-3 real or type-based suggestions per key category for the target location. Never fabricate URLs, phone numbers, or ratings.

Respond ONLY with valid JSON matching:
{
  "strategySummary": "string",
  "eventClassification": {
    "category": "string",
    "culturalContext": "string",
    "keyNeeds": ["string"]
  },
  "tasks": {
    "schedule": { "objective": "string", "constraints": ["string"] },
    "budget": { "objective": "string", "constraints": ["string"] },
    "checklist": { "objective": "string", "constraints": ["string"] },
    "recommendations": { "objective": "string", "constraints": ["string"] }
  }
}`;

export async function runMastermind(
  llm: LLMProvider,
  request: PlanRequest,
  referenceDate: string = getTodayIsoDate()
): Promise<MastermindPlan> {
  const perGuest = Math.round(request.budget / request.guests);
  const tnContext = getTamilNaduGroundingContext(request.location);

  const userPrompt = [
    `Plan an event with these exact parameters:`,
    `- Event Type (free-text): ${request.eventType}`,
    `- Location: ${request.location}`,
    `- Preferences: ${request.preferences.length > 0 ? request.preferences.join(", ") : "None specified"}`,
    `- Event Date: ${request.date}`,
    `- Today's Date: ${referenceDate}`,
    `- Total Budget: ${request.budget} (approx ${perGuest} per guest)`,
    `- Guests: ${request.guests}`,
    tnContext ? `\n${tnContext}` : "",
    ``,
    `Classify the event and produce clear objectives and constraints for schedule, budget, checklist, and recommendations.`,
  ]
    .filter(Boolean)
    .join("\n");

  return llm.generateJSON(
    {
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.3,
    },
    MastermindPlanSchema
  );
}
