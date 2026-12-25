"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Mic,
  User,
  X,
} from "lucide-react";
import { POLICYHOLDER } from "@/lib/mock-data";
import { ClaimVoiceLogo } from "./ClaimVoiceLogo";

const PRIMARY_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Claims", href: "/claims", icon: FileText, exactMatch: true },
  { label: "Start a New Claim", href: "/claims/new", icon: Mic, matchPrefix: "/claims/new" },
  { label: "Documents", href: "/documents", icon: FolderOpen },
];

const SECONDARY_NAV = [
  // { label: "Profile", href: "/profile", icon: User },
  { label: "Help & Support", href: "/support", icon: HelpCircle },
];

export interface DashboardSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogoutClick: () => void;
}

export function DashboardSidebar({
  mobileOpen,
  onCloseMobile,
  onLogoutClick,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  const isActive = (item: {
    href: string;
    exactMatch?: boolean;
    matchPrefix?: string;
  }) => {
    if (item.matchPrefix) {
      return pathname.startsWith(item.matchPrefix);
    }
    if (item.exactMatch) {
      return pathname === item.href || pathname === "/claims/success";
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const navContent = (
    <div className="flex h-full flex-col bg-navy text-white">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link
          href="/dashboard"
          onClick={onCloseMobile}
          className="focus:outline-none"
        >
          <ClaimVoiceLogo theme="dark" />
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/40">
            Workspace
          </p>
          {PRIMARY_NAV.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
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

        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/40">
            Account
          </p>
          {SECONDARY_NAV.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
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
      </nav>

      {/* Policyholder footer */}
      <div className="border-t border-white/10 p-3">
        {/*<div className="mb-2 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">*/}
        {/*  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/25 text-xs font-semibold text-[#7ee8de] ring-1 ring-primary/40">*/}
        {/*    AN*/}
        {/*  </div>*/}
        {/*  <div className="min-w-0 flex-1">*/}
        {/*    <p className="truncate text-sm font-medium text-white">*/}
        {/*      {POLICYHOLDER.fullName}*/}
        {/*    </p>*/}
        {/*    <p className="truncate text-xs text-white/55">*/}
        {/*      Policyholder · 2 Active*/}
        {/*    </p>*/}
        {/*  </div>*/}
        {/*</div>*/}
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onLogoutClick();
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
    <>
      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-navy/55 backdrop-blur-[2px] transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
