export interface CompletionIndicatorProps {
  percentage: number;
  label?: string;
  subtitle?: string;
  size?: "sm" | "md";
}

export function CompletionIndicator({
  percentage,
  label = "Claim completeness",
  subtitle,
  size = "md",
}: CompletionIndicatorProps) {
  const safe = Math.min(100, Math.max(0, Math.round(percentage)));
  const colorClass =
    safe === 100
      ? "bg-emerald-600"
      : safe >= 75
      ? "bg-primary"
      : "bg-amber-500";
  const textTone =
    safe === 100
      ? "text-emerald-700"
      : safe >= 75
      ? "text-primary"
      : "text-amber-700";

  return (
    <div className="w-full space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span
          className={`font-medium text-navy ${
            size === "sm" ? "text-xs" : "text-sm"
          }`}
        >
          {label}
        </span>
        <span
          className={`font-semibold tabular-nums ${textTone} ${
            size === "sm" ? "text-xs" : "text-sm"
          }`}
        >
          {safe}%
        </span>
      </div>
      <div
        className={`w-full overflow-hidden rounded-full bg-subtle ${
          size === "sm" ? "h-1.5" : "h-2.5"
        }`}
        role="progressbar"
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${safe}%` }}
        />
      </div>
      {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
    </div>
  );
}
