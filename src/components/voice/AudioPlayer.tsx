"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { formatDuration } from "@/lib/mock-data";

export interface AudioPlayerProps {
  src: string | null;
  durationSeconds: number;
  isDemoRecording?: boolean;
  label?: string;
}

const WAVE_BARS = [
  24, 42, 60, 35, 78, 92, 54, 68, 45, 88, 72, 40, 62, 95, 58, 36, 70, 82, 48,
  64, 90, 52, 34, 74, 60, 44, 80, 56, 38, 66, 48, 30,
];

export function AudioPlayer({
  src,
  durationSeconds,
  isDemoRecording = false,
  label = "Recorded explanation",
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loadedDuration, setLoadedDuration] = useState<number | null>(null);
  const resolvedDuration = loadedDuration ?? Math.max(1, durationSeconds);

  // Simulated playback timer when there is no real blob audio URL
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

    // Demo fallback playback toggle
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentTime >= resolvedDuration) setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const progress = Math.min(100, (currentTime / resolvedDuration) * 100);

  return (
    <div className="rounded-2xl border border-line bg-canvas p-4">
      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) {
              setLoadedDuration(dur);
            }
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          className="hidden"
        />
      )}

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

          <div
            className="flex h-7 items-center gap-[3px]"
            aria-hidden="true"
          >
            {WAVE_BARS.map((height, idx) => {
              const barPct = ((idx + 1) / WAVE_BARS.length) * 100;
              const filled = barPct <= progress;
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
