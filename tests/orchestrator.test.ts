import { describe, expect, it } from "vitest";
import { ZodType, ZodTypeDef } from "zod";
import { LLMGenerateOptions, LLMProvider } from "@/lib/llm";
import { orchestrateEventPlan } from "@/lib/orchestrator";
import { PlanRequest } from "@/lib/schemas";

const BASE_REQUEST: PlanRequest = {
  eventType: "Wedding",
  location: "Chennai, Tamil Nadu, India",
  preferences: ["Traditional", "Veg only"],
  date: "2027-01-20",
  budget: 200000,
  guests: 150,
};

function createMockPlanLLM(options: {
  failBudgetFirstRound?: boolean;
  failRecsFirstRound?: boolean;
  alwaysFailSchedule?: boolean;
}) {
  let budgetCalls = 0;
  let scheduleCalls = 0;
  let recsCalls = 0;
  let daCalls = 0;
  const workhorsePrompts: string[] = [];

  const llm: LLMProvider = {
    name: "mock-gemini",
    async generateJSON<T>(
      genOpts: LLMGenerateOptions,
      schema: ZodType<T, ZodTypeDef, unknown>
    ): Promise<T> {
      const sys = genOpts.systemPrompt;

      if (sys.includes("Mastermind")) {
        return schema.parse({
          strategySummary:
            "Balanced Tamil Nadu wedding plan in Chennai for 150 guests.",
          eventClassification: {
            category: "Traditional Ceremony",
            culturalContext: "Tamil Nadu morning muhurtham and banana-leaf lunch",
            keyNeeds: ["Venue", "Catering", "Decoration"],
          },
          tasks: {
            schedule: {
              objective: "Create smooth wedding day timeline",
              constraints: ["09:00 to 22:00", "No overlaps"],
            },
            budget: {
              objective: "Split 200000 INR across key vendors",
              constraints: ["Sum to 100%", "Sum to 200000 INR"],
            },
            checklist: {
              objective: "Prepare pre-wedding tasks",
              constraints: ["Due before 2027-01-20"],
            },
            recommendations: {
              objective: "Suggest Chennai venues, catering, and decor",
              constraints: ["No fabricated URLs or phones"],
            },
          },
        });
      }

      if (sys.includes("Schedule Specialist")) {
        scheduleCalls += 1;
        workhorsePrompts.push(genOpts.userPrompt);
        if (options.alwaysFailSchedule) {
          return schema.parse({
            schedule: [
              {
                id: "s1",
                title: "Welcome",
                startTime: "09:00",
                endTime: "11:00",
                owner: "Host",
                description: "Arrival",
              },
              {
                id: "s2",
                title: "Ceremony",
                startTime: "10:00",
                endTime: "12:00",
                owner: "Priest",
                description: "Overlapping ceremony",
              },
              {
                id: "s3",
                title: "Lunch",
                startTime: "13:00",
                endTime: "14:30",
                owner: "Caterer",
                description: "Buffet",
              },
            ],
          });
        }
        return schema.parse({
          schedule: [
            {
              id: "s1",
              title: "Guest Welcome",
              startTime: "09:00",
              endTime: "10:00",
              owner: "Host Family",
              description: "Welcome drinks and seating",
            },
            {
              id: "s2",
              title: "Main Ceremony",
              startTime: "10:00",
              endTime: "12:30",
              owner: "Coordinator",
              description: "Wedding rituals",
            },
            {
              id: "s3",
              title: "Lunch & Reception",
              startTime: "12:30",
              endTime: "15:00",
              owner: "Catering Lead",
              description: "Banana-leaf feast and photos",
            },
          ],
        });
      }

      if (sys.includes("Budget Specialist")) {
        budgetCalls += 1;
        workhorsePrompts.push(genOpts.userPrompt);
        if (options.failBudgetFirstRound && budgetCalls === 1) {
          return schema.parse({
            budget: [
              {
                category: "Venue",
                percentage: 40,
                amount: 80000,
                notes: "Mandapam",
              },
              {
                category: "Catering",
                percentage: 40,
                amount: 80000,
                notes: "150 plates",
              },
              {
                category: "Decoration",
                percentage: 10,
                amount: 20000,
                notes: "Floral stage",
              },
            ],
          });
        }

        return schema.parse({
          budget: [
            {
              category: "Venue",
              percentage: 40,
              amount: 80000,
              notes: "Mandapam",
            },
            {
              category: "Catering",
              percentage: 45,
              amount: 90000,
              notes: "150 plates",
            },
            {
              category: "Decoration",
              percentage: 15,
              amount: 30000,
              notes: "Floral stage",
            },
          ],
        });
      }

      if (sys.includes("Checklist Specialist")) {
        workhorsePrompts.push(genOpts.userPrompt);
        return schema.parse({
          checklist: [
            {
              id: "c1",
              task: "Book banquet hall",
              category: "Venue",
              dueDate: "2026-12-20",
              priority: "High",
            },
            {
              id: "c2",
              task: "Finalize menu",
              category: "Catering",
              dueDate: "2027-01-05",
              priority: "High",
            },
            {
              id: "c3",
              task: "Confirm floral decor",
              category: "Decoration",
              dueDate: "2027-01-12",
              priority: "Medium",
            },
            {
              id: "c4",
              task: "Final guest RSVP count",
              category: "Guests",
              dueDate: "2027-01-18",
              priority: "Low",
            },
          ],
        });
      }

      if (sys.includes("Local Recommendations Specialist")) {
        recsCalls += 1;
        workhorsePrompts.push(genOpts.userPrompt);
        if (options.failRecsFirstRound && recsCalls === 1) {
          // Intentionally violates URL & location rules
          return schema.parse({
            recommendations: [
              {
                category: "Venue",
                suggestions: [
                  {
                    name: "Royal Hall in Mumbai",
                    type: "Banquet Hall",
                    whyItFits: "Large hall",
                    estimatedCostMin: 50000,
                    estimatedCostMax: 70000,
                    currency: "INR",
                    suggestedBudgetShare: 40,
                    bookingTip: "Check https://fakeurl.example.com for availability",
                  },
                ],
              },
              {
                category: "Catering",
                suggestions: [
                  {
                    name: "Chennai Veg Feast",
                    type: "Catering",
                    whyItFits: "Great meal",
                    estimatedCostMin: 60000,
                    estimatedCostMax: 80000,
                    currency: "INR",
                    suggestedBudgetShare: 45,
                    bookingTip: "Confirm plate count early",
                  },
                ],
              },
              {
                category: "Decoration",
                suggestions: [
                  {
                    name: "Mylapore Jasmine Florists",
                    type: "Floral Decor",
                    whyItFits: "Traditional jasmine decor",
                    estimatedCostMin: 20000,
                    estimatedCostMax: 28000,
                    currency: "INR",
                    suggestedBudgetShare: 15,
                    bookingTip: "Order fresh garlands a day ahead",
                  },
                ],
              },
            ],
          });
        }

        return schema.parse({
          recommendations: [
            {
              category: "Venue",
              suggestions: [
                {
                  name: "AC Kalyana Mandapam in Anna Nagar",
                  type: "Traditional AC Hall",
                  whyItFits: "Great capacity for 150 guests in Chennai",
                  estimatedCostMin: 55000,
                  estimatedCostMax: 75000,
                  currency: "INR",
                  suggestedBudgetShare: 40,
                  bookingTip: "Verify power backup and parking",
                },
              ],
            },
            {
              category: "Catering",
              suggestions: [
                {
                  name: "Mylapore Banana-Leaf Catering",
                  type: "South Indian Veg Virundhu",
                  whyItFits: "Authentic Chennai banana-leaf feast",
                  estimatedCostMin: 65000,
                  estimatedCostMax: 85000,
                  currency: "INR",
                  suggestedBudgetShare: 45,
                  bookingTip: "Confirm plate count 4 days prior",
                },
              ],
            },
            {
              category: "Decoration",
              suggestions: [
                {
                  name: "Mylapore Jasmine Florists",
                  type: "Floral Decor",
                  whyItFits: "Traditional jasmine and lamp styling",
                  estimatedCostMin: 20000,
                  estimatedCostMax: 28000,
                  currency: "INR",
                  suggestedBudgetShare: 15,
                  bookingTip: "Order fresh garlands a day ahead",
                },
              ],
            },
          ],
        });
      }

      if (sys.includes("Devil's Advocate")) {
        daCalls += 1;
        return schema.parse({
          approved: true,
          summary: "Plan audited successfully.",
          issues: [],
          taskFeedback: {},
        });
      }

      throw new Error(`Unexpected prompt: ${sys}`);
    },
  };

  return {
    llm,
    getCounts: () => ({ budgetCalls, scheduleCalls, recsCalls, daCalls }),
    workhorsePrompts,
  };
}

describe("orchestrateEventPlan", () => {
  it("rejects faulty budget & recommendations via Devil's Advocate, sends feedback, and succeeds on revision", async () => {
    const mock = createMockPlanLLM({
      failBudgetFirstRound: true,
      failRecsFirstRound: true,
    });
    const streamedEvents: string[] = [];

    const result = await orchestrateEventPlan(BASE_REQUEST, {
      llm: mock.llm,
      referenceDate: "2026-12-09",
      onTrace(ev) {
        streamedEvents.push(`${ev.agent}:${ev.status}:${ev.round}`);
      },
    });

    expect(result.approved).toBe(true);
    expect(result.revisions).toBe(1);
    expect(result.warnings).toEqual([]);
    expect(mock.getCounts().budgetCalls).toBe(2);
    expect(mock.getCounts().recsCalls).toBe(2);
    expect(mock.getCounts().daCalls).toBe(2);

    expect(
      result.trace.some(
        (t) =>
          t.agent === "Devil's Advocate" &&
          t.status === "rejected" &&
          t.round === 0
      )
    ).toBe(true);
    expect(
      result.trace.some(
        (t) =>
          t.agent === "Devil's Advocate" &&
          t.status === "approved" &&
          t.round === 1
      )
    ).toBe(true);

    expect(
      mock.workhorsePrompts.some((p) =>
        p.includes("REVISION FEEDBACK FROM DEVIL'S ADVOCATE")
      )
    ).toBe(true);
    expect(streamedEvents.length).toBe(result.trace.length);
  });

  it("caps revisions at max 3 rounds when deterministic validation keeps failing", async () => {
    const mock = createMockPlanLLM({
      alwaysFailSchedule: true,
    });

    const result = await orchestrateEventPlan(BASE_REQUEST, {
      llm: mock.llm,
      referenceDate: "2026-12-09",
    });

    expect(result.approved).toBe(false);
    expect(result.revisions).toBe(3);
    expect(result.warnings.length).toBeGreaterThan(0);
    expect(mock.getCounts().scheduleCalls).toBe(4);
    expect(mock.getCounts().daCalls).toBe(4);
  });
});
