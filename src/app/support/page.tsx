"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  HelpCircle,
  Mail,
  Mic,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";

const FAQS = [
  {
    q: "How does voice-based claim registration work?",
    a: "Simply record a natural explanation of the incident. ClaimVoice organizes key facts like date, location, and damage, asks quick follow-up questions for anything missing, and lets you review and edit everything before submitting.",
  },
  {
    q: "Does registering a claim automatically approve it?",
    a: "No. Registration submits your claim details for assessor review. Approval and settlement depend on policy verification and inspection.",
  },
  {
    q: "What if I am in a noisy environment or have no microphone?",
    a: "You can switch to demo audio mode during recording and answer any clarification question by typing directly into the text input.",
  },
  {
    q: "Can I edit information extracted from my voice recording?",
    a: "Yes. Every single field on the Review Claim screen is fully editable, with clear badges showing whether each field came from voice extraction, your clarification answers, or still needs confirmation.",
  },
];

export default function SupportPage() {
  return (
    <AppShell
      headerTitle="Help & Support"
      headerSubtitle="Assistance for motor insurance claims and ClaimVoice"
      showNewClaimButton
      maxWidthClass="max-w-5xl"
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy">
            Help &amp; Support
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Need help registering a claim or checking its status? Reach our
            claims desk anytime.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-navy">
              24×7 Claims Helpline
            </h2>
            <p className="mt-1 font-mono text-sm font-medium text-primary">
              1800-102-8472 (Demo)
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Roadside assistance &amp; emergency claim intimation.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Mail className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-navy">
              Claims Support Email
            </h2>
            <p className="mt-1 text-sm font-medium text-primary">
              claims@claimvoice.demo
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Include your claim reference number for faster assistance.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-navy">
              Review Turnaround
            </h2>
            <p className="mt-1 text-sm font-medium text-navy">
              Within 24–48 business hours
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Initial verification after registration is complete.
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-line bg-card p-6 shadow-card">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" />
            <h2 className="text-base font-semibold text-navy">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-5 divide-y divide-line">
            {FAQS.map((item) => (
              <div key={item.q} className="py-4 first:pt-0 last:pb-0">
                <h3 className="text-sm font-semibold text-navy">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-primary-border bg-primary-soft/60 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold text-navy">
                Ready to register a motor insurance claim?
              </p>
              <p className="text-xs text-ink-secondary">
                Explain the incident by voice in less than 3 minutes.
              </p>
            </div>
          </div>
          <Link
            href="/claims/new"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            <Mic className="h-4 w-4" />
            Start a New Claim
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
