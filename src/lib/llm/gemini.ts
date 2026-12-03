import type { z } from "zod";

const MODEL = "gemini-3.1-flash-lite";
// When the main model is overloaded (503/429) or hangs, retries go to this one instead —
// the free tier's capacity is per model, so it is usually available when the other isn't.
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const apiUrl = (model: string) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// A healthy call takes ~4s. Requests occasionally hang on Google's side; one
// that hasn't answered in 20s is effectively dead, so abort it and retry once
// instead of waiting out a long timeout and then giving up.
const ATTEMPT_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 800;

type Attempt<T> = { ok: true; value: T } | { ok: false; retryable: boolean };

async function attemptOnce<S extends z.ZodType>(
  apiKey: string,
  systemInstruction: string,
  userPrompt: string,
  schema: S,
  timeoutMs: number,
  model: string,
): Promise<Attempt<z.infer<S>>> {
  let res: Response;
  try {
    res = await fetch(apiUrl(model), {
      method: "POST",
      // Key goes in a header, not the query string, so it can't leak into URL logs.
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      }),
    });
  } catch (err) {
    // Timeout or network failure — worth one more try.
    console.error("Gemini call failed", err instanceof Error ? err.name : err);
    return { ok: false, retryable: true };
  }

  if (!res.ok) {
    console.error("Gemini API error", res.status, (await res.text().catch(() => "")).slice(0, 500));
    // Rate limits and server errors are transient; 4xx client errors are not.
    return { ok: false, retryable: res.status === 429 || res.status >= 500 };
  }

  try {
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== "string") return { ok: false, retryable: true };

    const parsed = schema.safeParse(JSON.parse(text));
    if (!parsed.success) {
      console.error("Gemini returned an unexpected shape", parsed.error.issues.slice(0, 5));
      return { ok: false, retryable: true };
    }
    return { ok: true, value: parsed.data };
  } catch (err) {
    console.error("Gemini returned unreadable JSON", err instanceof Error ? err.message : err);
    return { ok: false, retryable: true };
  }
}

/**
 * Calls Gemini asking for a strict JSON response and validates it against
 * `schema`, retrying once on transient failures (timeout, 429, 5xx, malformed
 * output). Returns null if it still fails, so callers can fall back to
 * deterministic behavior instead of crashing the interview flow.
 */
export async function generateJson<S extends z.ZodType>(
  systemInstruction: string,
  userPrompt: string,
  schema: S,
  /** Long outputs (e.g. an interview plan) need more time and attempts than the defaults. */
  options: { timeoutMs?: number; attempts?: number } = {},
): Promise<z.infer<S> | null> {
  const timeoutMs = options.timeoutMs ?? ATTEMPT_TIMEOUT_MS;
  const maxAttempts = options.attempts ?? MAX_ATTEMPTS;
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    console.warn("GOOGLE_AI_API_KEY is not set — falling back to deterministic behavior.");
    return null;
  }

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // First attempt on the main model, retries on the fallback model.
    const model = attempt === 1 ? MODEL : FALLBACK_MODEL;
    const result = await attemptOnce(apiKey, systemInstruction, userPrompt, schema, timeoutMs, model);
    if (result.ok) return result.value;
    if (!result.retryable || attempt === maxAttempts) break;
    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
  }
  return null;
}
