"use client";

import { useState, type ReactNode } from "react";
import { Info, X } from "lucide-react";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardSidebar } from "./DashboardSidebar";

export interface AppShellProps {
  children: ReactNode;
  headerTitle?: string;
  headerSubtitle?: string;
  backHref?: string;
  backLabel?: string;
  headerRightSlot?: ReactNode;
  showNewClaimButton?: boolean;
  maxWidthClass?: string;
}

export function AppShell({
  children,
  headerTitle,
  headerSubtitle,
  backHref,
  backLabel,
  headerRightSlot,
  showNewClaimButton = false,
  maxWidthClass = "max-w-7xl",
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas">
      <DashboardSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <DashboardHeader
          title={headerTitle}
          subtitle={headerSubtitle}
          backHref={backHref}
          backLabel={backLabel}
          rightSlot={headerRightSlot}
          showNewClaimButton={showNewClaimButton}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className={`mx-auto w-full ${maxWidthClass}`}>{children}</div>
        </main>
      </div>

      {/* Demo logout info modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <div
            className="fixed inset-0 bg-navy/45 backdrop-blur-[2px]"
            onClick={() => setLogoutModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Info className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h2
              id="logout-modal-title"
              className="mt-4 text-lg font-semibold text-navy"
            >
              Demo Session Notice
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              You are exploring ClaimVoice in interactive frontend demo mode. No
              authentication server is connected, so you can continue navigating
              as Abhiram Nair.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutModalOpen(false)}
                className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-hover"
              >
                Stay in Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
