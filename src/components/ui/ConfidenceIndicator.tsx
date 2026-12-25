import type { ConfidenceLevel } from "@/lib/types";

export interface ConfidenceIndicatorProps {
  score: number;
  level: ConfidenceLevel;
  showBar?: boolean;
}

const LEVEL_CONFIG: Record<
  ConfidenceLevel,
  { label: string; badge: string; bar: string }
> = {
  high: {
    label: "High confidence",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    bar: "bg-emerald-500",
  },
  medium: {
    label: "Needs review",
    badge: "bg-amber-50 text-amber-800 border-amber-200/80",
    bar: "bg-amber-500",
  },
  low: {
    label: "Low confidence",
    badge: "bg-red-50 text-red-700 border-red-200/80",
    bar: "bg-red-500",
  },
};

export function ConfidenceIndicator({
  score,
  level,
  showBar = true,
}: ConfidenceIndicatorProps) {
  const cfg = LEVEL_CONFIG[level];
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.badge}`}
        >
          {cfg.label}
        </span>
        <span className="text-[11px] font-semibold tabular-nums text-ink-secondary">
          {score}%
        </span>
      </div>
      {showBar && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
          <div
            className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
            style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
          />
        </div>
      )}
    </div>
  );
}
