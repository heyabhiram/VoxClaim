import {
  AlertCircle,
  Check,
  Mic,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import type { ClaimStatus, ConfidenceLevel, FieldProvenance } from "@/lib/types";

/* ---------- Claim Status Badge ---------- */
const STATUS_STYLES: Record<
  ClaimStatus,
  { bg: string; text: string; dot: string; border: string }
> = {
  Draft: {
    bg: "bg-slate-100",
    text: "text-slate-700",
    dot: "bg-slate-400",
    border: "border-slate-200",
  },
  Submitted: {
    bg: "bg-sky-50",
    text: "text-sky-800",
    dot: "bg-sky-500",
    border: "border-sky-200",
  },
  "Under Review": {
    bg: "bg-[#edf7f6]",
    text: "text-[#066661]",
    dot: "bg-[#087e78]",
    border: "border-[#c1e3e0]",
  },
  "Additional Information Required": {
    bg: "bg-amber-50",
    text: "text-amber-800",
    dot: "bg-amber-500",
    border: "border-amber-200",
  },
  Completed: {
    bg: "bg-emerald-50",
    text: "text-emerald-800",
    dot: "bg-emerald-500",
    border: "border-emerald-200",
  },
};

export function ClaimStatusBadge({
  status,
  compact = false,
}: {
  status: ClaimStatus;
  compact?: boolean;
}) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.Draft;
  const label =
    compact && status === "Additional Information Required" ? "Info Required" : status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {label}
    </span>
  );
}

/* ---------- Dashboard KPI Stat Card ---------- */
const STAT_TONES = {
  default: "bg-navy/5 text-navy border-navy/10",
  teal: "bg-primary-soft text-primary border-primary-border",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  amber: "bg-amber-50 text-amber-700 border-amber-200/70",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: number | string;
  hint: string;
  icon: LucideIcon;
  tone?: keyof typeof STAT_TONES;
}) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-card transition-all hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">
            {label}
          </p>
          <p className="mt-2.5 text-3xl font-semibold tracking-tight text-navy tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${STAT_TONES[tone]}`}
        >
          <Icon className="h-[19px] w-[19px]" />
        </div>
      </div>
      <p className="mt-3 text-xs text-ink-secondary">{hint}</p>
    </div>
  );
}

/* ---------- 3-Step Claim Registration Progress ---------- */
const DEFAULT_STEPS = [
  { number: 1, label: "Describe Incident", description: "Voice recording" },
  { number: 2, label: "Answer Questions", description: "Clarify details" },
  { number: 3, label: "Review Claim", description: "Verify & submit" },
];

export function StepProgress({
  currentStep,
  compact = false,
}: {
  currentStep: 1 | 2 | 3;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-secondary">
        <span className="font-semibold text-navy">
          Step {currentStep} of {DEFAULT_STEPS.length}
        </span>
        <span className="text-line-strong">·</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {DEFAULT_STEPS.map((s) => (
            <span
              key={s.number}
              className={`h-1.5 rounded-full transition-all ${
                s.number === currentStep
                  ? "w-5 bg-primary"
                  : s.number < currentStep
                  ? "w-2.5 bg-primary/50"
                  : "w-2.5 bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <ol aria-label="Claim registration progress" className="grid gap-3 sm:grid-cols-3">
      {DEFAULT_STEPS.map((step) => {
        const isCompleted = step.number < currentStep;
        const isCurrent = step.number === currentStep;
        return (
          <li
            key={step.number}
            className={`relative flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${
              isCurrent
                ? "border-primary-border bg-primary-soft/70"
                : isCompleted
                ? "border-emerald-200 bg-emerald-50/50"
                : "border-line bg-card"
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                isCurrent
                  ? "bg-primary text-white"
                  : isCompleted
                  ? "bg-emerald-600 text-white"
                  : "bg-subtle text-ink-muted"
              }`}
            >
              {isCompleted ? <Check className="h-4 w-4" /> : step.number}
            </div>
            <div className="min-w-0">
              <p
                className={`truncate text-sm font-semibold ${
                  isCurrent
                    ? "text-navy"
                    : isCompleted
                    ? "text-emerald-900"
                    : "text-ink-secondary"
                }`}
              >
                {step.label}
              </p>
              <p className="truncate text-xs text-ink-muted">{step.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Confidence Indicator Bar ---------- */
const CONFIDENCE_STYLES: Record<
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
}: {
  score: number;
  level: ConfidenceLevel;
}) {
  const cfg = CONFIDENCE_STYLES[level];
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
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
        <div
          className={`h-full rounded-full transition-all duration-500 ${cfg.bar}`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  );
}

/* ---------- Claim Form Completeness Bar ---------- */
export function CompletionIndicator({
  percentage,
  label = "Claim completeness",
  subtitle,
}: {
  percentage: number;
  label?: string;
  subtitle?: string;
}) {
  const safe = Math.min(100, Math.max(0, Math.round(percentage)));
  const colorClass =
    safe === 100 ? "bg-emerald-600" : safe >= 75 ? "bg-primary" : "bg-amber-500";
  const textTone =
    safe === 100 ? "text-emerald-700" : safe >= 75 ? "text-primary" : "text-amber-700";

  return (
    <div className="w-full space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-navy">{label}</span>
        <span className={`text-sm font-semibold tabular-nums ${textTone}`}>
          {safe}%
        </span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-subtle"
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

/* ---------- Field Provenance Label ---------- */
export function ProvenanceBadge({ provenance }: { provenance?: FieldProvenance }) {
  if (!provenance || provenance === "manual") return null;

  if (provenance === "ai_extracted") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-primary-border bg-primary-soft px-2 py-0.5 text-[10.5px] font-medium text-primary">
        <Mic className="h-2.5 w-2.5" />
        AI Extracted
      </span>
    );
  }

  if (provenance === "needs_confirmation") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10.5px] font-medium text-amber-800">
        <AlertCircle className="h-2.5 w-2.5" />
        Needs Confirmation
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10.5px] font-medium text-slate-700">
      <UserCheck className="h-2.5 w-2.5" />
      Customer Provided
    </span>
  );
}
