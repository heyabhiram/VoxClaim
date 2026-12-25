import { Check } from "lucide-react";

export interface StepItem {
  number: number;
  label: string;
  description?: string;
}

export interface StepProgressProps {
  currentStep: 1 | 2 | 3;
  steps?: StepItem[];
  compact?: boolean;
}

const DEFAULT_STEPS: StepItem[] = [
  { number: 1, label: "Describe Incident", description: "Voice recording" },
  { number: 2, label: "Answer Questions", description: "Clarify details" },
  { number: 3, label: "Review Claim", description: "Verify & submit" },
];

export function StepProgress({
  currentStep,
  steps = DEFAULT_STEPS,
  compact = false,
}: StepProgressProps) {
  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-secondary">
        <span className="font-semibold text-navy">
          Step {currentStep} of {steps.length}
        </span>
        <span className="text-line-strong">·</span>
        <div className="flex items-center gap-1" aria-hidden="true">
          {steps.map((s) => (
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
    <ol
      aria-label="Claim registration progress"
      className="grid gap-3 sm:grid-cols-3"
    >
      {steps.map((step) => {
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
              {step.description && (
                <p className="truncate text-xs text-ink-muted">
                  {step.description}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
