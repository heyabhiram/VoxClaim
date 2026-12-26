"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { formatDuration } from "@/lib/mock-data";

const STATIC_HEIGHTS = [
  28, 48, 72, 42, 86, 62, 36, 94, 58, 76, 44, 88, 66, 38, 82, 54, 70, 46, 90,
  60, 34, 74, 52, 68, 40, 80, 56, 32,
];

/* ---------- Live / Animated Waveform Bars ---------- */
export function AudioWaveform({
  active,
  paused = false,
  levels,
  barCount = 22,
  heightClass = "h-8",
}: {
  active: boolean;
  paused?: boolean;
  levels?: number[];
  barCount?: number;
  heightClass?: string;
}) {
  const hasLiveLevels = levels && levels.length > 0;

  return (
    <div
      className={`flex w-full items-center justify-center gap-[4px] ${heightClass}`}
      aria-hidden="true"
    >
      {Array.from({ length: barCount }, (_, idx) => {
        const base = STATIC_HEIGHTS[idx % STATIC_HEIGHTS.length];

        if (hasLiveLevels && active && !paused) {
          const pct = Math.max(16, Math.min(100, Math.round((levels[idx % levels.length] ?? 0.15) * 100)));
          return (
            <span
              key={idx}
              className="w-[3.5px] rounded-full bg-primary transition-[height] duration-75"
              style={{ height: `${pct}%` }}
            />
          );
        }

        if (active && !paused) {
          return (
            <span
              key={idx}
              className="animate-wave-bar w-[3.5px] rounded-full bg-primary"
              style={{
                height: `${Math.round(base * 0.92)}%`,
                animationDelay: `${((idx % 9) * 0.09).toFixed(2)}s`,
                animationDuration: `${(0.75 + (idx % 5) * 0.14).toFixed(2)}s`,
              }}
            />
          );
        }

        return (
          <span
            key={idx}
            className={`w-[3.5px] rounded-full transition-colors ${
              paused ? "bg-amber-400/70" : "bg-slate-200"
            }`}
            style={{
              height: paused ? `${Math.round(base * 0.52)}%` : `${14 + (idx % 3) * 6}%`,
            }}
          />
        );
      })}
    </div>
  );
}

/* ---------- Shared Audio Player (card, user bubble, or preview) ---------- */
export function AudioPlayer({
  src,
  durationSeconds,
  isDemoRecording = false,
  label = "Recorded explanation",
  variant = "card",
}: {
  src: string | null;
  durationSeconds: number;
  isDemoRecording?: boolean;
  label?: string;
  variant?: "card" | "user" | "preview";
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loadedDuration, setLoadedDuration] = useState<number | null>(null);
  const resolvedDuration = loadedDuration ?? Math.max(1, durationSeconds);

  // Simulated playback timer when using demo audio (no real blob URL)
  useEffect(() => {
    if (src || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.2 >= resolvedDuration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 0.2;
      });
    }, 200);
    return () => window.clearInterval(timer);
  }, [src, isPlaying, resolvedDuration]);

  const togglePlay = async () => {
    if (src && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentTime >= resolvedDuration) setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const progress = Math.min(100, (currentTime / resolvedDuration) * 100);
  const isUser = variant === "user";

  const hiddenAudio = src && (
    <audio
      ref={audioRef}
      src={src}
      preload="metadata"
      onLoadedMetadata={(e) => {
        if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
          setLoadedDuration(e.currentTarget.duration);
        }
      }}
      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
      onEnded={() => {
        setIsPlaying(false);
        setCurrentTime(0);
      }}
      className="hidden"
    />
  );

  // Full card player (used on Transcript & Extraction page)
  if (variant === "card") {
    return (
      <div className="rounded-2xl border border-line bg-canvas p-4">
        {hiddenAudio}
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-white shadow-sm transition hover:bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            aria-label={isPlaying ? "Pause recording" : "Play recording"}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 truncate font-medium text-navy">
                <Volume2 className="h-3.5 w-3.5 text-primary" />
                {label}
                {isDemoRecording && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                    Demo Audio
                  </span>
                )}
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-muted">
                {formatDuration(currentTime)} / {formatDuration(resolvedDuration)}
              </span>
            </div>

            <div className="flex h-7 items-center gap-[3px]" aria-hidden="true">
              {STATIC_HEIGHTS.map((height, idx) => {
                const filled = ((idx + 1) / STATIC_HEIGHTS.length) * 100 <= progress;
                return (
                  <span
                    key={idx}
                    className={`flex-1 rounded-full transition-colors ${
                      filled ? "bg-primary" : "bg-slate-200"
                    }`}
                    style={{ height: `${height}%` }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Compact bubble / preview player (used inside VoiceChat)
  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      {hiddenAudio}
      <button
        type="button"
        onClick={togglePlay}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm transition focus:outline-none focus-visible:ring-2 ${
          isUser
            ? "bg-white text-navy hover:bg-primary-soft focus-visible:ring-white/50"
            : "bg-navy text-white hover:bg-primary focus-visible:ring-primary/40"
        }`}
        aria-label={isPlaying ? "Pause voice message" : "Play voice message"}
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        )}
      </button>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex h-6 items-center gap-[2.5px]" aria-hidden="true">
          {STATIC_HEIGHTS.map((height, idx) => {
            const active = ((idx + 1) / STATIC_HEIGHTS.length) * 100 <= progress;
            return (
              <span
                key={idx}
                className={`flex-1 rounded-full transition-colors ${
                  isUser
                    ? active
                      ? "bg-[#7ee8de]"
                      : "bg-white/30"
                    : active
                    ? "bg-primary"
                    : "bg-slate-300"
                }`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span
            className={`font-mono tabular-nums ${
              isUser ? "text-white/80" : "text-ink-muted"
            }`}
          >
            {formatDuration(currentTime)} / {formatDuration(resolvedDuration)}
          </span>
          {isDemoRecording && (
            <span
              className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium ${
                isUser ? "bg-white/15 text-white/90" : "bg-amber-100 text-amber-800"
              }`}
            >
              Demo Audio
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
