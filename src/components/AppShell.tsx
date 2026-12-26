"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  FileText,
  FolderOpen,
  HelpCircle,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  ShieldCheck,
  X,
} from "lucide-react";

const PRIMARY_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Claims", href: "/claims", icon: FileText, exactMatch: true },
  { label: "Start a New Claim", href: "/claims/new", icon: Mic, matchPrefix: "/claims/new" },
  { label: "Documents", href: "/documents", icon: FolderOpen },
];

const SECONDARY_NAV = [
  { label: "Help & Support", href: "/support", icon: HelpCircle },
];

function BrandLogo({
  theme = "light",
  compact = false,
}: {
  theme?: "light" | "dark";
  compact?: boolean;
}) {
  const isDark = theme === "dark";
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isDark ? "bg-primary text-white ring-1 ring-white/15" : "bg-navy text-white"
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5L4.5 5.6V11.3C4.5 16.2 7.7 20.6 12 22C16.3 20.6 19.5 16.2 19.5 11.3V5.6L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            opacity="0.92"
          />
          <path
            d="M8.5 12V12M10.8 9.2V14.8M13.2 10.6V13.4M15.5 11.4V12.6"
            stroke={isDark ? "#FFFFFF" : "#4FD1C5"}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[17px] font-semibold tracking-tight ${
              isDark ? "text-white" : "text-navy"
            }`}
          >
            Vox<span className={isDark ? "text-[#5eead4]" : "text-primary"}>Claim</span>
          </span>
          <span
            className={`mt-0.5 text-[9px] font-medium uppercase tracking-[0.12em] ${
              isDark ? "text-white/55" : "text-ink-muted"
            }`}
          >
            Motor Claims
          </span>
        </div>
      )}
    </div>
  );
}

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
  backLabel = "Back",
  headerRightSlot,
  showNewClaimButton = false,
  maxWidthClass = "max-w-7xl",
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const isActive = (item: {
    href: string;
    exactMatch?: boolean;
    matchPrefix?: string;
  }) => {
    if (item.matchPrefix) return pathname.startsWith(item.matchPrefix);
    if (item.exactMatch) return pathname === item.href || pathname === "/claims/success";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const renderNavGroup = (
    heading: string,
    items: Array<{
      label: string;
      href: string;
      icon: typeof LayoutDashboard;
      exactMatch?: boolean;
      matchPrefix?: string;
    }>
  ) => (
    <div className="space-y-1">
      <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/40">
        {heading}
      </p>
      {items.map((item) => {
        const active = isActive(item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
              active
                ? "bg-primary text-white shadow-sm"
                : "text-white/72 hover:bg-white/8 hover:text-white"
            }`}
          >
            <Icon
              className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                active ? "text-white" : "text-white/55 group-hover:text-white"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="focus:outline-none">
          <BrandLogo theme="dark" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {renderNavGroup("Workspace", PRIMARY_NAV)}
        {renderNavGroup("Account", SECONDARY_NAV)}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setLogoutModalOpen(true);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/8 hover:text-white"
        >
          <LogOut className="h-[17px] w-[17px] text-white/55" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-navy/55 backdrop-blur-[2px] transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-line bg-card/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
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
                <BrandLogo compact />
              </div>
            )}

            {(headerTitle || headerSubtitle) && (
              <div
                className={`min-w-0 ${
                  backHref ? "border-l border-line pl-3" : "hidden sm:block lg:block"
                }`}
              >
                {headerTitle && (
                  <p className="truncate text-sm font-semibold text-navy sm:text-[15px]">
                    {headerTitle}
                  </p>
                )}
                {headerSubtitle && (
                  <p className="hidden truncate text-xs text-ink-muted md:block">
                    {headerSubtitle}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {headerRightSlot}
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

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className={`mx-auto w-full ${maxWidthClass}`}>{children}</div>
        </main>
      </div>

      {/* Demo logout modal */}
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
            <h2 id="logout-modal-title" className="mt-4 text-lg font-semibold text-navy">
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
