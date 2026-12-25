import type { LucideIcon } from "lucide-react";

export interface StatCardProps {
  label: string;
  value: number | string;
  hint: string;
  icon: LucideIcon;
  tone?: "default" | "teal" | "success" | "amber" | "slate";
}

const TONE_MAP = {
  default: "bg-navy/5 text-navy border-navy/10",
  teal: "bg-primary-soft text-primary border-primary-border",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  amber: "bg-amber-50 text-amber-700 border-amber-200/70",
  slate: "bg-slate-100 text-slate-600 border-slate-200/80",
};

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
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
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${TONE_MAP[tone]}`}
        >
          <Icon className="h-[19px] w-[19px]" />
        </div>
      </div>
      <p className="mt-3 text-xs text-ink-secondary">{hint}</p>
    </div>
  );
}
