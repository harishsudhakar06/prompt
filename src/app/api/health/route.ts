import { NextResponse } from "next/server";
import { checkGeminiHealth } from "@/lib/llm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await checkGeminiHealth();

  if (result.ok) {
    return NextResponse.json(
      {
        status: "ok",
        mode: result.mode,
        model: result.model,
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      status: "degraded",
      mode: result.mode,
      model: result.model,
      errorType: result.error.errorType,
      error: result.error.userMessage,
    },
    { status: 200 }
  );
}
