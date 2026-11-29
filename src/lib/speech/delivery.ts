/*
 * Phase 5 — speech delivery: HOW the candidate spoke (pace, pauses, filler
 * words, unclear words), computed only from Deepgram's word timings.
 * Pure, deterministic code: no AI call, no audio.
 *
 * Delivery is reported next to the five content categories, NOT averaged into
 * the job-ready score — so a typed interview and a spoken one stay comparable.
 */

export interface TimedWord {
  word: string;
  text: string;
  start: number;
  end: number;
  confidence: number;
}

export interface SpokenAnswerData {
  rawTranscript: string;
  durationSec: number;
  words: TimedWord[];
}

/** A gap between two words at least this long counts as a pause … */
export const PAUSE_SEC = 0.7;
/** … and at least this long as a long (noticeable) pause. */
export const LONG_PAUSE_SEC = 2.0;
/** Words recognised below this confidence may have been pronounced unclearly. */
export const UNCLEAR_BELOW = 0.6;
/** Below this many spoken words in total, delivery isn't scored. */
export const MIN_WORDS_FOR_DELIVERY = 30;

/**
 * Comfortable interview pace in words per minute (pauses included).
 * German words are longer on average, so the German band sits lower.
 */
export const PACE_RANGE: Record<"DE" | "EN", [number, number]> = {
  DE: [95, 145],
  EN: [110, 160],
};

// "er"/"em"/"eh" are real German words, so they only count as fillers in English.
const FILLERS: Record<"DE" | "EN", Set<string>> = {
  DE: new Set(["äh", "ähm", "äm", "öh", "öhm", "ehm", "hm", "hmm", "mhm", "uh", "um", "uhm"]),
  EN: new Set(["uh", "um", "uhm", "umm", "er", "erm", "hm", "hmm", "mhm", "eh"]),
};

/**
 * Deepgram only transcribes hesitations ("uh", "um") for English. In German
 * they are silently dropped — they then show up as gaps, i.e. as pauses — so
 * a German filler score would always read "perfect". It is left out instead.
 */
export const FILLERS_DETECTED: Record<"DE" | "EN", boolean> = {
  DE: false,
  EN: true,
};

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}]/gu, "");

export function isFiller(word: string, language: "DE" | "EN"): boolean {
  return FILLERS[language].has(clean(word));
}

export interface AnswerDelivery {
  /** Spoken words without fillers. */
  wordCount: number;
  /** Time from the first to the last word (silence before/after is ignored). */
  spanSec: number;
  /** spanSec minus all pauses — time actually spent talking. */
  speakingSec: number;
  wordsPerMinute: number;
  pauseCount: number;
  longPauseCount: number;
  fillerCount: number;
  fillers: string[];
  unclearWords: string[];
}

/** Metrics for one spoken answer. Null when the answer has no timed words. */
export function analyzeAnswer(speech: SpokenAnswerData, language: "DE" | "EN"): AnswerDelivery | null {
  const words = [...(speech.words ?? [])]
    .filter((w) => Number.isFinite(w.start) && Number.isFinite(w.end) && w.end >= w.start)
    .sort((a, b) => a.start - b.start);
  if (words.length === 0) return null;

  let pauseCount = 0;
  let longPauseCount = 0;
  let pausedSec = 0;
  for (let i = 1; i < words.length; i++) {
    const gap = words[i].start - words[i - 1].end;
    if (gap >= PAUSE_SEC) {
      pauseCount++;
      pausedSec += gap;
      if (gap >= LONG_PAUSE_SEC) longPauseCount++;
    }
  }

  const fillers = words.filter((w) => isFiller(w.word, language)).map((w) => clean(w.word));
  const content = words.filter((w) => !isFiller(w.word, language));
  const spanSec = Math.max(0, words[words.length - 1].end - words[0].start);
  const unclearWords = [
    ...new Set(content.filter((w) => w.confidence < UNCLEAR_BELOW && clean(w.word).length >= 3).map((w) => w.word.toLowerCase())),
  ];

  return {
    wordCount: content.length,
    spanSec: round(spanSec),
    speakingSec: round(Math.max(0, spanSec - pausedSec)),
    wordsPerMinute: spanSec > 0 ? Math.round((content.length / spanSec) * 60) : 0,
    pauseCount,
    longPauseCount,
    fillerCount: fillers.length,
    fillers,
    unclearWords,
  };
}

// ---------------------------------------------------------------- whole interview

export interface DeliveryReport {
  /** Average of the three sub-scores, on the job-ready scale. */
  score: number;
  /** The same, adjusted to the chosen difficulty (filled in by the feedback module). */
  levelScore: number;
  pace: {
    score: number;
    wordsPerMinute: number;
    range: [number, number];
    verdict: "slow" | "good" | "fast";
  };
  /** score is null when the language's fillers can't be detected (German). */
  fillers: {
    score: number | null;
    count: number;
    per100Words: number;
    top: { word: string; count: number }[];
  };
  pauses: {
    score: number;
    longCount: number;
    perMinute: number;
    count: number;
  };
  unclearWords: string[];
  spokenAnswers: number;
  totalWords: number;
  totalSec: number;
  perAnswer: {
    sequence: number;
    wordsPerMinute: number;
    fillerCount: number;
    longPauseCount: number;
    wordCount: number;
  }[];
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const round = (n: number, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits;

/** Inside the comfortable band = 100; each wpm outside costs 1.5 points. */
export function paceScore(wpm: number, [low, high]: [number, number]): number {
  if (wpm < low) return clamp(100 - (low - wpm) * 1.5);
  if (wpm > high) return clamp(100 - (wpm - high) * 1.5);
  return 100;
}

/** Up to 2 fillers per 100 words is natural; each one above costs 8 points. */
export function fillerScore(per100Words: number): number {
  return per100Words <= 2 ? 100 : clamp(100 - (per100Words - 2) * 8);
}

/** Up to one long pause every two minutes is fine; each extra per minute costs 20 points. */
export function pauseScore(longPerMinute: number): number {
  return longPerMinute <= 0.5 ? 100 : clamp(100 - (longPerMinute - 0.5) * 20);
}

/** Pace weighs most: it shapes how fluent the candidate sounds. */
const WEIGHTS = { pace: 0.4, fillers: 0.35, pauses: 0.25 };

/**
 * Aggregates every spoken answer of an interview. Returns null when the
 * interview was typed, or too little was spoken to judge fairly.
 */
export function buildDeliveryReport(
  answers: { sequence: number; speech: SpokenAnswerData }[],
  language: "DE" | "EN",
  levelAdjust: (score: number) => number,
): DeliveryReport | null {
  const analysed = answers
    .map((a) => ({
      sequence: a.sequence,
      d: analyzeAnswer(a.speech, language),
    }))
    .filter((a): a is { sequence: number; d: AnswerDelivery } => a.d !== null && a.d.wordCount > 0);

  const totalWords = analysed.reduce((s, a) => s + a.d.wordCount, 0);
  const totalSec = analysed.reduce((s, a) => s + a.d.spanSec, 0);
  if (totalWords < MIN_WORDS_FOR_DELIVERY || totalSec <= 0) return null;

  const minutes = totalSec / 60;
  const wpm = Math.round(totalWords / minutes);
  const range = PACE_RANGE[language];

  const fillerCounts = new Map<string, number>();
  for (const a of analysed) for (const f of a.d.fillers) fillerCounts.set(f, (fillerCounts.get(f) ?? 0) + 1);
  const fillerTotal = analysed.reduce((s, a) => s + a.d.fillerCount, 0);
  const per100 = round((fillerTotal / totalWords) * 100, 1);

  const longTotal = analysed.reduce((s, a) => s + a.d.longPauseCount, 0);
  const longPerMinute = round(longTotal / minutes, 1);

  const pace = paceScore(wpm, range);
  const fillers = FILLERS_DETECTED[language] ? fillerScore(per100) : null;
  const pauses = pauseScore(longPerMinute);
  const score =
    fillers === null
      ? clamp((pace * WEIGHTS.pace + pauses * WEIGHTS.pauses) / (WEIGHTS.pace + WEIGHTS.pauses))
      : clamp(pace * WEIGHTS.pace + fillers * WEIGHTS.fillers + pauses * WEIGHTS.pauses);

  return {
    score,
    levelScore: levelAdjust(score),
    pace: {
      score: pace,
      wordsPerMinute: wpm,
      range,
      verdict: wpm < range[0] ? "slow" : wpm > range[1] ? "fast" : "good",
    },
    fillers: {
      score: fillers,
      count: fillerTotal,
      per100Words: per100,
      top: [...fillerCounts]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([word, count]) => ({ word, count })),
    },
    pauses: {
      score: pauses,
      longCount: longTotal,
      perMinute: longPerMinute,
      count: analysed.reduce((s, a) => s + a.d.pauseCount, 0),
    },
    unclearWords: [...new Set(analysed.flatMap((a) => a.d.unclearWords))].slice(0, 8),
    spokenAnswers: analysed.length,
    totalWords,
    totalSec: Math.round(totalSec),
    perAnswer: analysed.map((a) => ({
      sequence: a.sequence,
      wordsPerMinute: a.d.wordsPerMinute,
      fillerCount: a.d.fillerCount,
      longPauseCount: a.d.longPauseCount,
      wordCount: a.d.wordCount,
    })),
  };
}

/** Safely reads the JSON stored in InterviewTurn.transcriptWordTimestamps. */
export function readSpeech(value: unknown): SpokenAnswerData | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Partial<SpokenAnswerData>;
  if (!Array.isArray(v.words) || typeof v.rawTranscript !== "string") return null;
  return {
    rawTranscript: v.rawTranscript,
    durationSec: Number(v.durationSec) || 0,
    words: v.words,
  };
}
