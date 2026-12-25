"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, Mic, Search, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { ClaimDetailsDrawer } from "@/components/claims/ClaimDetailsDrawer";
import { ClaimStatusBadge } from "@/components/ui/ClaimStatusBadge";
import type { ClaimStatus } from "@/lib/types";

const STATUS_FILTERS: Array<"All" | ClaimStatus> = [
  "All",
  "Draft",
  "Submitted",
  "Under Review",
  "Additional Information Required",
  "Completed",
];

function MyClaimsContent() {
  const { claims } = useClaims();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ClaimStatus>("All");
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [dismissedQueryId, setDismissedQueryId] = useState<string | null>(null);

  const queryClaimId = searchParams.get("claim");
  const activeClaimId =
    selectedClaimId ??
    (queryClaimId && queryClaimId !== dismissedQueryId ? queryClaimId : null);
  const selectedClaim = useMemo(
    () => (activeClaimId ? claims.find((c) => c.id === activeClaimId) ?? null : null),
    [activeClaimId, claims]
  );

  const filteredClaims = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return claims.filter((claim) => {
      const matchesStatus =
        statusFilter === "All" || claim.status === statusFilter;
      if (!matchesStatus) return false;
      if (!trimmed) return true;
      return (
        claim.id.toLowerCase().includes(trimmed) ||
        claim.vehicle.toLowerCase().includes(trimmed) ||
        claim.registrationNumber.toLowerCase().includes(trimmed) ||
        claim.location.toLowerCase().includes(trimmed) ||
        claim.claimType.toLowerCase().includes(trimmed)
      );
    });
  }, [claims, query, statusFilter]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { All: claims.length };
    for (const c of claims) {
      map[c.status] = (map[c.status] ?? 0) + 1;
    }
    return map;
  }, [claims]);

  return (
    <AppShell
      headerTitle="My Claims"
      headerSubtitle="Search, filter, and review all motor insurance claims"
      showNewClaimButton
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-navy">
              My Claims
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              {claims.length} total claims linked to your policyholder account.
            </p>
          </div>
          <Link
            href="/claims/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            <Mic className="h-4 w-4" />
            Start a New Claim
          </Link>
        </div>

        {/* Search & status filters */}
        <div className="space-y-4 rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by claim ID, vehicle, registration, location, or type…"
                aria-label="Search claims"
                className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-10 pr-4 text-sm text-navy placeholder:text-ink-muted focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </div>
            {(query || statusFilter !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("All");
                }}
                className="shrink-0 rounded-xl border border-line px-3.5 py-2.5 text-xs font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="mr-1 h-4 w-4 shrink-0 text-ink-muted" />
            {STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              const count = statusCounts[status] ?? 0;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-navy bg-navy text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:bg-subtle hover:text-navy"
                  }`}
                >
                  <span>
                    {status === "Additional Information Required"
                      ? "Info Required"
                      : status}
                  </span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-card text-ink-muted"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Results */}
        {filteredClaims.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-card px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-subtle text-ink-muted">
              <Search className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy">
              No matching claims found
            </h2>
            <p className="mt-1 max-w-sm text-sm text-ink-muted">
              Try adjusting your search keywords or selecting a different status
              filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("All");
              }}
              className="mt-5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-hover"
            >
              Show All Claims
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-line bg-card shadow-card">
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-left">
                <thead>
                  <tr className="border-b border-line bg-canvas/80 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                    <th className="px-6 py-3">Claim Reference</th>
                    <th className="px-4 py-3">Vehicle Information</th>
                    <th className="px-4 py-3">Claim Type</th>
                    <th className="px-4 py-3">Submission Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {filteredClaims.map((claim) => (
                    <tr
                      key={claim.id}
                      className="transition hover:bg-canvas/70"
                    >
                      <td className="px-6 py-4">
                        <p className="font-mono text-[13px] font-semibold text-navy">
                          {claim.id}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {claim.location}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-ink">{claim.vehicle}</p>
                        <p className="font-mono text-xs text-ink-muted">
                          {claim.registrationNumber}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-ink-secondary">{claim.claimType}</p>
                        <p className="text-xs text-ink-muted">
                          Incident {claim.incidentDate}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-ink-secondary">
                        {claim.submittedDate ?? (
                          <span className="text-xs italic text-ink-muted">
                            Not submitted
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <ClaimStatusBadge status={claim.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedClaimId(claim.id)}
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
              {filteredClaims.map((claim) => (
                <div key={claim.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-semibold text-navy">
                        {claim.id}
                      </p>
                      <p className="text-xs text-ink-muted">{claim.location}</p>
                    </div>
                    <ClaimStatusBadge status={claim.status} compact />
                  </div>
                  <div className="rounded-xl bg-canvas p-3 text-xs">
                    <p className="font-medium text-navy">
                      {claim.vehicle}{" "}
                      <span className="font-mono text-ink-muted">
                        ({claim.registrationNumber})
                      </span>
                    </p>
                    <p className="mt-1 text-ink-secondary">
                      {claim.claimType} ·{" "}
                      {claim.submittedDate
                        ? `Submitted ${claim.submittedDate}`
                        : `Draft updated ${claim.lastUpdated}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedClaimId(claim.id)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2 text-xs font-semibold text-navy transition hover:border-primary-border hover:bg-primary-soft hover:text-primary"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ClaimDetailsDrawer
        claim={selectedClaim}
        onClose={() => {
          setSelectedClaimId(null);
          if (queryClaimId) setDismissedQueryId(queryClaimId);
        }}
      />
    </AppShell>
  );
}

export default function MyClaimsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-ink-muted">
          Loading claims…
        </div>
      }
    >
      <MyClaimsContent />
    </Suspense>
  );
}
