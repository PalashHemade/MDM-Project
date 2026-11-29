/*
 * Speech-to-text via Deepgram Nova-3 (server-side only — the key never reaches
 * the browser). EU endpoint, so audio is processed in Europe. Audio is sent,
 * transcribed and discarded; nothing is stored here.
 *
 * Options chosen for language learners:
 *   - filler_words: keep "äh", "ähm", "uh" (needed for Phase 5 delivery scoring)
 *   - punctuate: readable transcript
 *   - NO smart_format / no correction: learner mistakes must stay visible
 */

const ENDPOINT = "https://api.eu.deepgram.com/v1/listen";
const TIMEOUT_MS = 45_000;

export interface SpokenWord {
  word: string;
  /** Word with punctuation/casing as it appears in the transcript. */
  text: string;
  start: number;
  end: number;
  confidence: number;
}

export interface Transcription {
  transcript: string;
  words: SpokenWord[];
  durationSec: number;
}

export type TranscribeResult =
  | { status: "OK"; transcription: Transcription }
  | { status: "EMPTY" }
  | { status: "UNAVAILABLE"; reason: string };

interface DeepgramResponse {
  metadata?: { duration?: number };
  results?: {
    channels?: {
      alternatives?: {
        transcript?: string;
        words?: { word: string; punctuated_word?: string; start: number; end: number; confidence: number }[];
      }[];
    }[];
  };
}

export async function transcribeAudio(audio: ArrayBuffer, mimeType: string, language: "DE" | "EN"): Promise<TranscribeResult> {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return { status: "UNAVAILABLE", reason: "DEEPGRAM_API_KEY is not set" };

  const params = new URLSearchParams({
    model: "nova-3",
    language: language === "EN" ? "en" : "de",
    filler_words: "true",
    punctuate: "true",
  });

  let res: Response;
  try {
    res = await fetch(`${ENDPOINT}?${params}`, {
      method: "POST",
      headers: { Authorization: `Token ${key}`, "Content-Type": mimeType || "application/octet-stream" },
      body: audio,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    return { status: "UNAVAILABLE", reason: err instanceof Error ? err.name : "network error" };
  }

  if (!res.ok) {
    // 402 = free credit used up (no card on file), 401/403 = bad key, 429 = rate limit, 5xx = outage.
    const body = (await res.text().catch(() => "")).slice(0, 300);
    console.error("Deepgram error", res.status, body);
    return { status: "UNAVAILABLE", reason: `HTTP ${res.status}` };
  }

  const data = (await res.json().catch(() => null)) as DeepgramResponse | null;
  const alt = data?.results?.channels?.[0]?.alternatives?.[0];
  const transcript = alt?.transcript?.trim() ?? "";
  if (!transcript) return { status: "EMPTY" };

  return {
    status: "OK",
    transcription: {
      transcript,
      durationSec: data?.metadata?.duration ?? 0,
      words: (alt?.words ?? []).map((w) => ({
        word: w.word,
        text: w.punctuated_word ?? w.word,
        start: Math.round(w.start * 100) / 100,
        end: Math.round(w.end * 100) / 100,
        confidence: Math.round(w.confidence * 100) / 100,
      })),
    },
  };
}
