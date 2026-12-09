import { ZodType, ZodTypeDef } from "zod";
import {
  TAMIL_NADU_SEED,
  detectTamilNaduCity,
  isTamilNaduLocation,
} from "@/data/tamilnadu";
import { LLMGenerateOptions, LLMProvider } from "./llm";
import {
  BudgetItem,
  ChecklistItem,
  EventClassification,
  PlanRequest,
  RecommendationCategoryGroup,
  RecommendationSuggestion,
  ScheduleItem,
  getTodayIsoDate,
} from "./schemas";

interface OfflineArchetype {
  category: string;
  culturalContext: string;
  keyNeeds: string[];
  schedule: Array<Omit<ScheduleItem, "id">>;
  budgetSplit: Array<{ category: string; percentage: number; notes: string }>;
  checklist: Array<{
    task: string;
    category: string;
    daysBefore: number;
    priority: ChecklistItem["priority"];
  }>;
}

function resolveArchetype(request: PlanRequest): OfflineArchetype {
  const lower = request.eventType.toLowerCase();
  const isTn = isTamilNaduLocation(request.location);
  const prefNote =
    request.preferences.length > 0
      ? ` Respecting preferences: ${request.preferences.join(", ")}.`
      : "";

  if (
    lower.includes("wedding") ||
    lower.includes("kalyanam") ||
    lower.includes("engagement")
  ) {
    return {
      category: "Traditional Ceremony & Celebration",
      culturalContext: isTn
        ? `Tamil Nadu ceremonial hospitality in ${request.location} with auspicious muhurtham pacing and banana-leaf virundhu.${prefNote}`
        : `Multi-ritual ceremony and reception hospitality in ${request.location}.${prefNote}`,
      keyNeeds: [
        "Venue",
        "Catering",
        "Decoration",
        "Photography/Videography",
        "Shopping/Malls",
        "Gifts/Return gifts",
      ],
      schedule: [
        {
          title: "Venue Readiness & Floral Setup",
          startTime: "07:00",
          endTime: "08:30",
          owner: "Decor & Mandap Team",
          description: "Stage florals, lighting, audio check, and dining prep.",
        },
        {
          title: "Guest Welcome & Morning Refreshments",
          startTime: "08:30",
          endTime: "09:30",
          owner: "Family Hospitality Desk",
          description: "Traditional welcome, thamboolam prep, and seating.",
        },
        {
          title: "Ceremonial Procession & Rituals",
          startTime: "09:30",
          endTime: "12:00",
          owner: "Officiant & Stage Coordinator",
          description: "Core wedding rituals and candid photography.",
        },
        {
          title: "Festive Feast Dining",
          startTime: "12:00",
          endTime: "14:00",
          owner: "Catering Lead",
          description: "Seated multi-course meal and dessert service.",
        },
        {
          title: "Portraits, Blessings & Send-off",
          startTime: "14:00",
          endTime: "16:00",
          owner: "Photography & Event Lead",
          description: "Group portraits, return gifts, and wrap-up.",
        },
      ],
      budgetSplit: [
        {
          category: "Catering",
          percentage: 38,
          notes: "Welcome drinks, main feast, and dining service",
        },
        {
          category: "Venue",
          percentage: 25,
          notes: "Hall/mandap rental, seating, and power backup",
        },
        {
          category: "Decoration",
          percentage: 14,
          notes: "Stage florals, entrance arch, and lighting",
        },
        {
          category: "Photography/Videography",
          percentage: 10,
          notes: "Candid photo and highlight reel coverage",
        },
        {
          category: "Gifts/Return gifts",
          percentage: 8,
          notes: "Guest return gift bags and ceremonial items",
        },
        {
          category: "Shopping/Malls",
          percentage: 5,
          notes: "Ceremonial apparel accessories and contingency",
        },
      ],
      checklist: [
        {
          task: "Book venue hall and verify backup generator capacity",
          category: "Venue",
          daysBefore: 30,
          priority: "High",
        },
        {
          task: "Finalize catering menu and confirmed plate count",
          category: "Catering",
          daysBefore: 20,
          priority: "High",
        },
        {
          task: "Purchase return gifts and ceremonial apparel",
          category: "Shopping",
          daysBefore: 14,
          priority: "Medium",
        },
        {
          task: "Confirm floral decorator and photographer arrival schedule",
          category: "Vendors",
          daysBefore: 7,
          priority: "High",
        },
        {
          task: "Send final guest RSVP reminders and seating map",
          category: "Guests",
          daysBefore: 3,
          priority: "Medium",
        },
        {
          task: "Prepare vendor settlement envelopes and emergency kit",
          category: "Logistics",
          daysBefore: 1,
          priority: "High",
        },
      ],
    };
  }

  if (
    lower.includes("conference") ||
    lower.includes("corporate") ||
    lower.includes("offsite") ||
    lower.includes("launch") ||
    lower.includes("hackathon") ||
    lower.includes("fest") ||
    lower.includes("workshop")
  ) {
    return {
      category: "Corporate, Tech & Community Gathering",
      culturalContext: `Professional event flow in ${request.location} emphasizing punctual AV transitions, attendee check-in, and quality refreshments.${prefNote}`,
      keyNeeds: [
        "Venue",
        "Catering",
        "Entertainment/Music",
        "Photography/Videography",
        "Transport/Accommodation",
      ],
      schedule: [
        {
          title: "Registration & Welcome Coffee",
          startTime: "08:30",
          endTime: "09:30",
          owner: "Registration Desk",
          description: "Badge pickup, Wi-Fi check, and morning tea/snacks.",
        },
        {
          title: "Opening Keynote & Agenda Briefing",
          startTime: "09:30",
          endTime: "10:45",
          owner: "Program Chair",
          description: "Welcome address and main stage showcase.",
        },
        {
          title: "Interactive Sessions & Breakout",
          startTime: "10:45",
          endTime: "13:00",
          owner: "Track Leads",
          description: "Panels, hands-on demos, and audience Q&A.",
        },
        {
          title: "Networking Lunch",
          startTime: "13:00",
          endTime: "14:15",
          owner: "Catering Lead",
          description: "Buffet lunch and curated networking.",
        },
        {
          title: "Afternoon Showcase & Closing",
          startTime: "14:15",
          endTime: "16:30",
          owner: "Event Director",
          description: "Closing panel, awards/certificates, and feedback.",
        },
      ],
      budgetSplit: [
        {
          category: "Venue",
          percentage: 30,
          notes: "Conference/convention hall, Wi-Fi, and AV setup",
        },
        {
          category: "Catering",
          percentage: 32,
          notes: "Morning tea, networking lunch, and evening refreshments",
        },
        {
          category: "Entertainment/Music",
          percentage: 15,
          notes: "Stage sound, emcee/AV production, and lighting",
        },
        {
          category: "Photography/Videography",
          percentage: 10,
          notes: "Event coverage and speaker highlight clips",
        },
        {
          category: "Gifts/Return gifts",
          percentage: 8,
          notes: "Delegate kits, badges, and speaker mementos",
        },
        {
          category: "Transport/Accommodation",
          percentage: 5,
          notes: "Guest/speaker shuttles and contingency",
        },
      ],
      checklist: [
        {
          task: "Confirm venue booking, projector specs, and Wi-Fi bandwidth",
          category: "Venue",
          daysBefore: 25,
          priority: "High",
        },
        {
          task: "Lock speaker/activity lineup and run-of-show",
          category: "Program",
          daysBefore: 14,
          priority: "High",
        },
        {
          task: "Finalize catering menu and dietary counts",
          category: "Catering",
          daysBefore: 7,
          priority: "High",
        },
        {
          task: "Print attendee badges, signage, and welcome kits",
          category: "Logistics",
          daysBefore: 4,
          priority: "Medium",
        },
        {
          task: "Conduct full AV mic and presentation clicker rehearsal",
          category: "Tech",
          daysBefore: 1,
          priority: "High",
        },
      ],
    };
  }

  // Generic celebration fallback (works for Naming ceremony, Pongal/Diwali, Housewarming, Baby shower, Birthday, or ANY custom event type!)
  return {
    category: "Custom Celebration & Social Gathering",
    culturalContext: `Tailored celebration for "${request.eventType}" in ${request.location}, balancing warm hospitality, festive decor, and smooth timing.${prefNote}`,
    keyNeeds: [
      "Venue",
      "Catering",
      "Decoration",
      "Photography/Videography",
      "Gifts/Return gifts",
    ],
    schedule: [
      {
        title: "Venue Prep & Decor Styling",
        startTime: "09:30",
        endTime: "10:30",
        owner: "Host & Decor Lead",
        description: `Set up welcome signage, seating, and focal decor for ${request.eventType}.`,
      },
      {
        title: "Guest Arrival & Welcome Drinks",
        startTime: "10:30",
        endTime: "11:30",
        owner: "Hospitality Host",
        description: "Greet guests, light starters, and ambient music.",
      },
      {
        title: `${request.eventType} Main Ceremony / Feature Moment`,
        startTime: "11:30",
        endTime: "13:00",
        owner: "Event Lead",
        description: "Primary celebration highlight, speeches, and group photos.",
      },
      {
        title: "Celebration Meal & Desserts",
        startTime: "13:00",
        endTime: "14:30",
        owner: "Catering Team",
        description: "Curated festive meal and dessert counter.",
      },
      {
        title: "Return Gifts & Farewell",
        startTime: "14:30",
        endTime: "15:30",
        owner: "Host Family / Team",
        description: "Distribute keepsakes and complete venue wrap-up.",
      },
    ],
    budgetSplit: [
      {
        category: "Catering",
        percentage: 40,
        notes: "Welcome snacks, main meal, and desserts",
      },
      {
        category: "Venue",
        percentage: 25,
        notes: "Hall or gathering space booking and seating",
      },
      {
        category: "Decoration",
        percentage: 15,
        notes: "Theme backdrop, florals, and lighting",
      },
      {
        category: "Photography/Videography",
        percentage: 10,
        notes: "Event photography and family/group portraits",
      },
      {
        category: "Gifts/Return gifts",
        percentage: 10,
        notes: "Guest favors, shopping items, and contingency",
      },
    ],
    checklist: [
      {
        task: `Confirm venue availability and guest capacity for ${request.eventType}`,
        category: "Venue",
        daysBefore: 21,
        priority: "High",
      },
      {
        task: "Finalize menu and catering headcount",
        category: "Catering",
        daysBefore: 10,
        priority: "High",
      },
      {
        task: "Confirm theme decor items and backdrop layout",
        category: "Decoration",
        daysBefore: 7,
        priority: "Medium",
      },
      {
        task: "Shop for return gifts and celebration essentials",
        category: "Shopping",
        daysBefore: 4,
        priority: "Medium",
      },
      {
        task: "Confirm photographer, audio playlist, and guest arrival plan",
        category: "Logistics",
        daysBefore: 1,
        priority: "High",
      },
    ],
  };
}

function computeExactBudgetItems(
  totalBudget: number,
  splits: OfflineArchetype["budgetSplit"]
): BudgetItem[] {
  const rawAmounts = splits.map((s) => (s.percentage / 100) * totalBudget);
  const rounded = rawAmounts.map((val) => Math.floor(val));
  let remainder = Math.round(
    totalBudget - rounded.reduce((sum, n) => sum + n, 0)
  );

  const order = rawAmounts
    .map((val, idx) => ({ idx, frac: val - Math.floor(val) }))
    .sort((a, b) => b.frac - a.frac);

  let cursor = 0;
  while (remainder > 0 && order.length > 0) {
    const target = order[cursor % order.length];
    rounded[target.idx] += 1;
    remainder -= 1;
    cursor += 1;
  }

  return splits.map((s, idx) => ({
    category: s.category,
    percentage: s.percentage,
    amount: rounded[idx],
    notes: s.notes,
  }));
}

function subtractDaysIso(
  eventDateIso: string,
  daysBefore: number,
  minDateIso: string
): string {
  const [y, m, d] = eventDateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - daysBefore);
  const candidate = dt.toISOString().slice(0, 10);
  if (candidate < minDateIso) return minDateIso;
  if (candidate > eventDateIso) return eventDateIso;
  return candidate;
}

function buildCostWindow(sharePct: number, totalBudget: number) {
  const target = Math.round((sharePct / 100) * totalBudget);
  const min = Math.max(0, Math.round(target * 0.75));
  const max = Math.max(min, Math.round(target * 1.1));
  return { min, max };
}

function buildOfflineRecommendations(
  request: PlanRequest,
  archetype: OfflineArchetype
): RecommendationCategoryGroup[] {
  const cityLabel = request.location.split(",")[0]?.trim() || request.location;
  const tnCity = detectTamilNaduCity(request.location);
  const tnSeedForCity = tnCity
    ? TAMIL_NADU_SEED.filter((s) => s.city === tnCity)
    : [];
  const currency = request.location.toLowerCase().includes("india") || isTamilNaduLocation(request.location)
    ? "INR"
    : "INR";

  const shareByCategory = new Map<string, number>();
  for (const b of archetype.budgetSplit) {
    shareByCategory.set(b.category, b.percentage);
  }

  const getShare = (cat: string, fallback: number) =>
    shareByCategory.get(cat) ?? fallback;

  const makeSuggestion = (
    name: string,
    type: string,
    whyItFits: string,
    sharePct: number,
    bookingTip: string
  ): RecommendationSuggestion => {
    const { min, max } = buildCostWindow(sharePct, request.budget);
    return {
      name,
      type,
      whyItFits,
      estimatedCostMin: min,
      estimatedCostMax: max,
      currency,
      suggestedBudgetShare: sharePct,
      bookingTip,
    };
  };

  const venueSeeds = tnSeedForCity.filter((s) => s.category === "Venue");
  const cateringSeeds = tnSeedForCity.filter((s) => s.category === "Catering");
  const shoppingSeeds = tnSeedForCity.filter(
    (s) => s.category === "Shopping/Malls"
  );

  const venueShare = getShare("Venue", 25);
  const cateringShare = getShare("Catering", 35);
  const decorShare = getShare("Decoration", 15);
  const photoShare = getShare("Photography/Videography", 10);
  const giftsShare = getShare("Gifts/Return gifts", 8);
  const shoppingShare = getShare("Shopping/Malls", 10);

  const groups: RecommendationCategoryGroup[] = [
    {
      category: "Venue",
      suggestions:
        venueSeeds.length >= 2
          ? venueSeeds.slice(0, 3).map((s) =>
              makeSuggestion(
                s.name,
                s.type,
                `${s.description} Fits ${request.guests} guests for ${request.eventType}.`,
                venueShare,
                `Inspect parking and backup power in ${s.area} at least 2 weeks ahead.`
              )
            )
          : [
              makeSuggestion(
                `Central AC Banquet Hall in ${cityLabel}`,
                "Air-Conditioned Event & Banquet Hall",
                `Comfortable indoor capacity for ${request.guests} guests during ${request.eventType}.`,
                venueShare,
                "Confirm included chairs, sound rules, and overtime charges before paying advance."
              ),
              makeSuggestion(
                `Boutique Garden Lawn & Pavilion in ${cityLabel}`,
                "Outdoor / Semi-Covered Venue",
                `Flexible open-air layout suited for ${request.eventType} photos and dining.`,
                venueShare,
                "Request a rain-backup covered hall option in writing."
              ),
            ],
    },
    {
      category: "Catering",
      suggestions:
        cateringSeeds.length >= 1
          ? [
              ...cateringSeeds.slice(0, 2).map((s) =>
                makeSuggestion(
                  s.name,
                  s.type,
                  `${s.description} Scaled cleanly for ${request.guests} guests.`,
                  cateringShare,
                  "Lock final per-plate count 4 days prior and confirm tasting session."
                )
              ),
              makeSuggestion(
                `Custom Buffet & Live Counter Caterer in ${cityLabel}`,
                "Full-Service Event Catering",
                `Supports customizable menu preferences (${request.preferences.join(", ") || "standard veg/non-veg"}).`,
                cateringShare,
                "Verify service staff ratio (at least 1 server per 20 guests)."
              ),
            ]
          : [
              makeSuggestion(
                `Full-Service Banquet Caterer in ${cityLabel}`,
                "Multi-Course Event Catering",
                `Tailored menu for ${request.guests} guests matching ${request.eventType}.`,
                cateringShare,
                "Confirm buffet counter count to avoid long dining queues."
              ),
              makeSuggestion(
                `Artisanal Refreshments & Dessert Counter in ${cityLabel}`,
                "Live Beverage & Dessert Station",
                "Adds memorable welcome drinks and dessert variety within budget.",
                cateringShare,
                "Ask for sample tasting and packaged surplus policy."
              ),
            ],
    },
    {
      category: "Decoration",
      suggestions: [
        makeSuggestion(
          `Theme Floral & Stage Backdrop Decorator in ${cityLabel}`,
          "Stage & Entrance Floral Styling",
          `Creates a clean photo-ready focal stage for ${request.eventType}.`,
          decorShare,
          "Reuse entrance florals or stage drapes across photo zones to save cost."
        ),
        makeSuggestion(
          `Warm Ambient Lighting & Signage Setup in ${cityLabel}`,
          "Lighting & Welcome Signage Vendor",
          "Elevates evening atmosphere and guest wayfinding.",
          decorShare,
          "Confirm power load requirements with the venue manager."
        ),
      ],
    },
    {
      category: "Photography/Videography",
      suggestions: [
        makeSuggestion(
          `Candid Event Photography Team in ${cityLabel}`,
          "Candid Stills & Highlight Reel",
          `Captures key rituals, candid guest moments, and group portraits for ${request.eventType}.`,
          photoShare,
          "Specify raw-photo delivery timeline and number of edited images upfront."
        ),
        makeSuggestion(
          `Traditional Stills & Short-Form Video Crew in ${cityLabel}`,
          "Full-Day Photo & Reels Coverage",
          "Ensures family/team portraits and shareable recap reels.",
          photoShare,
          "Share a shot list of must-capture VIPs and rituals before event day."
        ),
      ],
    },
    {
      category: "Shopping/Malls",
      suggestions:
        shoppingSeeds.length >= 1
          ? [
              ...shoppingSeeds.slice(0, 2).map((s) =>
                makeSuggestion(
                  s.name,
                  s.type,
                  `${s.description} Convenient in ${s.area} for ${request.eventType} prep.`,
                  shoppingShare,
                  "Visit on weekday mornings to avoid weekend crowds and negotiate bulk gift rates."
                )
              ),
              makeSuggestion(
                `Local Wholesale Gift & Decor Market in ${cityLabel}`,
                "Bulk Return-Gift & Decor Market",
                "Ideal for cost-effective favors, ribbons, and packaging.",
                giftsShare,
                "Buy 10% extra return-gift packs for last-minute guests."
              ),
            ]
          : [
              makeSuggestion(
                `Central City Shopping Mall in ${cityLabel}`,
                "Lifestyle & Gift Shopping Mall",
                `Convenient one-stop spot for apparel, vouchers, and ${request.eventType} accessories.`,
                shoppingShare,
                "Compare bulk gift-pack pricing across stores before finalizing."
              ),
              makeSuggestion(
                `Local Festive & Return-Gift Market in ${cityLabel}`,
                "Traditional Gifts & Packaging Hub",
                "Great for curated keepsake hampers and decor accents.",
                giftsShare,
                "Confirm lead time for custom gift tags or packaging."
              ),
            ],
    },
  ];

  return groups;
}

/**
 * Deterministic rule-based LLMProvider ("Offline Smart Mode") that supplies
 * Tamil Nadu-grounded + worldwide event templates so the full Mastermind ->
 * Workhorse -> Devil's Advocate loop always succeeds without external API calls.
 */
export function createOfflineSmartProvider(
  request: PlanRequest,
  referenceDate: string = getTodayIsoDate()
): LLMProvider {
  const archetype = resolveArchetype(request);

  return {
    name: "offline-smart-mode",
    async generateJSON<T>(
      options: LLMGenerateOptions,
      schema: ZodType<T, ZodTypeDef, unknown>
    ): Promise<T> {
      const sys = options.systemPrompt;

      if (sys.includes("Mastermind")) {
        const classification: EventClassification = {
          category: archetype.category,
          culturalContext: archetype.culturalContext,
          keyNeeds: archetype.keyNeeds,
        };

        return schema.parse({
          strategySummary: `Plan for "${request.eventType}" in ${request.location} for ${request.guests} guests on ${request.date} with budget ${request.budget.toLocaleString("en-IN")}.`,
          eventClassification: classification,
          tasks: {
            schedule: {
              objective: `Build a chronological, non-overlapping day-of schedule for "${request.eventType}".`,
              constraints: [
                "Use 24-hour HH:MM timestamps",
                "Zero overlapping slots",
              ],
            },
            budget: {
              objective: `Allocate ${request.budget.toLocaleString("en-IN")} across key ${request.eventType} categories.`,
              constraints: [
                "Percentages must sum to 100%",
                `Amounts must sum to ${request.budget}`,
              ],
            },
            checklist: {
              objective: `Create preparation tasks leading up to ${request.date}.`,
              constraints: [
                `All due dates between ${referenceDate} and ${request.date}`,
              ],
            },
            recommendations: {
              objective: `Recommend location-accurate options for ${request.location} without fabricating URLs or phone numbers.`,
              constraints: [
                "Match target city",
                "Keep cost estimates aligned with budget shares",
              ],
            },
          },
        });
      }

      if (sys.includes("Schedule Specialist")) {
        const schedule: ScheduleItem[] = archetype.schedule.map((item, idx) => ({
          id: `sch-${idx + 1}`,
          ...item,
        }));
        return schema.parse({ schedule });
      }

      if (sys.includes("Budget Specialist")) {
        const budget = computeExactBudgetItems(
          request.budget,
          archetype.budgetSplit
        );
        return schema.parse({ budget });
      }

      if (sys.includes("Checklist Specialist")) {
        const checklist: ChecklistItem[] = archetype.checklist.map(
          (item, idx) => ({
            id: `chk-${idx + 1}`,
            task: item.task,
            category: item.category,
            dueDate: subtractDaysIso(
              request.date,
              item.daysBefore,
              referenceDate
            ),
            priority: item.priority,
          })
        );
        return schema.parse({ checklist });
      }

      if (sys.includes("Local Recommendations Specialist")) {
        const recommendations = buildOfflineRecommendations(request, archetype);
        return schema.parse({ recommendations });
      }

      if (sys.includes("Devil's Advocate")) {
        const hasDeterministicFailure = options.userPrompt.includes(
          "FAILED deterministic checks"
        );
        return schema.parse({
          approved: !hasDeterministicFailure,
          summary: hasDeterministicFailure
            ? "Deterministic validation checks failed; revision required."
            : "Offline Smart Mode audit passed all schedule, budget, checklist, and recommendation checks.",
          issues: [],
          taskFeedback: {},
        });
      }

      throw new Error(`Unsupported offline agent prompt: ${sys.slice(0, 40)}`);
    },
  };
}
