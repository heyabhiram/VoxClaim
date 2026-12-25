"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  ClipboardCheck,
  MessageSquareText,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { StepProgress } from "@/components/ui/StepProgress";
import { MOCK_POLICIES } from "@/lib/mock-data";

const HOW_IT_WORKS = [
  {
    step: "Step 1",
    title: "Describe Incident",
    description:
      "Record a short voice note in your own words explaining when, where, and how the incident happened.",
    icon: Mic,
  },
  {
    step: "Step 2",
    title: "Answer Questions",
    description:
      "We extract key details and only ask quick follow-up questions for anything missing or unclear.",
    icon: MessageSquareText,
  },
  {
    step: "Step 3",
    title: "Review Claim",
    description:
      "Check and edit your structured claim form, attach supporting documents, and confirm submission.",
    icon: ClipboardCheck,
  },
];

export default function StartNewClaimPage() {
  const router = useRouter();
  const { draft, setSelectedPolicyId, resetDraftForNewClaim } = useClaims();

  const handleContinue = () => {
    // If previous draft was already submitted, start a clean new draft with the selected policy
    if (draft.submittedClaimId) {
      resetDraftForNewClaim(draft.selectedPolicyId);
    }
    router.push("/claims/new/record");
  };

  return (
    <AppShell
      headerTitle="New Motor Insurance Claim"
      headerSubtitle="Voice-assisted claim registration"
      backHref="/dashboard"
      backLabel="Dashboard"
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-8">
        {/* Intro heading */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary-border bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            Guided Voice Registration
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Motor Insurance Claim Registration
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
            Instead of completing a lengthy claim form from scratch, simply
            describe the incident by voice. ClaimVoice organizes your recording
            into a structured claim draft that you can review and edit before
            submitting.
          </p>
        </div>

        {/* Visual 3-step overview */}
        <section aria-label="How voice registration works" className="space-y-4">
          <StepProgress currentStep={1} />
          <div className="grid gap-4 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-line bg-card p-5 shadow-card"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    {item.step}
                  </p>
                  <h2 className="mt-0.5 text-[15px] font-semibold text-navy">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Policy selection */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-navy">
              Select Insured Vehicle & Policy
            </h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              Choose the motor policy associated with this incident.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {MOCK_POLICIES.map((policy) => {
              const selected = draft.selectedPolicyId === policy.id;
              return (
                <button
                  key={policy.id}
                  type="button"
                  onClick={() => setSelectedPolicyId(policy.id)}
                  aria-pressed={selected}
                  className={`group flex flex-col rounded-2xl border p-5 text-left transition-all ${
                    selected
                      ? "border-primary bg-card shadow-card-hover ring-2 ring-primary/15"
                      : "border-line bg-card shadow-card hover:border-line-strong"
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          selected
                            ? "bg-primary text-white"
                            : "bg-subtle text-navy"
                        }`}
                      >
                        <Car className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-base font-semibold text-navy">
                          {policy.vehicleMake} {policy.vehicleModel}
                        </p>
                        <p className="font-mono text-xs font-medium text-ink-secondary">
                          {policy.registrationNumber}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                        selected
                          ? "border-primary bg-primary text-white"
                          : "border-line-strong bg-card text-transparent"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="mt-4 grid w-full grid-cols-2 gap-3 rounded-xl border border-line bg-canvas p-3.5 text-xs">
                    <div>
                      <p className="text-ink-muted">Policy Number</p>
                      <p className="mt-0.5 font-mono font-semibold text-navy">
                        {policy.policyNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Valid Until</p>
                      <p className="mt-0.5 font-semibold text-navy">
                        {policy.validUntil}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">IDV Coverage</p>
                      <p className="mt-0.5 font-semibold text-navy">
                        {policy.insuredDeclaredValue}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Policy Status</p>
                      <p
                        className={`mt-0.5 font-semibold ${
                          policy.status === "Active"
                            ? "text-emerald-700"
                            : "text-amber-700"
                        }`}
                      >
                        {policy.status}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 w-full space-y-1.5">
                    <p className="text-xs font-semibold text-navy">
                      {policy.planName}
                    </p>
                    <p className="text-xs leading-relaxed text-ink-secondary">
                      {policy.coverageSummary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom action bar */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-3 rounded-2xl border border-line bg-card p-5 shadow-card sm:flex-row sm:items-center">
          <p className="text-xs text-ink-muted">
            Demo note: Voice transcription and structured extraction in the next
            steps use illustrative mock data.
          </p>
          <button
            type="button"
            onClick={handleContinue}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            Continue to Voice Registration
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </AppShell>
  );
}
