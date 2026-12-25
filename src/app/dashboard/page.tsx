"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  FileText,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { ClaimDetailsDrawer } from "@/components/claims/ClaimDetailsDrawer";
import { ClaimStatusBadge } from "@/components/ui/ClaimStatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { POLICYHOLDER } from "@/lib/mock-data";
import type { ClaimRecord } from "@/lib/types";

export default function DashboardPage() {
  const { claims } = useClaims();
  const [selectedClaim, setSelectedClaim] = useState<ClaimRecord | null>(null);

  const stats = useMemo(() => {
    const total = claims.length;
    const active = claims.filter(
      (c) =>
        c.status === "Submitted" ||
        c.status === "Under Review" ||
        c.status === "Additional Information Required"
    ).length;
    const completed = claims.filter((c) => c.status === "Completed").length;
    const draft = claims.filter((c) => c.status === "Draft").length;
    return { total, active, completed, draft };
  }, [claims]);

  const recentClaims = useMemo(() => claims.slice(0, 6), [claims]);

  return (
    <AppShell
      headerTitle="Dashboard"
      headerSubtitle="Overview of your motor insurance claims"
      showNewClaimButton
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-6">
        {/* Welcome banner */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-[28px]">
              Good morning, {POLICYHOLDER.firstName}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary sm:text-[15px]">
              Manage your insurance claims with a simpler, voice-first
              experience.
            </p>
          </div>
          <Link
            href="/claims/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            <Mic className="h-4 w-4" />
            Start a New Claim
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {/* Summary KPI Cards */}
        <section
          aria-label="Claims summary"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Total Claims"
            value={stats.total}
            hint="All motor claims on your account"
            icon={FileText}
            tone="default"
          />
          <StatCard
            label="Active Claims"
            value={stats.active}
            hint="Submitted or currently in review"
            icon={Clock}
            tone="teal"
          />
          <StatCard
            label="Completed Claims"
            value={stats.completed}
            hint="Resolved and closed claims"
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Draft Claims"
            value={stats.draft}
            hint="Saved registrations ready to resume"
            icon={FileEdit}
            tone="amber"
          />
        </section>

        {/* Voice-first helpful callout card */}
        <section className="relative overflow-hidden rounded-2xl border border-primary-border bg-gradient-to-r from-navy via-[#173649] to-[#0c5d5b] p-6 text-white shadow-card sm:p-7">
          <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/20">
                <Mic className="h-6 w-6 text-[#6ee7de]" />
              </div>
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#99f6e4]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Voice-First Registration
                </div>
                <p className="mt-2.5 text-base font-medium leading-relaxed text-white sm:text-lg">
                  Skip lengthy forms. Simply explain what happened, and
                  ClaimVoice will help prepare your claim.
                </p>
                <p className="mt-1 text-xs text-white/70">
                  Average registration takes under 3 minutes across 3 guided
                  steps: Describe Incident, Answer Questions, and Review Claim.
                </p>
              </div>
            </div>
            <Link
              href="/claims/new"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-navy shadow-sm transition hover:bg-primary-soft"
            >
              Start a New Claim
              <ArrowRight className="h-4 w-4 text-primary" />
            </Link>
          </div>
          {/* Subtle decorative acoustic rings */}
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-4 -top-4 h-32 w-32 rounded-full border border-white/10"
            aria-hidden="true"
          />
        </section>

        {/* Recent Claims Table */}
        <section className="rounded-2xl border border-line bg-card shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-semibold text-navy">
                Recent Claims
              </h2>
              <p className="text-xs text-ink-muted">
                Track progress, review details, or resume saved drafts
              </p>
            </div>
            <Link
              href="/claims"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition hover:text-primary-hover"
            >
              View all claims
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/80 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  <th className="px-6 py-3">Claim ID</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Incident Date</th>
                  <th className="px-4 py-3">Claim Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Updated</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {recentClaims.map((claim) => (
                  <tr
                    key={claim.id}
                    className="transition hover:bg-canvas/70"
                  >
                    <td className="px-6 py-4">
                      <span className="font-mono text-[13px] font-semibold text-navy">
                        {claim.id}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-ink">{claim.vehicle}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        {claim.registrationNumber}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-ink-secondary">
                      {claim.incidentDate}
                    </td>
                    <td className="px-4 py-4 text-ink-secondary">
                      {claim.claimType}
                    </td>
                    <td className="px-4 py-4">
                      <ClaimStatusBadge status={claim.status} compact />
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
                      {claim.lastUpdated}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedClaim(claim)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-navy transition hover:border-primary-border hover:bg-primary-soft hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-line md:hidden">
            {recentClaims.map((claim) => (
              <div key={claim.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm font-semibold text-navy">
                      {claim.id}
                    </p>
                    <p className="text-xs font-medium text-ink-secondary">
                      {claim.vehicle} · {claim.registrationNumber}
                    </p>
                  </div>
                  <ClaimStatusBadge status={claim.status} compact />
                </div>
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>
                    {claim.claimType} · {claim.incidentDate}
                  </span>
                  <span>Updated {claim.lastUpdated}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedClaim(claim)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-navy transition hover:border-primary-border hover:bg-primary-soft hover:text-primary"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ClaimDetailsDrawer
        claim={selectedClaim}
        onClose={() => setSelectedClaim(null)}
      />
    </AppShell>
  );
}
