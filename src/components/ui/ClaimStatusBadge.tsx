import type { ClaimStatus } from "@/lib/types";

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
    compact && status === "Additional Information Required"
      ? "Info Required"
      : status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {label}
    </span>
  );
}
