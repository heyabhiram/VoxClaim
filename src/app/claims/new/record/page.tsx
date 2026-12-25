"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Car,
  HelpCircle,
  MapPin,
  Users,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { StepProgress } from "@/components/ui/StepProgress";
import { VoiceRecorder } from "@/components/voice/VoiceRecorder";

const RECORDING_PROMPTS = [
  { icon: CalendarClock, text: "When did the accident happen?" },
  { icon: MapPin, text: "Where did it happen?" },
  { icon: HelpCircle, text: "What happened?" },
  { icon: Wrench, text: "What parts of your vehicle were damaged?" },
  { icon: Users, text: "Was anyone else involved?" },
];

export default function VoiceRecordPage() {
  const router = useRouter();
  const { draft, selectedPolicy, setRecording, clearRecording } = useClaims();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitRecording = () => {
    setIsSubmitting(true);
    window.setTimeout(() => {
      router.push("/claims/new/analysis");
    }, 850);
  };

  return (
    <AppShell
      headerTitle="New Motor Insurance Claim"
      headerSubtitle={`${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel} · ${selectedPolicy.registrationNumber}`}
      backHref="/claims/new"
      backLabel="Back"
      headerRightSlot={<StepProgress currentStep={1} compact />}
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-6">
        {/* Heading */}
        <div className="text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            Step 1 of 3 · Voice Explanation
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Tell us what happened
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
            Describe the accident naturally. You don&apos;t need to worry about
            filling in individual fields. We&apos;ll help organize the
            information.
          </p>
        </div>

        {/* Main layout: Recorder + helpful prompt sidebar */}
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <VoiceRecorder
            initialRecording={draft.recording}
            onRecordingComplete={setRecording}
            onClearRecording={clearRecording}
            onSubmitRecording={handleSubmitRecording}
            isSubmitting={isSubmitting}
          />

          <aside className="space-y-4">
            {/* Useful information guide */}
            <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <h2 className="text-sm font-semibold text-navy">
                Helpful details to mention
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                You don&apos;t have to cover everything — we&apos;ll ask quick
                follow-ups for anything missed.
              </p>
              <ul className="mt-4 space-y-2.5">
                {RECORDING_PROMPTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.text}
                      className="flex items-start gap-2.5 rounded-xl bg-canvas px-3 py-2.5 text-xs font-medium text-ink"
                    >
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Selected vehicle summary card */}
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
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
