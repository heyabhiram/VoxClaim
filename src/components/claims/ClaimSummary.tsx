import { Calendar, Car, Clock, MapPin, ShieldCheck, Wrench } from "lucide-react";
import type { ClaimRecord } from "@/lib/types";
import { ClaimStatusBadge } from "@/components/ui/ClaimStatusBadge";

export interface ClaimSummaryProps {
  claim: ClaimRecord;
  compact?: boolean;
}

export function ClaimSummary({ claim, compact = false }: ClaimSummaryProps) {
  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
            Claim Reference
          </p>
          <p className="mt-1 font-mono text-lg font-semibold tracking-tight text-navy">
            {claim.id}
          </p>
        </div>
        <ClaimStatusBadge status={claim.status} />
      </div>

      <dl
        className={`mt-4 grid gap-4 ${
          compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        <div className="flex items-start gap-2.5">
          <Car className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <dt className="text-xs text-ink-muted">Vehicle</dt>
            <dd className="text-sm font-medium text-navy">{claim.vehicle}</dd>
            <dd className="font-mono text-xs text-ink-secondary">
              {claim.registrationNumber}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <dt className="text-xs text-ink-muted">Incident Date</dt>
            <dd className="text-sm font-medium text-navy">
              {claim.incidentDate}
            </dd>
            <dd className="text-xs text-ink-secondary">{claim.incidentTime}</dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <dt className="text-xs text-ink-muted">Location</dt>
            <dd className="text-sm font-medium text-navy">{claim.location}</dd>
            <dd className="text-xs text-ink-secondary">{claim.claimType}</dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <dt className="text-xs text-ink-muted">Reported Damage</dt>
            <dd className="text-sm font-medium text-navy">
              {claim.damagedParts || "Pending details"}
            </dd>
            <dd className="text-xs text-ink-secondary">
              Est. {claim.estimatedLoss}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <dt className="text-xs text-ink-muted">Policy Number</dt>
            <dd className="font-mono text-sm font-medium text-navy">
              {claim.policyNumber}
            </dd>
            <dd className="text-xs text-ink-secondary">{claim.source}</dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <dt className="text-xs text-ink-muted">
              {claim.submittedDate ? "Submission Date" : "Last Updated"}
            </dt>
            <dd className="text-sm font-medium text-navy">
              {claim.submittedDate ?? claim.lastUpdated}
            </dd>
            <dd className="text-xs text-ink-secondary">
              Drivable: {claim.drivable}
            </dd>
          </div>
        </div>
      </dl>

      {claim.description && (
        <div className="mt-4 rounded-xl border border-line bg-canvas p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Incident Summary
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
            {claim.description}
          </p>
        </div>
      )}
    </div>
  );
}
