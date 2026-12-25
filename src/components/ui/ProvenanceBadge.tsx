import { AlertCircle, Mic, UserCheck } from "lucide-react";
import type { FieldProvenance } from "@/lib/types";

export function ProvenanceBadge({
  provenance,
}: {
  provenance?: FieldProvenance;
}) {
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
