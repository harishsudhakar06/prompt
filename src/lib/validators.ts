import { TAMIL_NADU_CITIES } from "@/data/tamilnadu";
import {
  BudgetItem,
  ChecklistItem,
  EventClassification,
  PlanOutput,
  PlanOutputSchema,
  PlanRequest,
  RecommendationCategoryGroup,
  ScheduleItem,
  getTodayIsoDate,
  isValidIsoDate,
} from "./schemas";

export interface ValidationResult {
  valid: boolean;
  issues: string[];
}

export interface DeterministicAuditResult extends ValidationResult {
  taskFeedback: {
    schedule?: string;
    budget?: string;
    checklist?: string;
    recommendations?: string;
  };
}

export const GENERIC_PER_GUEST_BOUNDS = { minInr: 150, maxInr: 200_000 };

const KEYWORD_BUDGET_BOUNDS: Array<{
  keywords: string[];
  minInr: number;
  maxInr: number;
}> = [
  { keywords: ["wedding", "kalyanam", "marriage"], minInr: 500, maxInr: 250_000 },
  { keywords: ["engagement", "reception"], minInr: 350, maxInr: 200_000 },
  { keywords: ["conference", "summit", "corporate", "offsite"], minInr: 400, maxInr: 150_000 },
  { keywords: ["product launch", "launch"], minInr: 500, maxInr: 200_000 },
  { keywords: ["music festival", "concert", "festival"], minInr: 250, maxInr: 150_000 },
  { keywords: ["birthday", "anniversary", "baby shower", "naming", "housewarming"], minInr: 200, maxInr: 120_000 },
  { keywords: ["pongal", "diwali", "fest", "hackathon", "workshop"], minInr: 150, maxInr: 75_000 },
];

export function resolvePerGuestBounds(eventType: string): {
  minInr: number;
  maxInr: number;
} {
  const lower = eventType.toLowerCase();
  for (const entry of KEYWORD_BUDGET_BOUNDS) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return { minInr: entry.minInr, maxInr: entry.maxInr };
    }
  }
  return GENERIC_PER_GUEST_BOUNDS;
}

export function parseTimeToMinutes(timeStr: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function validateBudgetSplit(
  items: BudgetItem[],
  totalBudget: number
): ValidationResult {
  const issues: string[] = [];

  if (items.length === 0) {
    return { valid: false, issues: ["Budget breakdown cannot be empty."] };
  }

  let percentageSum = 0;
  let amountSum = 0;

  for (const item of items) {
    if (!Number.isFinite(item.percentage) || item.percentage < 0) {
      issues.push(
        `Budget category "${item.category}" has an invalid percentage (${item.percentage}).`
      );
    }
    if (!Number.isFinite(item.amount) || item.amount < 0) {
      issues.push(
        `Budget category "${item.category}" has an invalid amount (${item.amount}).`
      );
    }

    const expectedAmount = (item.percentage / 100) * totalBudget;
    const tolerance = Math.max(2, totalBudget * 0.005);
    if (Math.abs(item.amount - expectedAmount) > tolerance) {
      issues.push(
        `Budget category "${item.category}" amount (${item.amount}) does not match ${item.percentage}% of ${totalBudget} (expected ~${Math.round(expectedAmount)}).`
      );
    }

    percentageSum += item.percentage;
    amountSum += item.amount;
  }

  if (Math.abs(percentageSum - 100) > 0.05) {
    issues.push(
      `Budget percentages sum to ${percentageSum.toFixed(2)}%, but must sum to 100%.`
    );
  }

  if (Math.abs(amountSum - totalBudget) > 1) {
    issues.push(
      `Budget amounts sum to ${amountSum.toFixed(2)}, but must equal total budget ${totalBudget}.`
    );
  }

  return { valid: issues.length === 0, issues };
}

export function validateSchedule(items: ScheduleItem[]): ValidationResult {
  const issues: string[] = [];

  if (items.length === 0) {
    return { valid: false, issues: ["Event schedule cannot be empty."] };
  }

  const parsed: Array<{
    item: ScheduleItem;
    start: number;
    end: number;
  }> = [];

  for (const item of items) {
    const start = parseTimeToMinutes(item.startTime);
    const end = parseTimeToMinutes(item.endTime);

    if (start === null) {
      issues.push(
        `Schedule item "${item.title}" has invalid startTime "${item.startTime}". Expected HH:MM (24h).`
      );
      continue;
    }
    if (end === null) {
      issues.push(
        `Schedule item "${item.title}" has invalid endTime "${item.endTime}". Expected HH:MM (24h).`
      );
      continue;
    }
    if (end <= start) {
      issues.push(
        `Schedule item "${item.title}" ends at ${item.endTime} which is not after startTime ${item.startTime}.`
      );
      continue;
    }

    parsed.push({ item, start, end });
  }

  const sorted = [...parsed].sort((a, b) => a.start - b.start);
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (prev.end > curr.start) {
      issues.push(
        `Schedule overlap detected: "${prev.item.title}" (${prev.item.startTime}-${prev.item.endTime}) overlaps with "${curr.item.title}" (${curr.item.startTime}-${curr.item.endTime}).`
      );
    }
  }

  return { valid: issues.length === 0, issues };
}

export function validateChecklist(
  items: ChecklistItem[],
  eventDate: string,
  referenceDate?: string
): ValidationResult {
  const issues: string[] = [];
  const today = referenceDate ?? getTodayIsoDate();

  if (items.length === 0) {
    return { valid: false, issues: ["Checklist cannot be empty."] };
  }

  if (!isValidIsoDate(eventDate)) {
    return { valid: false, issues: [`Invalid event date "${eventDate}".`] };
  }

  for (const item of items) {
    if (!isValidIsoDate(item.dueDate)) {
      issues.push(
        `Checklist item "${item.task}" has invalid dueDate "${item.dueDate}". Expected YYYY-MM-DD.`
      );
      continue;
    }
    if (item.dueDate < today) {
      issues.push(
        `Checklist item "${item.task}" dueDate (${item.dueDate}) is in the past (before ${today}).`
      );
    }
    if (item.dueDate > eventDate) {
      issues.push(
        `Checklist item "${item.task}" dueDate (${item.dueDate}) is after the event date (${eventDate}).`
      );
    }
  }

  return { valid: issues.length === 0, issues };
}

export function validatePerGuestBudget(
  eventType: string,
  totalBudget: number,
  guests: number
): ValidationResult & { perGuestInr: number } {
  const issues: string[] = [];
  const perGuestInr = guests > 0 ? totalBudget / guests : 0;
  const bounds = resolvePerGuestBounds(eventType);

  if (!Number.isFinite(perGuestInr) || perGuestInr <= 0) {
    issues.push("Per-guest budget must be positive.");
    return { valid: false, issues, perGuestInr: 0 };
  }

  if (perGuestInr < bounds.minInr) {
    issues.push(
      `Per-guest budget of ₹${perGuestInr.toFixed(2)} is unrealistically low for "${eventType}" (minimum recommended: ₹${bounds.minInr}/guest).`
    );
  }

  if (perGuestInr > bounds.maxInr) {
    issues.push(
      `Per-guest budget of ₹${perGuestInr.toFixed(2)} exceeds realistic bounds for "${eventType}" (maximum threshold: ₹${bounds.maxInr}/guest).`
    );
  }

  return { valid: issues.length === 0, issues, perGuestInr };
}

const URL_PATTERN = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|org|net|co)\b)/i;
const PHONE_PATTERN = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?\d{3,5}[\s-]?\d{3,5}|\b\d{10}\b)/;

const MAJOR_COMPETING_CITIES = [
  ...TAMIL_NADU_CITIES,
  "Mumbai",
  "Delhi",
  "New Delhi",
  "Bengaluru",
  "Bangalore",
  "Hyderabad",
  "Kolkata",
  "Pune",
  "Kochi",
  "Jaipur",
  "London",
  "New York",
  "Singapore",
  "Dubai",
];

/**
 * Validates AI-generated vendor/venue recommendations for:
 * 1. Fabricated URLs or phone numbers
 * 2. Cost estimate exceeding allocated budget share
 * 3. Missing core categories needed by the event
 * 4. Location mismatch (naming a competing city outside the requested location)
 */
export function validateRecommendations(
  groups: RecommendationCategoryGroup[],
  totalBudget: number,
  location: string,
  classification?: EventClassification
): ValidationResult {
  const issues: string[] = [];

  if (groups.length === 0) {
    return { valid: false, issues: ["Recommendations cannot be empty."] };
  }

  const locationLower = location.toLowerCase();
  const competingCities = MAJOR_COMPETING_CITIES.filter(
    (city) => !locationLower.includes(city.toLowerCase())
  );

  // Check core required categories (Venue & Catering are essential for almost all events)
  const presentCategories = new Set(groups.map((g) => g.category));
  if (!presentCategories.has("Venue")) {
    issues.push('Recommendations are missing the essential "Venue" category.');
  }
  if (!presentCategories.has("Catering")) {
    issues.push(
      'Recommendations are missing the essential "Catering" category.'
    );
  }

  if (classification) {
    const needsText = classification.keyNeeds.join(" ").toLowerCase();
    if (
      (needsText.includes("decor") || needsText.includes("floral")) &&
      !presentCategories.has("Decoration")
    ) {
      issues.push(
        'Recommendations are missing "Decoration" required by the event classification.'
      );
    }
    if (
      (needsText.includes("photo") || needsText.includes("video")) &&
      !presentCategories.has("Photography/Videography")
    ) {
      issues.push(
        'Recommendations are missing "Photography/Videography" required by the event classification.'
      );
    }
  }

  for (const group of groups) {
    for (const s of group.suggestions) {
      const combinedText = `${s.name} ${s.type} ${s.whyItFits} ${s.bookingTip}`;

      if (URL_PATTERN.test(combinedText)) {
        issues.push(
          `Recommendation "${s.name}" contains a URL/domain; URLs must never be fabricated.`
        );
      }
      if (PHONE_PATTERN.test(combinedText)) {
        issues.push(
          `Recommendation "${s.name}" contains a phone-number pattern; phone numbers must never be fabricated.`
        );
      }

      if (s.estimatedCostMax < s.estimatedCostMin) {
        issues.push(
          `Recommendation "${s.name}" has estimatedCostMax (${s.estimatedCostMax}) less than estimatedCostMin (${s.estimatedCostMin}).`
        );
      }

      const allocatedShareAmount = (s.suggestedBudgetShare / 100) * totalBudget;
      // Allow a 5% rounding buffer, reject if minimum estimate exceeds its suggested budget share
      if (
        s.suggestedBudgetShare > 0 &&
        s.estimatedCostMin > allocatedShareAmount * 1.05
      ) {
        issues.push(
          `Recommendation "${s.name}" minimum cost (${s.estimatedCostMin}) exceeds its ${s.suggestedBudgetShare}% budget share (${Math.round(allocatedShareAmount)}).`
        );
      }

      // Check location mismatch against competing major cities
      const nameAndType = `${s.name} ${s.type}`.toLowerCase();
      for (const foreignCity of competingCities) {
        const regex = new RegExp(`\\b${foreignCity.toLowerCase()}\\b`, "i");
        if (regex.test(nameAndType)) {
          issues.push(
            `Recommendation "${s.name}" references "${foreignCity}", which does not match target location "${location}".`
          );
          break;
        }
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

export function validatePlanDeterministically(
  rawPlan: unknown,
  request: PlanRequest,
  referenceDate?: string,
  classification?: EventClassification
): DeterministicAuditResult {
  const parsed = PlanOutputSchema.safeParse(rawPlan);
  if (!parsed.success) {
    const schemaIssues = parsed.error.issues.map(
      (i) => `Schema error at ${i.path.join(".") || "root"}: ${i.message}`
    );
    return {
      valid: false,
      issues: schemaIssues,
      taskFeedback: {
        schedule: "Ensure schedule JSON matches the required schema.",
        budget: "Ensure budget JSON matches the required schema.",
        checklist: "Ensure checklist JSON matches the required schema.",
        recommendations:
          "Ensure recommendations JSON matches the required schema.",
      },
    };
  }

  const plan: PlanOutput = parsed.data;
  const scheduleRes = validateSchedule(plan.schedule);
  const budgetRes = validateBudgetSplit(plan.budget, request.budget);
  const perGuestRes = validatePerGuestBudget(
    request.eventType,
    request.budget,
    request.guests
  );
  const checklistRes = validateChecklist(
    plan.checklist,
    request.date,
    referenceDate
  );
  const recRes = validateRecommendations(
    plan.recommendations,
    request.budget,
    request.location,
    classification
  );

  const budgetIssues = [...budgetRes.issues, ...perGuestRes.issues];
  const allIssues = [
    ...scheduleRes.issues,
    ...budgetIssues,
    ...checklistRes.issues,
    ...recRes.issues,
  ];

  const taskFeedback: DeterministicAuditResult["taskFeedback"] = {};
  if (scheduleRes.issues.length > 0) {
    taskFeedback.schedule = scheduleRes.issues.join(" ");
  }
  if (budgetIssues.length > 0) {
    taskFeedback.budget = budgetIssues.join(" ");
  }
  if (checklistRes.issues.length > 0) {
    taskFeedback.checklist = checklistRes.issues.join(" ");
  }
  if (recRes.issues.length > 0) {
    taskFeedback.recommendations = recRes.issues.join(" ");
  }

  return {
    valid: allIssues.length === 0,
    issues: allIssues,
    taskFeedback,
  };
}
