"use client";

import { useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useClaims } from "@/components/providers/ClaimsProvider";
import { ClarificationChat } from "@/components/clarification/ClarificationChat";
import { StepProgress } from "@/components/ui/StepProgress";
import { CLARIFICATION_QUESTIONS } from "@/lib/mock-data";

export default function ClarificationPage() {
  const { draft, selectedPolicy, saveClarificationAnswer } = useClaims();

  // Dynamic filtering: never ask for fields already extracted from the original recording
  const activeQuestions = useMemo(() => {
    return CLARIFICATION_QUESTIONS.filter((question) => {
      if (
        question.skipIfExtractedKey &&
        draft.extractedKeys.includes(question.skipIfExtractedKey)
      ) {
        return false;
      }
      return true;
    });
  }, [draft.extractedKeys]);

  return (
    <AppShell
      headerTitle="Intelligent Clarification"
      headerSubtitle={`${selectedPolicy.vehicleMake} ${selectedPolicy.vehicleModel} · Guided Follow-Up`}
      backHref="/claims/new/analysis"
      backLabel="Analysis"
      headerRightSlot={<StepProgress currentStep={2} compact />}
      maxWidthClass="max-w-6xl"
    >
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">
            Step 2 of 3 · Answer Follow-Up Questions
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
            Let&apos;s fill in a few missing details
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
            Answer each short question by voice or text. Information already
            captured from your initial recording is automatically skipped.
          </p>
        </div>

        <ClarificationChat
          questions={activeQuestions}
          answers={draft.clarificationAnswers}
          policyRegistrationSuggestion={selectedPolicy.registrationNumber}
          onSaveAnswer={(question, answer) =>
            saveClarificationAnswer(answer, question.fieldKey, answer.value)
          }
        />
      </div>
    </AppShell>
  );
}
