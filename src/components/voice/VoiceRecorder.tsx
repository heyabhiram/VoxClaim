"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
} from "lucide-react";
import { formatDuration } from "@/lib/mock-data";
import type { RecordingMetadata } from "@/lib/types";
import { AudioPlayer } from "./AudioPlayer";
import { AudioWaveform } from "./AudioWaveform";

type RecorderStatus = "idle" | "recording" | "paused" | "recorded";

export interface VoiceRecorderProps {
  initialRecording?: RecordingMetadata;
  onRecordingComplete: (metadata: RecordingMetadata) => void;
  onClearRecording: () => void;
  onSubmitRecording: () => void;
  isSubmitting?: boolean;
}

export function VoiceRecorder({
  initialRecording,
  onRecordingComplete,
  onClearRecording,
  onSubmitRecording,
  isSubmitting = false,
}: VoiceRecorderProps) {
  const [status, setStatus] = useState<RecorderStatus>(
    initialRecording?.hasRecording ? "recorded" : "idle"
  );
  const [duration, setDuration] = useState(
    initialRecording?.durationSeconds ?? 0
  );
  const [objectUrl, setObjectUrl] = useState<string | null>(
    initialRecording?.objectUrl ?? null
  );
  const [isDemoMode, setIsDemoMode] = useState(
    initialRecording?.isDemoRecording ?? false
  );
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [liveLevels, setLiveLevels] = useState<number[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const durationRef = useRef(duration);
  const demoActiveRef = useRef(false);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopAnalyser = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setLiveLevels([]);
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopTimer();
      stopAnalyser();
      stopStream();
    };
  }, [stopAnalyser, stopStream, stopTimer]);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = window.setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, [stopTimer]);

  const startAnalyser = useCallback((stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const bars = Array.from(data.slice(0, 28)).map((v) =>
          Math.max(0.14, v / 255)
        );
        setLiveLevels(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Fallback to CSS waveform animation
    }
  }, []);

  const startDemoRecording = useCallback(() => {
    demoActiveRef.current = true;
    setIsDemoMode(true);
    setDuration(0);
    setStatus("recording");
    startTimer();
  }, [startTimer]);

  const handleStart = async () => {
    setMicWarning(null);
    chunksRef.current = [];
    demoActiveRef.current = false;

    const canRecord =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (!canRecord) {
      setMicWarning(
        "Microphone recording is not available in this browser. Running in interactive demo recording mode."
      );
      startDemoRecording();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        const url = URL.createObjectURL(blob);
        setObjectUrl(url);
        setIsDemoMode(false);
        setStatus("recorded");
        stopStream();
        stopAnalyser();

        onRecordingComplete({
          hasRecording: true,
          durationSeconds: Math.max(1, durationRef.current),
          isDemoRecording: false,
          recordedAt: new Date().toISOString(),
          mimeType: mime,
          objectUrl: url,
        });
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsDemoMode(false);
      setDuration(0);
      setStatus("recording");
      startAnalyser(stream);
      startTimer();
    } catch {
      setMicWarning(
        "Microphone permission was denied or no microphone was detected. You can continue using our simulated demo recording."
      );
      startDemoRecording();
    }
  };

  const handlePause = () => {
    stopTimer();
    if (!demoActiveRef.current && mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.pause();
    }
    setStatus("paused");
  };

  const handleResume = () => {
    if (!demoActiveRef.current && mediaRecorderRef.current?.state === "paused") {
      mediaRecorderRef.current.resume();
    }
    startTimer();
    setStatus("recording");
  };

  const handleStop = () => {
    stopTimer();
    stopAnalyser();

    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      const finalDuration = Math.max(12, durationRef.current);
      setDuration(finalDuration);
      setObjectUrl(null);
      setStatus("recorded");
      onRecordingComplete({
        hasRecording: true,
        durationSeconds: finalDuration,
        isDemoRecording: true,
        recordedAt: new Date().toISOString(),
        mimeType: null,
        objectUrl: null,
      });
      return;
    }

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      stopStream();
      setStatus("recorded");
    }
  };

  const handleUseSampleDemo = () => {
    stopTimer();
    stopAnalyser();
    stopStream();
    demoActiveRef.current = false;
    setMicWarning(null);
    setObjectUrl(null);
    setIsDemoMode(true);
    setDuration(24);
    setStatus("recorded");
    onRecordingComplete({
      hasRecording: true,
      durationSeconds: 24,
      isDemoRecording: true,
      recordedAt: new Date().toISOString(),
      mimeType: null,
      objectUrl: null,
    });
  };

  const handleRetake = () => {
    stopTimer();
    stopAnalyser();
    stopStream();
    demoActiveRef.current = false;
    if (objectUrl) {
      try {
        URL.revokeObjectURL(objectUrl);
      } catch {
        // ignore
      }
    }
    setObjectUrl(null);
    setDuration(0);
    setIsDemoMode(false);
    setMicWarning(null);
    setStatus("idle");
    onClearRecording();
  };

  const statusMeta = {
    idle: {
      label: "Ready to record",
      dot: "bg-slate-400",
      pill: "bg-subtle text-ink-secondary border-line",
    },
    recording: {
      label: isDemoMode ? "Recording (Demo Mode)" : "Recording in progress",
      dot: "bg-red-500 animate-pulse",
      pill: "bg-red-50 text-red-700 border-red-200",
    },
    paused: {
      label: "Recording paused",
      dot: "bg-amber-500",
      pill: "bg-amber-50 text-amber-800 border-amber-200",
    },
    recorded: {
      label: "Recording captured",
      dot: "bg-emerald-500",
      pill: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
  }[status];

  return (
    <div className="rounded-2xl border border-line bg-card p-6 shadow-card sm:p-8 lg:p-10">
      {/* Status & timer bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${statusMeta.pill}`}
        >
          <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
          {statusMeta.label}
        </span>

        <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-navy">
          {formatDuration(duration)}
        </span>
      </div>

      {/* Warning banner when mic unavailable */}
      {micWarning && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{micWarning}</span>
        </div>
      )}

      {/* Center recording stage */}
      {status !== "recorded" ? (
        <div className="mt-8 flex flex-col items-center text-center">
          {/* Large circular microphone button */}
          <div className="relative flex items-center justify-center">
            {status === "recording" && (
              <>
                <span className="animate-pulse-ring absolute h-28 w-28 rounded-full bg-primary/30 sm:h-32 sm:w-32" />
                <span
                  className="animate-pulse-ring absolute h-28 w-28 rounded-full bg-primary/20 sm:h-32 sm:w-32"
                  style={{ animationDelay: "0.7s" }}
                />
              </>
            )}

            <button
              type="button"
              onClick={
                status === "idle"
                  ? handleStart
                  : status === "recording"
                  ? handlePause
                  : handleResume
              }
              className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 sm:h-28 sm:w-28 ${
                status === "recording"
                  ? "bg-primary text-white hover:bg-primary-hover scale-[1.03]"
                  : status === "paused"
                  ? "bg-amber-500 text-white hover:bg-amber-600"
                  : "bg-navy text-white hover:bg-primary hover:scale-[1.03]"
              }`}
              aria-label={
                status === "idle"
                  ? "Start recording"
                  : status === "recording"
                  ? "Pause recording"
                  : "Resume recording"
              }
            >
              {status === "recording" ? (
                <Pause className="h-9 w-9 sm:h-10 sm:w-10" />
              ) : status === "paused" ? (
                <Play className="ml-1 h-9 w-9 sm:h-10 sm:w-10" />
              ) : (
                <Mic className="h-9 w-9 sm:h-10 sm:w-10" />
              )}
            </button>
          </div>

          <p className="mt-5 text-sm font-medium text-ink-secondary">
            {status === "idle"
              ? "Tap the microphone to begin explaining what happened"
              : status === "recording"
              ? "Listening… speak naturally at your own pace"
              : "Paused — resume whenever you are ready or stop to review"}
          </p>

          {/* Animated waveform */}
          <div className="mt-6 w-full max-w-md rounded-xl border border-line bg-canvas px-4 py-2">
            <AudioWaveform
              active={status === "recording"}
              paused={status === "paused"}
              levels={isDemoMode ? undefined : liveLevels}
            />
          </div>

          {/* Primary controls */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {status === "idle" && (
              <>
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
                >
                  <Mic className="h-4 w-4" />
                  Start Recording
                </button>
                <button
                  type="button"
                  onClick={handleUseSampleDemo}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-medium text-navy transition hover:bg-subtle"
                >
                  <Sparkles className="h-4 w-4 text-primary" />
                  Use Sample Demo Audio
                </button>
              </>
            )}

            {status === "recording" && (
              <>
                <button
                  type="button"
                  onClick={handlePause}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-semibold text-navy transition hover:bg-subtle"
                >
                  <Pause className="h-4 w-4" />
                  Pause Recording
                </button>
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop Recording
                </button>
              </>
            )}

            {status === "paused" && (
              <>
                <button
                  type="button"
                  onClick={handleResume}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Resume Recording
                </button>
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-hover"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop Recording
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Recorded state: playback, duration, retake, submit */
        <div className="mt-6 space-y-6">
          <AudioPlayer
            src={objectUrl}
            durationSeconds={duration}
            isDemoRecording={isDemoMode}
            label="Your incident explanation"
          />

          <div className="flex flex-col gap-2 rounded-xl border border-primary-border bg-primary-soft/70 p-4 text-xs leading-relaxed text-navy sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Recording duration: {formatDuration(duration)}
              </p>
              <p className="mt-0.5 text-ink-secondary">
                No audio leaves your browser in this demo. Submitting loads an
                illustrative transcript and extracted claim fields.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleRetake}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-sm font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Recording
            </button>

            <button
              type="button"
              onClick={onSubmitRecording}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-80"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing recording…
                </>
              ) : (
                <>
                  Submit Recording
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Privacy assurance */}
      <div className="mt-8 flex items-center justify-center gap-2 border-t border-line pt-5 text-center text-xs text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
        <span>
          Your recording is processed securely to help prepare your insurance
          claim.
        </span>
      </div>
    </div>
  );
}
