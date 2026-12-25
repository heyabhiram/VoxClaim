"use client";

import { Car, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MOCK_POLICIES, POLICYHOLDER } from "@/lib/mock-data";

export default function ProfilePage() {
  return (
    <AppShell
      headerTitle="Profile"
      headerSubtitle="Policyholder information and active motor coverage"
      showNewClaimButton
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-line bg-card p-6 shadow-card">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-xl font-semibold text-[#7ee8de]">
              AN
            </div>
            <div>
              <h1 className="text-xl font-semibold text-navy">
                {POLICYHOLDER.fullName}
              </h1>
              <p className="text-sm text-ink-secondary">
                Policyholder since {POLICYHOLDER.customerSince}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Demo Account
              </span>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 border-t border-line pt-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="text-xs text-ink-muted">Email</dt>
                <dd className="font-medium text-navy">{POLICYHOLDER.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="text-xs text-ink-muted">Contact Number</dt>
                <dd className="font-medium text-navy">{POLICYHOLDER.phone}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="text-xs text-ink-muted">Address</dt>
                <dd className="font-medium text-navy">
                  {POLICYHOLDER.address}, {POLICYHOLDER.city}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 text-primary" />
              <div>
                <dt className="text-xs text-ink-muted">Driving Licence</dt>
                <dd className="font-mono font-medium text-navy">
                  {POLICYHOLDER.licenseNumber}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-navy">
            Active Motor Policies
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {MOCK_POLICIES.map((pol) => (
              <div
                key={pol.id}
                className="rounded-2xl border border-line bg-card p-5 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Car className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-navy">
                        {pol.vehicleMake} {pol.vehicleModel}
                      </p>
                      <p className="font-mono text-xs text-ink-secondary">
                        {pol.registrationNumber}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      pol.status === "Active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {pol.status}
                  </span>
                </div>
                <p className="mt-3 text-xs font-medium text-navy">
                  {pol.planName}
                </p>
                <p className="mt-1 text-xs text-ink-secondary">
                  {pol.coverageSummary}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-ink-muted">
                  <span className="font-mono">{pol.policyNumber}</span>
                  <span>Valid until {pol.validUntil}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
