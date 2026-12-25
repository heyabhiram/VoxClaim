"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Car,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { formatTodayDisplay } from "@/lib/mock-data";

function SuccessContent() {
  const searchParams = useSearchParams();
  const { getClaimById, lastSubmittedClaim } = useClaims();

  const refParam = searchParams.get("ref");
  const claim = (refParam ? getClaimById(refParam) : undefined) ?? lastSubmittedClaim;

  const refNumber = claim?.id ?? refParam ?? "CLM-2026-8492";
  const submissionDate = claim?.submittedDate ?? formatTodayDisplay();
  const vehicleReg = claim?.registrationNumber ?? "KL 07 CX 4821";
  const vehicleName = claim?.vehicle ?? "Hyundai Creta SX (O)";
  const incidentSummary =
    claim?.description ??
    "Rear-end vehicle collision near MG Road, Kochi resulting in damage to the rear bumper and boot.";

  return (
    <AppShell
      headerTitle="Claim Registration Complete"
      headerSubtitle={`Reference ${refNumber}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="rounded-2xl border border-line bg-card p-6 shadow-card sm:p-10">
        {/* Success visual */}
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>

          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Registration Confirmed
          </span>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Your claim has been registered successfully!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
            Your claim registration is complete. Our claims team will review
            your submission and contact you if additional information is
            required.
          </p>
        </div>

        {/* Summary card */}
        <div className="mt-8 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
          <div className="flex flex-col items-center justify-between gap-2 border-b border-line pb-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Claim Reference Number
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-navy">
                {refNumber}
              </p>
            </div>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
              Status: Submitted
            </span>
          </div>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <dt className="text-xs text-ink-muted">Submission Date</dt>
                <dd className="text-sm font-semibold text-navy">
                  {submissionDate}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Car className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <dt className="text-xs text-ink-muted">Vehicle Registration</dt>
                <dd className="font-mono text-sm font-semibold text-navy">
                  {vehicleReg}
                </dd>
                <dd className="text-xs text-ink-secondary">{vehicleName}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-5 rounded-xl border border-line bg-card p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              <FileText className="h-3.5 w-3.5 text-primary" />
              Incident Summary
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              {incidentSummary}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-card px-6 py-3 text-sm font-semibold text-navy transition hover:bg-subtle"
          >
            <LayoutDashboard className="h-4 w-4" />
            Return to Dashboard
          </Link>
          <Link
            href={`/claims?claim=${encodeURIComponent(refNumber)}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            View Claim Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-ink-muted">
          Note: Submission registers your claim for assessor review. Approval
          and settlement decisions are made following policy verification.
        </p>
      </div>
    </AppShell>
  );
}

export default function SubmissionSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
          Loading claim confirmation…
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
