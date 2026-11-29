"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { canRecord, pickRecordingMime, stopReading } from "@/lib/speech/client";
import { Button } from "@/components/ui/Button";
import { IconArrowRight } from "@/components/ui/Icons";

const MAX_SECONDS = 180;
const UNCERTAIN_BELOW = 0.6;

export interface SpokenWordData {
  word: string;
  text: string;
  start: number;
  end: number;
  confidence: number;
}
export interface SpeechPayload {
  rawTranscript: string;
  durationSec: number;
  words: SpokenWordData[];
}

export interface VoiceText {
  recordStart: string;
  recordStop: string;
  recording: string;
  recordHint: string;
  transcribing: string;
  reviewTitle: string;
  reviewHint: string;
  uncertain: string;
  rerecord: string;
  heardNothing: string;
  micDenied: string;
  micUnsupported: string;
  speechUnavailable: string;
  submitButton: string;
  submitting: string;
}

type Phase = "idle" | "recording" | "transcribing" | "review";

/**
 * Record → transcribe (Deepgram, server-side) → review/correct → send.
 * Any failure hands over to typing via onFallback(message).
 */
export function VoiceAnswer({
  interviewId,
  turnId,
  t,
  submitting,
  onSubmit,
  onFallback,
}: {
  interviewId: string;
  turnId: string;
  t: VoiceText;
  submitting: boolean;
  onSubmit: (answerText: string, speech: SpeechPayload) => void;
  onFallback: (message: string) => void;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [speech, setSpeech] = useState<SpeechPayload | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function releaseDevices() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    audioCtxRef.current?.close().catch(() => {});
    rafRef.current = null;
    timerRef.current = null;
    streamRef.current = null;
    audioCtxRef.current = null;
  }

  // Free the microphone if the question changes or the page is left mid-recording.
  useEffect(() => () => releaseDevices(), []);

  async function upload(blob: Blob) {
    setPhase("transcribing");
    const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
    const form = new FormData();
    form.append("audio", new File([blob], `answer.${ext}`, { type: blob.type }));
    form.append("turnId", turnId);
    try {
      const res = await fetch(`/api/interviews/${interviewId}/transcribe`, { method: "POST", body: form });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json().catch(() => null);
      if (res.ok && data?.status === "EMPTY") {
        setNotice(t.heardNothing);
        setPhase("idle");
        return;
      }
      if (!res.ok || data?.status !== "OK") {
        onFallback(t.speechUnavailable);
        return;
      }
      setText(data.transcript);
      setSpeech({ rawTranscript: data.transcript, durationSec: data.durationSec, words: data.words });
      setPhase("review");
    } catch {
      onFallback(t.speechUnavailable);
    }
  }

  async function start() {
    setNotice(null);
    if (!canRecord()) return onFallback(t.micUnsupported);
    stopReading(); // never record the interviewer's voice
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      return onFallback(t.micDenied);
    }
    streamRef.current = stream;

    const mime = pickRecordingMime();
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = () => {
      releaseDevices();
      const blob = new Blob(chunks, { type: recorder.mimeType || mime || "audio/webm" });
      if (blob.size < 1000) {
        setNotice(t.heardNothing);
        setPhase("idle");
        return;
      }
      upload(blob);
    };
    recorderRef.current = recorder;

    // Live input level, so the candidate can see the microphone works.
    try {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += ((v - 128) / 128) ** 2;
        setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 4));
        rafRef.current = requestAnimationFrame(tick);
      };
      audioCtxRef.current = ctx;
      tick();
    } catch {
      // Level meter is cosmetic — recording still works without it.
    }

    setSeconds(0);
    const startedAt = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setSeconds(elapsed);
      if (elapsed >= MAX_SECONDS) stop(); // hard limit per answer
    }, 250);

    recorder.start();
    setPhase("recording");
  }

  function stop() {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  }

  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const uncertain = speech ? [...new Set(speech.words.filter((w) => w.confidence < UNCERTAIN_BELOW).map((w) => w.text))] : [];

  if (phase === "review" && speech) {
    return (
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-bold">{t.reviewTitle}</p>
          <p className="text-xs text-ink-faint">{t.reviewHint}</p>
        </div>
        {uncertain.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-ink-soft">{t.uncertain}</span>
            {uncertain.slice(0, 12).map((w) => (
              <span key={w} className="rounded bg-gold-tint px-1.5 py-0.5 font-semibold text-ink ring-1 ring-gold-dark/40">
                {w}
              </span>
            ))}
          </p>
        )}
        <label htmlFor="voice-review" className="sr-only">
          {t.reviewTitle}
        </label>
        <textarea
          id="voice-review"
          className="min-h-24 w-full resize-y rounded-lg border border-border bg-ground/50 px-3.5 py-3 text-[15px] leading-relaxed text-ink focus:border-black focus:bg-card focus:outline-none focus:ring-2 focus:ring-gold/70"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={5000}
          disabled={submitting}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={submitting}
            onClick={() => {
              setSpeech(null);
              setText("");
              setPhase("idle");
            }}
          >
            {t.rerecord}
          </Button>
          <Button type="button" disabled={submitting || !text.trim()} onClick={() => onSubmit(text.trim(), speech)}>
            {submitting ? t.submitting : t.submitButton}
            {!submitting && <IconArrowRight size={18} />}
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "transcribing") {
    return (
      <div className="flex items-center gap-3 py-3" role="status" aria-live="polite">
        <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-border border-t-red" aria-hidden="true" />
        <span className="text-sm font-semibold">{t.transcribing}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      {phase === "recording" ? (
        <>
          <button
            type="button"
            onClick={stop}
            className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-red text-white shadow-[0_0_0_6px_var(--red-tint)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
            aria-label={t.recordStop}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-red/30" aria-hidden="true" />
            <span className="relative h-7 w-7 rounded-md bg-white" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-3 text-sm font-semibold">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red" aria-hidden="true" />
            {t.recording} · <span className="font-mono">{mmss}</span>
          </div>
          <div className="h-2 w-48 overflow-hidden rounded-full bg-border" aria-hidden="true">
            <div className="h-full rounded-full bg-black transition-[width] duration-75" style={{ width: `${Math.round(level * 100)}%` }} />
          </div>
          <p className="text-xs text-ink-faint">{t.recordStop}</p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={start}
            disabled={submitting}
            className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-black text-gold shadow-[0_6px_0_0_var(--red)] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold disabled:opacity-50"
            aria-label={t.recordStart}
          >
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </button>
          <p className="text-sm font-semibold">{t.recordStart}</p>
          <p className="text-xs text-ink-faint">{t.recordHint}</p>
        </>
      )}
      {notice && (
        <p role="alert" className="rounded-lg border border-gold-dark/40 bg-gold-tint px-3 py-2 text-sm text-ink">
          {notice}
        </p>
      )}
    </div>
  );
}
