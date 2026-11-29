import type { z } from "zod";

const MODEL = "gemini-3.1-flash-lite";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 30_000;

/**
 * Calls Gemini asking for a strict JSON response and validates it against
 * `schema`. Returns null on any failure (missing key, network error/timeout,
 * bad JSON, wrong shape) so callers can fall back to deterministic behavior
 * instead of crashing the interview flow.
 */
export async function generateJson<S extends z.ZodType>(
  systemInstruction: string,
  userPrompt: string,
  schema: S,
): Promise<z.infer<S> | null> {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) {
    console.warn("GOOGLE_AI_API_KEY is not set — falling back to deterministic behavior.");
    return null;
  }

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      // Key goes in a header, not the query string, so it can't leak into URL logs.
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      }),
    });

    if (!res.ok) {
      console.error("Gemini API error", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== "string") return null;

    const parsed = schema.safeParse(JSON.parse(text));
    if (!parsed.success) {
      console.error("Gemini returned an unexpected shape", parsed.error.issues.slice(0, 5));
      return null;
    }
    return parsed.data;
  } catch (err) {
    console.error("Gemini call failed", err);
    return null;
  }
}
