import { NextRequest, NextResponse } from "next/server";
import { classifyGeminiError, createResilientProvider } from "@/lib/llm";
import { createOfflineSmartProvider } from "@/lib/offlinePlanner";
import { orchestrateEventPlan } from "@/lib/orchestrator";
import { planApiRateLimiter } from "@/lib/rateLimit";
import { createPlanRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function formatSseEvent(event: string, data: unknown): Uint8Array {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  return new TextEncoder().encode(payload);
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateCheck = planApiRateLimiter.check(clientIp);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit reached, retry in a minute.",
        errorType: "rate_limit",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const schema = createPlanRequestSchema();
  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Please check your event inputs.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const validatedInput = parsed.data;
  const offlineFallback = createOfflineSmartProvider(validatedInput);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let fallbackEmitted = false;

      const llm = createResilientProvider({
        fallback: offlineFallback,
        onFallback(reason) {
          if (fallbackEmitted) return;
          fallbackEmitted = true;
          controller.enqueue(
            formatSseEvent("meta", {
              mode: "offline",
              fallbackReason: reason,
            })
          );
        },
      });

      if (!fallbackEmitted) {
        controller.enqueue(
          formatSseEvent("meta", {
            mode: llm.getMode?.() ?? "live",
            fallbackReason: llm.getFallbackReason?.(),
          })
        );
      }

      try {
        const result = await orchestrateEventPlan(validatedInput, {
          llm,
          onTrace(event) {
            controller.enqueue(formatSseEvent("trace", event));
          },
        });
        controller.enqueue(formatSseEvent("result", result));
      } catch (err) {
        const classified = classifyGeminiError(
          err,
          process.env.GEMINI_API_KEY
        );
        console.error(
          `[/api/plan] Orchestration error errorType=${classified.errorType} status=${classified.httpStatus} message=${classified.message}`
        );
        controller.enqueue(
          formatSseEvent("error", {
            error: classified.userMessage,
            errorType: classified.errorType,
          })
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-RateLimit-Remaining": String(rateCheck.remaining),
    },
  });
}
