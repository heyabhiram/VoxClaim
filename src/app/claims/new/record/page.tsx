"use client";

import { useState } from "react";
import {
  Car,
  CheckCircle2,
  Circle,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { StepProgress } from "@/components/ui/StepProgress";
import { VoiceChatRecorder } from "@/components/voice/VoiceChatRecorder";
import { CLARIFICATION_QUESTIONS } from "@/lib/mock-data";

export default function VoiceRecordPage() {
  const {
    draft,
    selectedPolicy,
    setRecording,
    saveClarificationAnswer,
  } = useClaims();
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const answeredCount = CLARIFICATION_QUESTIONS.filter(
    (q) => draft.clarificationAnswers[q.id]?.confirmed
  ).length;

  return (
    <AppShell
      headerTitle="New Motor Insurance Claim"
      headerSubtitle={`${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel} · ${selectedPolicy.registrationNumber}`}
      backHref="/claims/new"
      backLabel="Back"
      headerRightSlot={<StepProgress currentStep={1} compact />}
      maxWidthClass="max-w-7xl"
    >
      <div className="space-y-5">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
              Voice Claim Conversation
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-navy sm:text-[26px]">
              Tell us what happened
            </h1>
            <p className="mt-1 text-sm text-ink-secondary">
              Record and submit your voice explanation. Our assistant will
              analyze it and ask only for missing details.
            </p>
          </div>
        </div>

        {/* Main Chat + Live Intake Summary */}
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <VoiceChatRecorder
            policyRegistrationNumber={selectedPolicy.registrationNumber}
            onInitialRecordingSubmit={setRecording}
            onClarificationAnswer={saveClarificationAnswer}
            onAnalysisReady={() => setHasAnalyzed(true)}
          />

          <aside className="space-y-4">
            {/* Live Claim Checklist */}
            <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Claim Details Checklist
                </h2>
                <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-primary">
                  {(hasAnalyzed ? 1 : 0) + answeredCount}/
                  {CLARIFICATION_QUESTIONS.length + 1}
                </span>
              </div>

              <ul className="mt-3.5 space-y-2.5 text-xs">
                <li className="flex items-start gap-2.5">
                  {hasAnalyzed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  )}
                  <div>
                    <p
                      className={`font-medium ${
                        hasAnalyzed ? "text-navy" : "text-ink-secondary"
                      }`}
                    >
                      Incident explanation
                    </p>
                    <p className="text-[11px] text-ink-muted">
                      {hasAnalyzed
                        ? "6 fields extracted"
                        : "Date, location, damage"}
                    </p>
                  </div>
                </li>

                {CLARIFICATION_QUESTIONS.map((q) => {
                  const ans = draft.clarificationAnswers[q.id];
                  const done = Boolean(ans?.confirmed);
                  return (
                    <li key={q.id} className="flex items-start gap-2.5">
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`truncate font-medium ${
                            done ? "text-navy" : "text-ink-secondary"
                          }`}
                        >
                          {q.prompt}
                        </p>
                        {done && (
                          <p className="truncate text-[11px] font-medium text-emerald-700">
                            {ans.value}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Selected Policy Card */}
            <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                <Car className="h-3.5 w-3.5 text-primary" />
                Selected Policy
              </div>
              <p className="mt-2.5 text-sm font-semibold text-navy">
                {selectedPolicy.vehicleMake} {selectedPolicy.vehicleModel}
              </p>
              <p className="font-mono text-xs text-ink-secondary">
                {selectedPolicy.registrationNumber}
              </p>
              <p className="mt-2 border-t border-line pt-2 font-mono text-[11px] text-ink-muted">
                Policy: {selectedPolicy.policyNumber}
              </p>
            </div>

            {/* Privacy note */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-line bg-canvas p-4 text-xs leading-relaxed text-ink-secondary">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p>
                Your recording is processed securely to help prepare your
                insurance claim. Use the{" "}
                <span className="font-semibold text-navy">Read Aloud</span>{" "}
                button on the chat box to switch between voice + text replies or
                text only.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
