"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  FileAudio,
  HelpCircle,
  IndianRupee,
  Info,
  MapPin,
  Quote,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useClaims } from "@/components/ClaimsProvider";
import { AudioPlayer } from "@/components/AudioControls";
import { ConfidenceIndicator, StepProgress } from "@/components/SharedUI";
import { MOCK_EXTRACTED_FIELDS, MOCK_TRANSCRIPT } from "@/lib/mock-data";
import type { ExtractedField } from "@/lib/types";

const FIELD_ICON_MAP: Record<ExtractedField["key"], typeof Calendar> = {
  incidentDate: Calendar,
  incidentTime: Clock,
  location: MapPin,
  claimType: CarFront,
  damagedParts: Wrench,
  estimatedLoss: IndianRupee,
};

const AVAILABLE_INFO = [
  "Incident date (23 December 2026)",
  "Incident time (7:00 PM)",
  "Incident location (MG Road, Kochi)",
  "Incident category (Vehicle Collision)",
  "Damaged parts (Rear bumper and boot)",
];

const MISSING_INFO = [
  "Vehicle registration number",
  "Was anyone injured?",
  "Was a police report filed?",
  "Is your vehicle currently drivable?",
];

const CONFIRMATION_INFO = [
  "Estimated repair cost (₹25,000 mentioned as approximate)",
  "Third-party vehicle involvement details",
];

export default function AnalysisPage() {
  const { draft, selectedPolicy } = useClaims();
  const transcript = draft.transcript || MOCK_TRANSCRIPT;
  const durationSeconds = draft.recording.durationSeconds || 24;
  const isDemo = draft.recording.isDemoRecording || !draft.recording.objectUrl;

  return (
    <AppShell
      headerTitle="Transcript & Extraction"
      headerSubtitle={`${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel} · Step 1 Complete`}
      backHref="/claims/new/record"
      backLabel="Recording"
      headerRightSlot={<StepProgress currentStep={2} compact />}
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
              Speech Analysis Summary
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
              Here&apos;s what we understood
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
              Review the transcript and extracted details from your explanation.
              Next, we&apos;ll ask a few quick questions to complete the missing
              fields.
            </p>
          </div>
          <Link
            href="/claims/new/clarification"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            Continue to Clarification
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Illustrative demo disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-xs leading-relaxed text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <span className="font-semibold">Illustrative Demo Data:</span> No
            speech-to-text model or backend service is running in this frontend
            preview. The transcript, extracted fields, and confidence scores
            below are realistic mock outputs demonstrating the ClaimVoice
            experience.
          </p>
        </div>

        {/* Transcript card */}
        <div className="rounded-2xl border border-line bg-card p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <FileAudio className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy">
                  Generated Voice Transcript
                </h2>
                <p className="text-xs text-ink-muted">
                  Illustrative demo transcription
                </p>
              </div>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
              Mock Demo Data
            </span>
          </div>

          <blockquote className="relative mt-5 rounded-xl border border-line bg-canvas px-5 py-4 text-[15px] leading-7 text-ink">
            <Quote className="mb-1.5 h-4 w-4 text-primary/60" aria-hidden="true" />
            <p>{transcript}</p>
          </blockquote>

          <div className="mt-4">
            <AudioPlayer
              src={draft.recording.objectUrl}
              durationSeconds={durationSeconds}
              isDemoRecording={isDemo}
              label="Source recording playback"
            />
          </div>
        </div>

        {/* Extracted Information grid */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-navy">
                Extracted Claim Information
              </h2>
              <p className="text-xs text-ink-muted">
                Structured entities parsed from your incident explanation with
                confidence indicators
              </p>
            </div>
            <span className="rounded-full border border-primary-border bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
              6 fields extracted
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_EXTRACTED_FIELDS.map((field) => {
              const Icon = FIELD_ICON_MAP[field.key];
              return (
                <div
                  key={field.key}
                  className="flex flex-col justify-between rounded-2xl border border-line bg-card p-5 shadow-card transition hover:border-primary-border hover:shadow-card-hover"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                        <Icon className="h-[18px] w-[18px]" />
                      </div>
                      <span className="text-xs font-medium uppercase tracking-[0.06em] text-ink-muted">
                        {field.label}
                      </span>
                    </div>
                    <p className="mt-3.5 text-lg font-semibold tracking-tight text-navy">
                      {field.value}
                    </p>
                    {field.note && (
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        {field.note}
                      </p>
                    )}
                  </div>
                  <div className="mt-4 border-t border-line pt-3">
                    <ConfidenceIndicator score={field.confidence} level={field.level} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Information completeness panel */}
        <section className="rounded-2xl border border-line bg-card p-6 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="text-base font-semibold text-navy">
                Information Completeness Check
              </h2>
              <p className="text-xs text-ink-muted">
                ClaimVoice compares extracted details against required motor
                claim fields
              </p>
            </div>
            <span className="rounded-full border border-line bg-canvas px-3 py-1 text-xs font-semibold text-navy">
              Ready for Clarification
            </span>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Available Information ({AVAILABLE_INFO.length})
              </div>
              <ul className="mt-3 space-y-2 text-xs text-emerald-950">
                {AVAILABLE_INFO.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50/55 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-red-800">
                <AlertCircle className="h-4 w-4 text-red-600" />
                Missing Information ({MISSING_INFO.length})
              </div>
              <ul className="mt-3 space-y-2 text-xs text-red-950">
                {MISSING_INFO.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-amber-800">
                <HelpCircle className="h-4 w-4 text-amber-600" />
                Needs Confirmation ({CONFIRMATION_INFO.length})
              </div>
              <ul className="mt-3 space-y-2 text-xs text-amber-950">
                {CONFIRMATION_INFO.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="flex flex-col-reverse items-stretch justify-between gap-3 rounded-2xl border border-line bg-card p-5 shadow-card sm:flex-row sm:items-center">
          <Link
            href="/claims/new/record"
            className="inline-flex items-center justify-center rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
          >
            Re-record Incident
          </Link>
          <Link
            href="/claims/new/clarification"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover"
          >
            Continue to Clarification
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
