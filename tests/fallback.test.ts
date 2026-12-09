import { describe, expect, it } from "vitest";
import { ZodType, ZodTypeDef } from "zod";
import {
  LLMGenerateOptions,
  LLMProvider,
  LLMServiceError,
  createResilientProvider,
} from "@/lib/llm";
import { createOfflineSmartProvider } from "@/lib/offlinePlanner";
import { orchestrateEventPlan } from "@/lib/orchestrator";
import { EVENT_SUGGESTIONS, PlanRequest } from "@/lib/schemas";
import { validatePlanDeterministically } from "@/lib/validators";

const SAMPLE_REQUEST: PlanRequest = {
  eventType: "Wedding",
  location: "Chennai, Tamil Nadu, India",
  preferences: ["Traditional", "Veg only"],
  date: "2027-02-15",
  budget: 200000,
  guests: 150,
};

describe("Offline Smart Mode & Resilient Fallback", () => {
  it("switches immediately to Offline Smart Mode when primary init fails (missing key)", async () => {
    let fallbackReasonReceived = "";
    const offline = createOfflineSmartProvider(SAMPLE_REQUEST, "2026-12-09");

    const llm = createResilientProvider({
      createPrimary: () => {
        throw new LLMServiceError(
          "config_error",
          500,
          "GEMINI_API_KEY is not configured"
        );
      },
      fallback: offline,
      onFallback(reason) {
        fallbackReasonReceived = reason;
      },
    });

    const result = await orchestrateEventPlan(SAMPLE_REQUEST, {
      llm,
      referenceDate: "2026-12-09",
    });

    expect(result.mode).toBe("offline");
    expect(fallbackReasonReceived).toBe("GEMINI_API_KEY is not configured");
    expect(result.approved).toBe(true);
    expect(result.warnings).toEqual([]);
    expect(result.plan.recommendations.length).toBeGreaterThanOrEqual(3);
  });

  it("retries once on primary failure and falls back to Offline Smart Mode on second failure", async () => {
    let primaryCalls = 0;
    const failingPrimary: LLMProvider = {
      name: "failing-gemini",
      async generateJSON<T>(): Promise<T> {
        primaryCalls += 1;
        throw new LLMServiceError(
          "rate_limit",
          429,
          "Rate limit reached, retry in a minute."
        );
      },
    };

    const offline = createOfflineSmartProvider(SAMPLE_REQUEST, "2026-12-09");
    const llm = createResilientProvider({
      createPrimary: () => failingPrimary,
      fallback: offline,
    });

    const result = await orchestrateEventPlan(SAMPLE_REQUEST, {
      llm,
      referenceDate: "2026-12-09",
    });

    expect(primaryCalls).toBe(2);
    expect(result.mode).toBe("offline");
    expect(result.fallbackReason).toBe(
      "Rate limit reached, retry in a minute."
    );
    expect(result.approved).toBe(true);
  });

  it("stays in Live AI mode when primary succeeds on the single retry", async () => {
    let calls = 0;
    const offline = createOfflineSmartProvider(SAMPLE_REQUEST, "2026-12-09");

    const flakyPrimary: LLMProvider = {
      name: "flaky-gemini",
      async generateJSON<T>(
        opts: LLMGenerateOptions,
        schema: ZodType<T, ZodTypeDef, unknown>
      ): Promise<T> {
        calls += 1;
        if (calls === 1) {
          throw new LLMServiceError(
            "service_unavailable",
            503,
            "Temporary glitch"
          );
        }
        return offline.generateJSON(opts, schema);
      },
    };

    const llm = createResilientProvider({
      createPrimary: () => flakyPrimary,
      fallback: offline,
    });

    const result = await orchestrateEventPlan(SAMPLE_REQUEST, {
      llm,
      referenceDate: "2026-12-09",
    });

    expect(result.mode).toBe("live");
    expect(result.approved).toBe(true);
  });

  it("produces deterministically valid plans + recommendations for Tamil Nadu and worldwide free-text events", async () => {
    const scenarios: Array<{ eventType: string; location: string }> = [
      ...EVENT_SUGGESTIONS.map((ev) => ({
        eventType: ev,
        location: "Madurai, Tamil Nadu, India",
      })),
      {
        eventType: "Neighborhood Book Swap",
        location: "London, UK",
      },
    ];

    for (const s of scenarios) {
      const req: PlanRequest = {
        eventType: s.eventType,
        location: s.location,
        preferences: ["Traditional"],
        date: "2027-01-25",
        budget: 185003,
        guests: 100,
      };
      const llm = createOfflineSmartProvider(req, "2026-12-09");
      const result = await orchestrateEventPlan(req, {
        llm,
        referenceDate: "2026-12-09",
      });

      expect(result.approved).toBe(true);
      const check = validatePlanDeterministically(
        result.plan,
        req,
        "2026-12-09",
        result.classification
      );
      expect(check.valid).toBe(true);
    }
  });

  it("still runs Devil's Advocate validators in Offline Smart Mode and flags unrealistic per-guest budgets", async () => {
    const lowBudgetReq: PlanRequest = {
      eventType: "Wedding",
      location: "Coimbatore, Tamil Nadu, India",
      preferences: [],
      date: "2027-01-25",
      budget: 5000,
      guests: 150,
    };
    const llm = createOfflineSmartProvider(lowBudgetReq, "2026-12-09");
    const result = await orchestrateEventPlan(lowBudgetReq, {
      llm,
      referenceDate: "2026-12-09",
    });

    expect(result.approved).toBe(false);
    expect(result.revisions).toBe(3);
    expect(
      result.warnings.some((w) => w.includes("unrealistically low"))
    ).toBe(true);
  });
});
