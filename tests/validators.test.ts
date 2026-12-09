import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  assertGeminiConfigured,
  classifyGeminiError,
  createRetryingJsonProvider,
  getConfiguredModelName,
} from "@/lib/llm";
import {
  RecommendationCategoryGroup,
  createPlanRequestSchema,
} from "@/lib/schemas";
import {
  validateBudgetSplit,
  validateChecklist,
  validatePerGuestBudget,
  validatePlanDeterministically,
  validateRecommendations,
  validateSchedule,
} from "@/lib/validators";

describe("createPlanRequestSchema", () => {
  const schema = createPlanRequestSchema("2026-12-09");

  it("accepts free-text event types, location, and preferences", () => {
    const res = schema.safeParse({
      eventType: "Naming ceremony",
      location: "Madurai, Tamil Nadu, India",
      preferences: ["Traditional", "Veg only"],
      date: "2027-01-15",
      budget: 120000,
      guests: 80,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.location).toBe("Madurai, Tamil Nadu, India");
    }
  });

  it("defaults location when omitted and rejects 1-char event types", () => {
    const validDefault = schema.safeParse({
      eventType: "Pongal celebration",
      date: "2027-01-15",
      budget: 80000,
      guests: 60,
    });
    expect(validDefault.success).toBe(true);
    if (validDefault.success) {
      expect(validDefault.data.location).toBe("Chennai, Tamil Nadu, India");
    }

    const tooShort = schema.safeParse({
      eventType: "A",
      date: "2027-01-15",
      budget: 80000,
      guests: 60,
    });
    expect(tooShort.success).toBe(false);
  });

  it("rejects dates in the past", () => {
    const res = schema.safeParse({
      eventType: "Wedding",
      date: "2026-12-08",
      budget: 200000,
      guests: 150,
    });
    expect(res.success).toBe(false);
  });

  it("rejects non-positive budget and out-of-range guests", () => {
    expect(
      schema.safeParse({
        eventType: "Hackathon",
        date: "2026-12-20",
        budget: 0,
        guests: 50,
      }).success
    ).toBe(false);

    expect(
      schema.safeParse({
        eventType: "Hackathon",
        date: "2026-12-20",
        budget: 50000,
        guests: 10001,
      }).success
    ).toBe(false);
  });
});

describe("validateBudgetSplit", () => {
  it("passes when percentages sum to 100 and amounts sum to total budget", () => {
    const res = validateBudgetSplit(
      [
        { category: "Venue", percentage: 40, amount: 80000, notes: "Hall" },
        { category: "Catering", percentage: 45, amount: 90000, notes: "Food" },
        { category: "Decoration", percentage: 15, amount: 30000, notes: "Flowers" },
      ],
      200000
    );
    expect(res.valid).toBe(true);
    expect(res.issues).toEqual([]);
  });

  it("fails when percentages do not sum to 100", () => {
    const res = validateBudgetSplit(
      [
        { category: "Venue", percentage: 40, amount: 80000, notes: "Hall" },
        { category: "Catering", percentage: 40, amount: 80000, notes: "Food" },
        { category: "Decoration", percentage: 10, amount: 40000, notes: "Flowers" },
      ],
      200000
    );
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.includes("sum to 100%"))).toBe(true);
  });

  it("fails when amounts do not sum to total budget", () => {
    const res = validateBudgetSplit(
      [
        { category: "Venue", percentage: 50, amount: 100000, notes: "Hall" },
        { category: "Catering", percentage: 30, amount: 60000, notes: "Food" },
        { category: "Decoration", percentage: 20, amount: 35000, notes: "Flowers" },
      ],
      200000
    );
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.includes("must equal total budget"))).toBe(
      true
    );
  });
});

describe("validateSchedule", () => {
  it("passes for valid, non-overlapping back-to-back schedule blocks", () => {
    const res = validateSchedule([
      {
        id: "s1",
        title: "Welcome",
        startTime: "09:00",
        endTime: "10:00",
        owner: "Host",
        description: "Guest arrival",
      },
      {
        id: "s2",
        title: "Ceremony",
        startTime: "10:00",
        endTime: "12:00",
        owner: "Coordinator",
        description: "Main ceremony",
      },
    ]);
    expect(res.valid).toBe(true);
  });

  it("fails on overlapping schedule blocks", () => {
    const res = validateSchedule([
      {
        id: "s1",
        title: "Welcome",
        startTime: "09:00",
        endTime: "10:30",
        owner: "Host",
        description: "Guest arrival",
      },
      {
        id: "s2",
        title: "Ceremony",
        startTime: "10:00",
        endTime: "12:00",
        owner: "Coordinator",
        description: "Main ceremony",
      },
    ]);
    expect(res.valid).toBe(false);
    expect(res.issues[0]).toContain("overlap");
  });

  it("fails on invalid time format or endTime <= startTime", () => {
    const res = validateSchedule([
      {
        id: "s1",
        title: "Welcome",
        startTime: "14:00",
        endTime: "13:00",
        owner: "Host",
        description: "Backwards time",
      },
      {
        id: "s2",
        title: "Bad Format",
        startTime: "25:00",
        endTime: "26:00",
        owner: "Host",
        description: "Invalid clock",
      },
    ]);
    expect(res.valid).toBe(false);
    expect(res.issues.length).toBeGreaterThanOrEqual(2);
  });
});

describe("validateChecklist", () => {
  it("passes when due dates are between today and event date", () => {
    const res = validateChecklist(
      [
        {
          id: "c1",
          task: "Book venue",
          category: "Venue",
          dueDate: "2026-12-15",
          priority: "High",
        },
        {
          id: "c2",
          task: "Confirm catering",
          category: "Food",
          dueDate: "2027-01-10",
          priority: "Medium",
        },
      ],
      "2027-01-15",
      "2026-12-09"
    );
    expect(res.valid).toBe(true);
  });

  it("fails when a due date is in the past or after the event date", () => {
    const res = validateChecklist(
      [
        {
          id: "c1",
          task: "Past task",
          category: "Venue",
          dueDate: "2026-12-01",
          priority: "High",
        },
        {
          id: "c2",
          task: "Too late task",
          category: "Food",
          dueDate: "2027-01-20",
          priority: "Low",
        },
      ],
      "2027-01-15",
      "2026-12-09"
    );
    expect(res.valid).toBe(false);
    expect(res.issues).toHaveLength(2);
  });
});

describe("validatePerGuestBudget", () => {
  it("accepts realistic wedding budget and falls back to generic bounds for custom events", () => {
    const wedding = validatePerGuestBudget("Wedding", 200000, 150);
    expect(wedding.valid).toBe(true);
    expect(Math.round(wedding.perGuestInr)).toBe(1333);

    const customOk = validatePerGuestBudget("Neighborhood Book Swap", 10000, 40);
    expect(customOk.valid).toBe(true);
  });

  it("rejects unrealistically low budgets", () => {
    const res = validatePerGuestBudget("Wedding", 5000, 150);
    expect(res.valid).toBe(false);
    expect(res.issues[0]).toContain("unrealistically low");
  });
});

describe("validateRecommendations", () => {
  const VALID_GROUPS: RecommendationCategoryGroup[] = [
    {
      category: "Venue",
      suggestions: [
        {
          name: "AC Kalyana Mandapam in Anna Nagar",
          type: "Traditional AC Hall",
          whyItFits: "Great capacity for 150 guests.",
          estimatedCostMin: 40000,
          estimatedCostMax: 55000,
          currency: "INR",
          suggestedBudgetShare: 25,
          bookingTip: "Check generator backup.",
        },
      ],
    },
    {
      category: "Catering",
      suggestions: [
        {
          name: "Mylapore Banana-Leaf Catering",
          type: "Pure Veg Virundhu",
          whyItFits: "Authentic South Indian meal.",
          estimatedCostMin: 60000,
          estimatedCostMax: 75000,
          currency: "INR",
          suggestedBudgetShare: 40,
          bookingTip: "Confirm tasting session.",
        },
      ],
    },
  ];

  it("passes clean location-aligned recommendations without URLs or phones", () => {
    const res = validateRecommendations(
      VALID_GROUPS,
      200000,
      "Chennai, Tamil Nadu, India"
    );
    expect(res.valid).toBe(true);
  });

  it("rejects fabricated URLs and phone numbers", () => {
    const bad: RecommendationCategoryGroup[] = [
      {
        category: "Venue",
        suggestions: [
          {
            ...VALID_GROUPS[0].suggestions[0],
            bookingTip: "Book at https://fakevenue.com or call +91 9876543210",
          },
        ],
      },
      VALID_GROUPS[1],
    ];
    const res = validateRecommendations(
      bad,
      200000,
      "Chennai, Tamil Nadu, India"
    );
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.includes("URL"))).toBe(true);
    expect(res.issues.some((i) => i.includes("phone-number"))).toBe(true);
  });

  it("rejects suggestions whose minimum cost exceeds budget share", () => {
    const bad: RecommendationCategoryGroup[] = [
      {
        category: "Venue",
        suggestions: [
          {
            ...VALID_GROUPS[0].suggestions[0],
            estimatedCostMin: 90000,
            estimatedCostMax: 120000,
            suggestedBudgetShare: 25, // 25% of 200k = 50k
          },
        ],
      },
      VALID_GROUPS[1],
    ];
    const res = validateRecommendations(
      bad,
      200000,
      "Chennai, Tamil Nadu, India"
    );
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.includes("exceeds its 25% budget share"))).toBe(
      true
    );
  });

  it("rejects missing required categories and location mismatches", () => {
    const bad: RecommendationCategoryGroup[] = [
      {
        category: "Venue",
        suggestions: [
          {
            ...VALID_GROUPS[0].suggestions[0],
            name: "Grand Banquet Hall in Mumbai",
          },
        ],
      },
    ];
    const res = validateRecommendations(
      bad,
      200000,
      "Chennai, Tamil Nadu, India"
    );
    expect(res.valid).toBe(false);
    expect(res.issues.some((i) => i.includes('missing the essential "Catering"'))).toBe(
      true
    );
    expect(res.issues.some((i) => i.includes("Mumbai"))).toBe(true);
  });
});

describe("validatePlanDeterministically", () => {
  it("flags schema failures cleanly", () => {
    const res = validatePlanDeterministically(
      { schedule: [], budget: [], checklist: [], recommendations: [] },
      {
        eventType: "Wedding",
        location: "Chennai, Tamil Nadu, India",
        preferences: [],
        date: "2027-01-15",
        budget: 200000,
        guests: 150,
      },
      "2026-12-09"
    );
    expect(res.valid).toBe(false);
    expect(res.issues.length).toBeGreaterThan(0);
  });
});

describe("createRetryingJsonProvider", () => {
  it("retries once when the first response is malformed JSON", async () => {
    let attempts = 0;
    const provider = createRetryingJsonProvider("mock", async () => {
      attempts += 1;
      if (attempts === 1) return "not valid json {";
      return JSON.stringify({ ok: true });
    });

    const out = await provider.generateJSON(
      { systemPrompt: "sys", userPrompt: "usr" },
      z.object({ ok: z.boolean() })
    );
    expect(out).toEqual({ ok: true });
    expect(attempts).toBe(2);
  });
});

describe("LLM configuration and error classification", () => {
  it("throws config_error when GEMINI_API_KEY is missing or placeholder", () => {
    expect(() => assertGeminiConfigured("")).toThrow(
      "GEMINI_API_KEY is not configured"
    );
    expect(() => assertGeminiConfigured("your_gemini_api_key_here")).toThrow(
      "GEMINI_API_KEY is not configured"
    );
    expect(assertGeminiConfigured("AIzaFakeValidLookingKey123")).toBe(
      "AIzaFakeValidLookingKey123"
    );
  });

  it("uses gemini-2.5-flash as default model when override is empty", () => {
    expect(getConfiguredModelName("")).toBe("gemini-2.5-flash");
    expect(getConfiguredModelName("gemini-2.0-flash")).toBe("gemini-2.0-flash");
  });

  it("classifies rate limit, invalid key, model not found, and service errors", () => {
    expect(
      classifyGeminiError({ status: 429, message: "RESOURCE_EXHAUSTED" })
        .errorType
    ).toBe("rate_limit");
    expect(
      classifyGeminiError({ status: 403, message: "API_KEY_INVALID" }).errorType
    ).toBe("invalid_api_key");
    expect(
      classifyGeminiError({ status: 404, message: "Model not found" }).errorType
    ).toBe("model_not_found");
    expect(
      classifyGeminiError({ status: 503, message: "Service unavailable" })
        .errorType
    ).toBe("service_unavailable");
  });
});
