"use client";

export interface AudioWaveformProps {
  active: boolean;
  paused?: boolean;
  levels?: number[];
  barCount?: number;
  heightClass?: string;
}

const STATIC_HEIGHTS = [
  0.25, 0.42, 0.34, 0.58, 0.46, 0.72, 0.54, 0.85, 0.62, 0.9, 0.56, 0.78, 0.48,
  0.66, 0.4, 0.74, 0.58, 0.82, 0.5, 0.68, 0.44, 0.6, 0.36, 0.52, 0.3, 0.46,
  0.38, 0.28,
];

export function AudioWaveform({
  active,
  paused = false,
  levels,
  barCount = 28,
  heightClass = "h-16",
}: AudioWaveformProps) {
  const hasLiveLevels = levels && levels.length > 0;
  const indices = Array.from({ length: barCount }, (_, i) => i);

  return (
    <div
      className={`flex w-full items-center justify-center gap-[4px] ${heightClass}`}
      aria-hidden="true"
    >
      {indices.map((idx) => {
        const baseHeight = STATIC_HEIGHTS[idx % STATIC_HEIGHTS.length];
        if (hasLiveLevels && active && !paused) {
          const sample = levels[idx % levels.length] ?? 0.15;
          const pct = Math.max(16, Math.min(100, Math.round(sample * 100)));
          return (
            <span
              key={idx}
              className="w-[3.5px] rounded-full bg-primary transition-[height] duration-75"
              style={{ height: `${pct}%` }}
            />
          );
        }

        if (active && !paused) {
          const delay = `${((idx % 9) * 0.09).toFixed(2)}s`;
          const duration = `${(0.75 + (idx % 5) * 0.14).toFixed(2)}s`;
          return (
            <span
              key={idx}
              className="animate-wave-bar w-[3.5px] rounded-full bg-primary"
              style={{
                height: `${Math.round(baseHeight * 92)}%`,
                animationDelay: delay,
                animationDuration: duration,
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
              height: paused
                ? `${Math.round(baseHeight * 52)}%`
                : `${Math.round(14 + (idx % 3) * 6)}%`,
            }}
          />
        );
      })}
    </div>
  );
}
