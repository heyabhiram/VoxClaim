import type { LucideIcon } from "lucide-react";
import type { ExtractedField } from "@/lib/types";
import { ConfidenceIndicator } from "@/components/ui/ConfidenceIndicator";

export interface ExtractedEntityCardProps {
  field: ExtractedField;
  icon: LucideIcon;
}

export function ExtractedEntityCard({
  field,
  icon: Icon,
}: ExtractedEntityCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-line bg-card p-5 shadow-card transition hover:border-primary-border hover:shadow-card-hover">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Icon className="h-[18px] w-[18px]" />
          </div>
          <span className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">
            {field.label}
          </span>
        </div>

        <p className="mt-3.5 text-lg font-semibold tracking-tight text-navy">
          {field.value}
        </p>

        {field.note && (
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            {field.note}
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-line pt-3">
        <ConfidenceIndicator score={field.confidence} level={field.level} />
      </div>
    </div>
  );
}
