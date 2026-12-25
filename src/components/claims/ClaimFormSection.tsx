import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface ClaimFormSectionProps {
  letter: string;
  title: string;
  description: string;
  icon: LucideIcon;
  missingCount?: number;
  children: ReactNode;
}

export function ClaimFormSection({
  letter,
  title,
  description,
  icon: Icon,
  missingCount = 0,
  children,
}: ClaimFormSectionProps) {
  return (
    <section className="rounded-2xl border border-line bg-card shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-xs font-semibold text-white">
            {letter}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4 text-primary" />
              <h2 className="text-[15px] font-semibold text-navy">{title}</h2>
            </div>
            <p className="text-xs text-ink-muted">{description}</p>
          </div>
        </div>

        {missingCount > 0 ? (
          <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
            {missingCount} required {missingCount === 1 ? "field" : "fields"} missing
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            Complete
          </span>
        )}
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}
