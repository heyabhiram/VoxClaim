"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  FileText,
  MapPin,
  Paperclip,
  Shield,
  Wrench,
  X,
} from "lucide-react";
import type { ClaimRecord } from "@/lib/types";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { ClaimStatusBadge } from "@/components/ui/ClaimStatusBadge";

export interface ClaimDetailsDrawerProps {
  claim: ClaimRecord | null;
  onClose: () => void;
}

export function ClaimDetailsDrawer({ claim, onClose }: ClaimDetailsDrawerProps) {
  const router = useRouter();
  const { resumeDraftClaim } = useClaims();

  if (!claim) return null;

  const handleResumeDraft = () => {
    resumeDraftClaim(claim);
    onClose();
    router.push("/claims/new/review");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-drawer-title"
    >
      <div
        className="fixed inset-0 bg-navy/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-card shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-line px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-ink-muted">
              Claim Details
            </p>
            <h2
              id="claim-drawer-title"
              className="mt-1 font-mono text-xl font-semibold text-navy"
            >
              {claim.id}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <ClaimStatusBadge status={claim.status} />
              <span className="rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                {claim.source}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted transition hover:bg-subtle hover:text-navy"
            aria-label="Close claim details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {claim.status === "Additional Information Required" && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Action requested by claims team</p>
                <p className="mt-0.5 text-xs text-amber-800">
                  Please upload the pending police intimation or third-party
                  vehicle details to help our assessor complete review.
                </p>
              </div>
            </div>
          )}

          {/* Vehicle & Policy */}
          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <Car className="h-3.5 w-3.5 text-primary" />
              Vehicle & Policy
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Vehicle</p>
                <p className="font-medium text-navy">{claim.vehicle}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Registration</p>
                <p className="font-mono font-medium text-navy">
                  {claim.registrationNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Policy Number</p>
                <p className="font-mono text-xs font-medium text-navy">
                  {claim.policyNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Claim Type</p>
                <p className="font-medium text-navy">{claim.claimType}</p>
              </div>
            </div>
          </div>

          {/* Incident Info */}
          <div className="space-y-3 rounded-xl border border-line bg-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              Incident Overview
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Incident Date</p>
                <p className="font-medium text-navy">{claim.incidentDate}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Incident Time</p>
                <p className="font-medium text-navy">{claim.incidentTime}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-ink-muted">Location</p>
                <p className="font-medium text-navy">{claim.location}</p>
              </div>
            </div>
            <div className="border-t border-line pt-3">
              <p className="text-xs text-ink-muted">Description</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                {claim.description || "No description provided yet."}
              </p>
            </div>
          </div>

          {/* Damage & Assessment */}
          <div className="space-y-3 rounded-xl border border-line bg-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
              <Wrench className="h-3.5 w-3.5 text-primary" />
              Damage & Liability
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Damaged Parts</p>
                <p className="font-medium text-navy">
                  {claim.damagedParts || "Pending"}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Estimated Loss</p>
                <p className="font-semibold text-navy">{claim.estimatedLoss}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Drivable</p>
                <p className="font-medium text-navy">{claim.drivable}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Injuries Reported</p>
                <p className="font-medium text-navy">{claim.injuries}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Third-Party Involved</p>
                <p className="font-medium text-navy">
                  {claim.thirdPartyInvolved}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Police Report</p>
                <p className="font-medium text-navy">
                  {claim.policeReportFiled}
                  {claim.firNumber ? ` (${claim.firNumber})` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="rounded-xl border border-line bg-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                <Paperclip className="h-3.5 w-3.5 text-primary" />
                Supporting Documents ({claim.documents.length})
              </div>
            </div>
            {claim.documents.length === 0 ? (
              <p className="mt-2.5 text-xs text-ink-muted">
                No documents attached yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {claim.documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-primary" />
                      <span className="truncate font-medium text-navy">
                        {doc.fileName}
                      </span>
                    </div>
                    <span className="ml-2 shrink-0 text-ink-muted">
                      {doc.fileSize}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Timeline note */}
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <Shield className="h-3.5 w-3.5 text-primary" />
            <span>
              Last updated {claim.lastUpdated}
              {claim.submittedDate ? ` · Submitted ${claim.submittedDate}` : ""}
            </span>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-line bg-canvas px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-line bg-card px-4 py-2 text-sm font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
          >
            Close
          </button>
          {claim.status === "Draft" ? (
            <button
              type="button"
              onClick={handleResumeDraft}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Resume Draft
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/support"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-hover"
            >
              Contact Claims Team
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
