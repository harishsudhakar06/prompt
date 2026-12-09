import { z } from "zod";

export const EVENT_SUGGESTIONS = [
  "Wedding",
  "Birthday",
  "Pongal/Diwali celebration",
  "Corporate offsite",
  "Conference",
  "Baby shower",
  "Engagement",
  "Housewarming",
  "Product launch",
  "College fest",
  "Naming ceremony",
] as const;

export const PREFERENCE_SUGGESTIONS = [
  "Veg only",
  "Outdoor",
  "Traditional",
  "Budget-friendly",
  "Luxury",
] as const;

export const RECOMMENDATION_CATEGORIES = [
  "Venue",
  "Catering",
  "Decoration",
  "Photography/Videography",
  "Entertainment/Music",
  "Transport/Accommodation",
  "Gifts/Return gifts",
  "Shopping/Malls",
  "Other relevant",
] as const;

export type RecommendationCategory =
  (typeof RECOMMENDATION_CATEGORIES)[number];

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_24H_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) return false;
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createPlanRequestSchema(referenceDate?: string) {
  const today = referenceDate ?? getTodayIsoDate();

  return z.object({
    eventType: z
      .string({ required_error: "Event type is required" })
      .trim()
      .min(2, "Event type must be at least 2 characters")
      .max(80, "Event type cannot exceed 80 characters"),
    location: z
      .string()
      .trim()
      .min(2, "Location must be at least 2 characters")
      .max(120, "Location cannot exceed 120 characters")
      .default("Chennai, Tamil Nadu, India"),
    preferences: z
      .array(z.string().trim().min(1).max(40))
      .max(10)
      .optional()
      .default([]),
    date: z
      .string({ required_error: "Event date is required" })
      .refine(isValidIsoDate, {
        message: "Event date must be a valid date in YYYY-MM-DD format",
      })
      .refine((val) => val >= today, {
        message: "Event date cannot be in the past",
      }),
    budget: z
      .number({
        required_error: "Budget is required",
        invalid_type_error: "Budget must be a valid number",
      })
      .finite("Budget must be a finite number")
      .positive("Budget must be greater than 0")
      .max(1_000_000_000, "Budget cannot exceed 1,000,000,000"),
    guests: z
      .number({
        required_error: "Number of guests is required",
        invalid_type_error: "Guests must be a valid number",
      })
      .int("Number of guests must be a whole number")
      .min(1, "Number of guests must be at least 1")
      .max(10_000, "Number of guests cannot exceed 10,000"),
  });
}

export const PlanRequestSchema = createPlanRequestSchema();
export type PlanRequest = z.infer<typeof PlanRequestSchema>;
export type PlanRequestInput = z.input<typeof PlanRequestSchema>;

// --- Agent Output Schemas ---

export const EventClassificationSchema = z.object({
  category: z.string().min(2),
  culturalContext: z.string().min(4),
  keyNeeds: z.array(z.string().min(2)).min(2),
});
export type EventClassification = z.infer<typeof EventClassificationSchema>;

export const MastermindPlanSchema = z.object({
  strategySummary: z.string().min(10),
  eventClassification: EventClassificationSchema,
  tasks: z.object({
    schedule: z.object({
      objective: z.string().min(5),
      constraints: z.array(z.string().min(3)).min(1),
    }),
    budget: z.object({
      objective: z.string().min(5),
      constraints: z.array(z.string().min(3)).min(1),
    }),
    checklist: z.object({
      objective: z.string().min(5),
      constraints: z.array(z.string().min(3)).min(1),
    }),
    recommendations: z.object({
      objective: z.string().min(5),
      constraints: z.array(z.string().min(3)).min(1),
    }),
  }),
});
export type MastermindPlan = z.infer<typeof MastermindPlanSchema>;

export const ScheduleItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  startTime: z
    .string()
    .regex(TIME_24H_REGEX, "startTime must be HH:MM in 24-hour format"),
  endTime: z
    .string()
    .regex(TIME_24H_REGEX, "endTime must be HH:MM in 24-hour format"),
  owner: z.string().min(2),
  description: z.string().min(3),
});
export type ScheduleItem = z.infer<typeof ScheduleItemSchema>;

export const ScheduleTaskOutputSchema = z.object({
  schedule: z.array(ScheduleItemSchema).min(3),
});
export type ScheduleTaskOutput = z.infer<typeof ScheduleTaskOutputSchema>;

export const BudgetItemSchema = z.object({
  category: z.string().min(2),
  percentage: z.number().min(0).max(100),
  amount: z.number().nonnegative(),
  notes: z.string().min(3),
});
export type BudgetItem = z.infer<typeof BudgetItemSchema>;

export const BudgetTaskOutputSchema = z.object({
  budget: z.array(BudgetItemSchema).min(3),
});
export type BudgetTaskOutput = z.infer<typeof BudgetTaskOutputSchema>;

export const ChecklistItemSchema = z.object({
  id: z.string().min(1),
  task: z.string().min(3),
  category: z.string().min(2),
  dueDate: z.string().refine(isValidIsoDate, {
    message: "dueDate must be a valid YYYY-MM-DD date",
  }),
  priority: z.enum(["High", "Medium", "Low"]),
});
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;

export const ChecklistTaskOutputSchema = z.object({
  checklist: z.array(ChecklistItemSchema).min(4),
});
export type ChecklistTaskOutput = z.infer<typeof ChecklistTaskOutputSchema>;

export const RecommendationSuggestionSchema = z.object({
  name: z.string().min(2),
  type: z.string().min(2),
  whyItFits: z.string().min(5),
  estimatedCostMin: z.number().nonnegative(),
  estimatedCostMax: z.number().nonnegative(),
  currency: z.string().min(2).default("INR"),
  suggestedBudgetShare: z.number().min(0).max(100),
  bookingTip: z.string().min(4),
});
export type RecommendationSuggestion = z.infer<
  typeof RecommendationSuggestionSchema
>;

export const RecommendationCategoryGroupSchema = z.object({
  category: z.enum(RECOMMENDATION_CATEGORIES),
  suggestions: z.array(RecommendationSuggestionSchema).min(1).max(4),
});
export type RecommendationCategoryGroup = z.infer<
  typeof RecommendationCategoryGroupSchema
>;

export const RecommendationsTaskOutputSchema = z.object({
  recommendations: z.array(RecommendationCategoryGroupSchema).min(3),
});
export type RecommendationsTaskOutput = z.infer<
  typeof RecommendationsTaskOutputSchema
>;

export const PlanOutputSchema = z.object({
  schedule: z.array(ScheduleItemSchema).min(3),
  budget: z.array(BudgetItemSchema).min(3),
  checklist: z.array(ChecklistItemSchema).min(4),
  recommendations: z.array(RecommendationCategoryGroupSchema).min(3),
});
export type PlanOutput = z.infer<typeof PlanOutputSchema>;

export const DevilsAdvocateCritiqueSchema = z.object({
  approved: z.boolean(),
  summary: z.string().min(5),
  issues: z.array(z.string()),
  taskFeedback: z.object({
    schedule: z.string().optional(),
    budget: z.string().optional(),
    checklist: z.string().optional(),
    recommendations: z.string().optional(),
  }),
});
export type DevilsAdvocateCritique = z.infer<
  typeof DevilsAdvocateCritiqueSchema
>;

// --- Trace & Final Response Types ---

export type AgentRole =
  | "Mastermind"
  | "Workhorse"
  | "Devil's Advocate"
  | "Orchestrator";

export type TraceStatus =
  | "started"
  | "completed"
  | "approved"
  | "rejected"
  | "retry"
  | "error";

export type TraceTask =
  | "schedule"
  | "budget"
  | "checklist"
  | "recommendations"
  | "all";

export interface TraceEvent {
  id: string;
  timestamp: string;
  agent: AgentRole;
  task?: TraceTask;
  round: number;
  status: TraceStatus;
  message: string;
  issues?: string[];
  details?: string;
}

export type ExecutionMode = "live" | "offline";

export interface OrchestratorResult {
  plan: PlanOutput;
  classification: EventClassification;
  trace: TraceEvent[];
  approved: boolean;
  revisions: number;
  warnings: string[];
  mode?: ExecutionMode;
  fallbackReason?: string;
}
