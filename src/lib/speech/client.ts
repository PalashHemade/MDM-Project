"use client";

import { useCallback, useSyncExternalStore } from "react";

/*
 * Browser-side speech helpers (client components only).
 */

// ---------------------------------------------------------------- remembered settings

const EVENT = "nordstern:setting";

/**
 * A small persisted setting (localStorage). useSyncExternalStore makes the
 * server render and the first client render agree (server snapshot), then
 * switches to the stored value — no hydration mismatch, no setState-in-effect.
 */
export function useLocalSetting<T extends string>(key: string, fallback: T): [T, (value: T) => void] {
  const subscribe = useCallback((onChange: () => void) => {
    const handler = (e: Event) => {
      if (!(e instanceof CustomEvent) || e.detail === key) onChange();
    };
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", onChange);
    };
  }, [key]);
  const value = useSyncExternalStore(
    subscribe,
    () => (localStorage.getItem(key) as T | null) ?? fallback,
    () => fallback,
  );
  const set = useCallback(
    (next: T) => {
      localStorage.setItem(key, next);
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
    },
    [key],
  );
  return [value, set];
}

/** True only after hydration in the browser (false during SSR and hydration). */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

// ---------------------------------------------------------------- reading questions aloud

export function canReadAloud(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/** Reads `text` with the browser's built-in voice for the interview language. */
export function readAloud(text: string, language: "DE" | "EN") {
  if (!canReadAloud()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const lang = language === "EN" ? "en-GB" : "de-DE";
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.95;
  const prefix = lang.slice(0, 2);
  const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix));
  // Prefer natural/online voices where the browser offers them.
  const voice = voices.find((v) => /natural|online|google/i.test(v.name)) ?? voices.find((v) => v.lang === lang) ?? voices[0];
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
}

export function stopReading() {
  if (canReadAloud()) window.speechSynthesis.cancel();
}

// ---------------------------------------------------------------- recording

export function canRecord(): boolean {
  return typeof window !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== "undefined";
}

/** First container/codec this browser can record (Chrome/Firefox: webm/opus, Safari: mp4/aac). */
export function pickRecordingMime(): string | undefined {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}
