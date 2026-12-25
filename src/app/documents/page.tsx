"use client";

import Link from "next/link";
import { useMemo } from "react";
import { FileText, FolderOpen, Mic, Shield } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";

export default function DocumentsPage() {
  const { claims } = useClaims();

  const allDocs = useMemo(() => {
    return claims.flatMap((claim) =>
      claim.documents.map((doc) => ({
        ...doc,
        claimId: claim.id,
        vehicle: claim.vehicle,
      }))
    );
  }, [claims]);

  return (
    <AppShell
      headerTitle="Documents"
      headerSubtitle="Supporting files uploaded across your motor claims"
      showNewClaimButton
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy">
            Documents
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            View photographs, repair estimates, licences, and registration
            copies attached to your claims.
          </p>
        </div>

        {allDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-card px-6 py-16 text-center">
            <FolderOpen className="h-10 w-10 text-ink-muted" />
            <h2 className="mt-3 text-base font-semibold text-navy">
              No documents uploaded yet
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Start a claim to attach supporting photos and policy documents.
            </p>
            <Link
              href="/claims/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Mic className="h-4 w-4" />
              Start a New Claim
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allDocs.map((doc) => (
              <div
                key={`${doc.claimId}-${doc.id}`}
                className="flex flex-col justify-between rounded-2xl border border-line bg-card p-5 shadow-card"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy">
                      {doc.fileName}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {doc.fileSize} · Uploaded {doc.uploadedAt}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                  <span className="font-mono font-medium text-ink-secondary">
                    {doc.claimId}
                  </span>
                  <Link
                    href={`/claims?claim=${encodeURIComponent(doc.claimId)}`}
                    className="font-semibold text-primary hover:underline"
                  >
                    View Claim
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-card px-5 py-4 text-xs text-ink-secondary shadow-card">
          <Shield className="h-4 w-4 shrink-0 text-primary" />
          <span>
            This frontend demo stores document metadata locally in your browser
            session and never uploads files to an external server.
          </span>
        </div>
      </div>
    </AppShell>
  );
}
