"use client";

import Link from "next/link";
import { ArrowLeft, Menu, Mic, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { ClaimVoiceLogo } from "./ClaimVoiceLogo";

export interface DashboardHeaderProps {
  title?: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  rightSlot?: ReactNode;
  showNewClaimButton?: boolean;
  onOpenMobileMenu: () => void;
}

export function DashboardHeader({
  title,
  subtitle,
  backHref,
  backLabel = "Back",
  rightSlot,
  showNewClaimButton = false,
  onOpenMobileMenu,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-line bg-card/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-card text-ink-secondary transition hover:bg-subtle hover:text-ink lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {backHref ? (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">{backLabel}</span>
          </Link>
        ) : (
          <div className="lg:hidden">
            <ClaimVoiceLogo compact />
          </div>
        )}

        {(title || subtitle) && (
          <div
            className={`min-w-0 ${
              backHref ? "border-l border-line pl-3" : "hidden sm:block lg:block"
            }`}
          >
            {title && (
              <p className="truncate text-sm font-semibold text-navy sm:text-[15px]">
                {title}
              </p>
            )}
            {subtitle && (
              <p className="hidden truncate text-xs text-ink-muted md:block">
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {rightSlot}
        <div
          className="hidden items-center gap-1.5 rounded-full border border-line bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink-secondary sm:inline-flex"
          title="Interactive frontend demonstration with mock insurance data"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          <span>Demo Mode</span>
        </div>
        {showNewClaimButton && (
          <Link
            href="/claims/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-hover sm:px-4 sm:text-sm"
          >
            <Mic className="h-4 w-4" />
            <span className="hidden sm:inline">Start a New Claim</span>
            <span className="sm:hidden">New Claim</span>
          </Link>
        )}
      </div>
    </header>
  );
}
