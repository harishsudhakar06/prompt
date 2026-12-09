import { GoogleGenerativeAI } from "@google/generative-ai";
import { ZodType, ZodTypeDef } from "zod";
import { ExecutionMode } from "./schemas";

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const PLACEHOLDER_KEYS = new Set([
  "your_gemini_api_key_here",
  "your_actual_gemini_api_key",
  "replace_me",
  "changeme",
]);

export type LLMErrorType =
  | "config_error"
  | "invalid_api_key"
  | "rate_limit"
  | "model_not_found"
  | "service_unavailable"
  | "invalid_response"
  | "unknown_error";

export class LLMServiceError extends Error {
  readonly errorType: LLMErrorType;
  readonly httpStatus: number;
  readonly userMessage: string;

  constructor(
    errorType: LLMErrorType,
    httpStatus: number,
    userMessage: string,
    internalMessage?: string
  ) {
    super(internalMessage ?? userMessage);
    this.name = "LLMServiceError";
    this.errorType = errorType;
    this.httpStatus = httpStatus;
    this.userMessage = userMessage;
  }
}

export interface LLMGenerateOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
}

/**
 * Small provider abstraction so Gemini can be swapped or mocked cleanly in tests.
 */
export interface LLMProvider {
  readonly name: string;
  generateJSON<T>(
    options: LLMGenerateOptions,
    schema: ZodType<T, ZodTypeDef, unknown>
  ): Promise<T>;
  getMode?: () => ExecutionMode;
  getFallbackReason?: () => string | undefined;
}

export function getConfiguredModelName(override?: string): string {
  const candidate = (override ?? process.env.GEMINI_MODEL ?? "").trim();
  return candidate || DEFAULT_GEMINI_MODEL;
}

export function isApiKeyConfigured(apiKey?: string): boolean {
  const trimmed = (apiKey ?? "").trim();
  if (!trimmed) return false;
  if (PLACEHOLDER_KEYS.has(trimmed.toLowerCase())) return false;
  if (trimmed.toLowerCase().startsWith("your_")) return false;
  return true;
}

export function assertGeminiConfigured(
  apiKey: string = process.env.GEMINI_API_KEY ?? ""
): string {
  const trimmed = apiKey.trim();
  if (!isApiKeyConfigured(trimmed)) {
    throw new LLMServiceError(
      "config_error",
      500,
      "GEMINI_API_KEY is not configured",
      "GEMINI_API_KEY is not configured (missing or placeholder value)."
    );
  }
  return trimmed;
}

function redactSecret(text: string, secret?: string): string {
  if (!secret) return text;
  return text.split(secret).join("[REDACTED]");
}

export function classifyGeminiError(
  err: unknown,
  secretToRedact?: string
): LLMServiceError {
  if (err instanceof LLMServiceError) {
    return err;
  }

  const rawStatus =
    typeof (err as { status?: unknown })?.status === "number"
      ? (err as { status: number }).status
      : undefined;
  const rawMessage = redactSecret(
    err instanceof Error ? err.message : String(err),
    secretToRedact
  );
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("permission denied") ||
    rawStatus === 401 ||
    rawStatus === 403
  ) {
    return new LLMServiceError(
      "invalid_api_key",
      401,
      "AI service authentication failed. Check GEMINI_API_KEY.",
      rawMessage
    );
  }

  if (
    rawStatus === 429 ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit") ||
    lower.includes("too many requests")
  ) {
    return new LLMServiceError(
      "rate_limit",
      429,
      "Rate limit reached, retry in a minute.",
      rawMessage
    );
  }

  if (
    rawStatus === 404 ||
    (lower.includes("model") &&
      (lower.includes("not found") || lower.includes("not supported")))
  ) {
    return new LLMServiceError(
      "model_not_found",
      404,
      "Configured Gemini model is unavailable. Check GEMINI_MODEL.",
      rawMessage
    );
  }

  if (
    rawStatus === 500 ||
    rawStatus === 502 ||
    rawStatus === 503 ||
    rawStatus === 504 ||
    lower.includes("unavailable") ||
    lower.includes("overloaded") ||
    lower.includes("fetch failed") ||
    lower.includes("network") ||
    lower.includes("econn") ||
    lower.includes("timed out")
  ) {
    return new LLMServiceError(
      "service_unavailable",
      503,
      "AI service unavailable. Please try again in a moment.",
      rawMessage
    );
  }

  if (
    lower.includes("json parse failed") ||
    lower.includes("schema validation failed") ||
    lower.includes("empty response")
  ) {
    return new LLMServiceError(
      "invalid_response",
      502,
      "AI returned an unexpected format. Please retry.",
      rawMessage
    );
  }

  return new LLMServiceError(
    "unknown_error",
    rawStatus && rawStatus >= 400 ? rawStatus : 500,
    "AI service unavailable. Please try again.",
    rawMessage
  );
}

/**
 * Strips optional markdown code fences (```json ... ```) from LLM text responses.
 */
export function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }
  return trimmed;
}

/**
 * Parses raw text into JSON and validates it against a Zod schema.
 * Throws a descriptive error if either parsing or validation fails.
 */
export function parseAndValidateJson<T>(
  raw: string,
  schema: ZodType<T, ZodTypeDef, unknown>
): T {
  const cleaned = extractJsonText(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON";
    throw new Error(`JSON parse failed: ${msg}`);
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Schema validation failed: ${details}`);
  }

  return result.data;
}

/**
 * Wraps a raw text generator with strict JSON enforcement and 1 automatic retry
 * on JSON parse or Zod schema validation failure.
 */
export function createRetryingJsonProvider(
  name: string,
  generateRaw: (options: LLMGenerateOptions) => Promise<string>
): LLMProvider {
  return {
    name,
    async generateJSON<T>(
      options: LLMGenerateOptions,
      schema: ZodType<T, ZodTypeDef, unknown>
    ): Promise<T> {
      const firstRaw = await generateRaw(options);
      try {
        return parseAndValidateJson(firstRaw, schema);
      } catch (firstErr) {
        const errorMessage =
          firstErr instanceof Error ? firstErr.message : "Invalid JSON output";
        const retryPrompt = [
          options.userPrompt,
          "",
          "IMPORTANT CORRECTION REQUIRED:",
          `Your previous response failed validation with: ${errorMessage}`,
          "Return ONLY valid JSON strictly matching the requested schema, with no markdown fences or commentary.",
        ].join("\n");

        const secondRaw = await generateRaw({
          ...options,
          userPrompt: retryPrompt,
          temperature: 0.1,
        });
        return parseAndValidateJson(secondRaw, schema);
      }
    },
  };
}

export function createGeminiProvider(
  apiKey: string = process.env.GEMINI_API_KEY ?? "",
  modelName: string = getConfiguredModelName()
): LLMProvider {
  const validKey = assertGeminiConfigured(apiKey);
  const resolvedModel = getConfiguredModelName(modelName);
  const genAI = new GoogleGenerativeAI(validKey);

  return createRetryingJsonProvider(
    `gemini:${resolvedModel}`,
    async (options) => {
      try {
        const model = genAI.getGenerativeModel({
          model: resolvedModel,
          systemInstruction: options.systemPrompt,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: options.temperature ?? 0.3,
          },
        });

        const response = await model.generateContent(options.userPrompt);
        const text = response.response.text();
        if (!text) {
          throw new Error("Gemini returned an empty response.");
        }
        return text;
      } catch (err) {
        const classified = classifyGeminiError(err, validKey);
        console.error(
          `[Gemini:${resolvedModel}] errorType=${classified.errorType} status=${classified.httpStatus} message=${classified.message}`
        );
        throw classified;
      }
    }
  );
}

export interface ResilientProviderOptions {
  createPrimary?: () => LLMProvider;
  fallback: LLMProvider;
  onFallback?: (reason: string) => void;
}

/**
 * Wraps the primary Gemini provider with 1 call-level retry and automatic
 * fallback to "Offline Smart Mode" if GEMINI_API_KEY is missing or if Gemini
 * fails after retrying.
 */
export function createResilientProvider(
  options: ResilientProviderOptions
): LLMProvider {
  const createPrimary =
    options.createPrimary ?? (() => createGeminiProvider());

  let mode: ExecutionMode = "live";
  let fallbackReason: string | undefined;
  let primary: LLMProvider | null = null;

  const activateFallback = (reason: string) => {
    if (mode !== "offline") {
      mode = "offline";
      fallbackReason = reason;
      options.onFallback?.(reason);
    }
  };

  try {
    primary = createPrimary();
  } catch (err) {
    const classified = classifyGeminiError(err, process.env.GEMINI_API_KEY);
    console.error(
      `[ResilientLLM] Primary init failed, switching to Offline Smart Mode. errorType=${classified.errorType} status=${classified.httpStatus} message=${classified.message}`
    );
    activateFallback(classified.userMessage);
  }

  return {
    name: primary ? `resilient(${primary.name})` : `resilient(${options.fallback.name})`,
    getMode: () => mode,
    getFallbackReason: () => fallbackReason,
    async generateJSON<T>(
      genOpts: LLMGenerateOptions,
      schema: ZodType<T, ZodTypeDef, unknown>
    ): Promise<T> {
      if (mode === "offline" || !primary) {
        return options.fallback.generateJSON(genOpts, schema);
      }

      try {
        return await primary.generateJSON(genOpts, schema);
      } catch (firstErr) {
        const firstClassified = classifyGeminiError(
          firstErr,
          process.env.GEMINI_API_KEY
        );
        console.error(
          `[ResilientLLM] Primary call failed (retrying once): errorType=${firstClassified.errorType} status=${firstClassified.httpStatus} message=${firstClassified.message}`
        );

        try {
          return await primary.generateJSON(genOpts, schema);
        } catch (retryErr) {
          const retryClassified = classifyGeminiError(
            retryErr,
            process.env.GEMINI_API_KEY
          );
          console.error(
            `[ResilientLLM] Primary retry failed, switching to Offline Smart Mode: errorType=${retryClassified.errorType} status=${retryClassified.httpStatus} message=${retryClassified.message}`
          );
          activateFallback(retryClassified.userMessage);
          return options.fallback.generateJSON(genOpts, schema);
        }
      }
    },
  };
}

/**
 * Performs a minimal Gemini request to verify key, model connectivity, and mode.
 */
export async function checkGeminiHealth(
  apiKey: string = process.env.GEMINI_API_KEY ?? "",
  modelName: string = getConfiguredModelName()
): Promise<
  | { ok: true; mode: "live"; model: string }
  | { ok: false; mode: "offline"; model: string; error: LLMServiceError }
> {
  const resolvedModel = getConfiguredModelName(modelName);
  let validKey: string;
  try {
    validKey = assertGeminiConfigured(apiKey);
  } catch (err) {
    const classified = classifyGeminiError(err);
    console.error(
      `[/api/health] mode=offline errorType=${classified.errorType} status=${classified.httpStatus} message=${classified.message}`
    );
    return { ok: false, mode: "offline", model: resolvedModel, error: classified };
  }

  try {
    const genAI = new GoogleGenerativeAI(validKey);
    const model = genAI.getGenerativeModel({
      model: resolvedModel,
      generationConfig: {
        maxOutputTokens: 8,
        temperature: 0,
      },
    });
    await model.generateContent("Reply with OK.");
    return { ok: true, mode: "live", model: resolvedModel };
  } catch (err) {
    const classified = classifyGeminiError(err, validKey);
    console.error(
      `[/api/health] mode=offline model=${resolvedModel} errorType=${classified.errorType} status=${classified.httpStatus} message=${classified.message}`
    );
    return { ok: false, mode: "offline", model: resolvedModel, error: classified };
  }
}
