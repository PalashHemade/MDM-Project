/** Shared by the correction drill (browser) and its API: no server imports here. */

/** Normalises a sentence for the drill's answer check (case, punctuation, quotes, spaces). */
export function normalizeSentence(s: string): string {
  return s
    .toLowerCase()
    .replace(/[„“”"'’‘«»]/g, "")
    .replace(/[.,!?;:…]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when the attempt matches the corrected sentence (ignoring case, punctuation and spacing). */
export function wordsMatch(attempt: string, target: string): boolean {
  return normalizeSentence(attempt) === normalizeSentence(target);
}
