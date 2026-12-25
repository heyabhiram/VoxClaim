"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  MessageSquareCheck,
} from "lucide-react";
import type { ClarificationAnswer, ClarificationQuestion } from "@/lib/types";
import { QuestionCard } from "./QuestionCard";

export interface ClarificationChatProps {
  questions: ClarificationQuestion[];
  answers: Record<string, ClarificationAnswer>;
  policyRegistrationSuggestion: string;
  onSaveAnswer: (
    question: ClarificationQuestion,
    answer: ClarificationAnswer
  ) => void;
}

export function ClarificationChat({
  questions,
  answers,
  policyRegistrationSuggestion,
  onSaveAnswer,
}: ClarificationChatProps) {
  const [currentIndex, setCurrentIndex] = useState(() => {
    const firstUnanswered = questions.findIndex(
      (q) => !answers[q.id]?.confirmed
    );
    return firstUnanswered >= 0 ? firstUnanswered : 0;
  });

  const answeredCount = questions.filter((q) => answers[q.id]?.confirmed).length;
  const allAnswered = answeredCount === questions.length && questions.length > 0;
  const progressPct =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 100;
  const currentQuestion = questions[currentIndex];

  const handleSave = (answer: ClarificationAnswer) => {
    onSaveAnswer(currentQuestion, answer);
    // Advance smoothly to the next unanswered question if one exists
    const nextUnanswered = questions.findIndex(
      (q, idx) => idx > currentIndex && !answers[q.id]?.confirmed
    );
    if (nextUnanswered >= 0) {
      window.setTimeout(() => setCurrentIndex(nextUnanswered), 260);
    } else if (currentIndex < questions.length - 1) {
      window.setTimeout(() => setCurrentIndex(currentIndex + 1), 260);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {/* Main active question */}
      <div className="space-y-5">
        {/* Progress bar */}
        <div className="rounded-2xl border border-line bg-card px-5 py-4 shadow-card">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-navy">
              Clarification Progress
            </span>
            <span className="font-medium tabular-nums text-primary">
              {answeredCount} of {questions.length} answered ({progressPct}%)
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {currentQuestion && (
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            questionIndex={currentIndex}
            totalQuestions={questions.length}
            existingAnswer={answers[currentQuestion.id]}
            policyRegistrationSuggestion={policyRegistrationSuggestion}
            onSaveAnswer={handleSave}
          />
        )}

        {/* Prev / Next Navigation */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIndex((prev) =>
                  Math.min(questions.length - 1, prev + 1)
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-medium text-navy transition hover:bg-subtle"
            >
              Next Question
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/claims/new/review"
              className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                allAnswered
                  ? "bg-primary text-white shadow-sm hover:bg-primary-hover"
                  : "bg-navy text-white hover:bg-navy-hover"
              }`}
            >
              Review My Claim
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Ready banner when all questions completed */}
        {allAnswered && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <MessageSquareCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  Your claim information is ready for review.
                </p>
                <p className="mt-0.5 text-xs text-emerald-800">
                  We combined your original voice explanation with your
                  clarification responses into an editable claim form.
                </p>
              </div>
            </div>
            <Link
              href="/claims/new/review"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
            >
              Review My Claim
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Right sidebar: question checklist */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Clarification Checklist
          </h3>
          <ul className="mt-3.5 space-y-2">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const isCurrent = idx === currentIndex;
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                      isCurrent
                        ? "border-primary-border bg-primary-soft/60"
                        : "border-transparent hover:bg-canvas"
                    }`}
                  >
                    {ans?.confirmed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isCurrent ? "text-primary" : "text-slate-300"
                        }`}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs font-medium leading-snug ${
                          isCurrent ? "text-navy" : "text-ink-secondary"
                        }`}
                      >
                        {idx + 1}. {q.prompt}
                      </p>
                      {ans?.confirmed && (
                        <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-700">
                          {ans.value}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-canvas p-4 text-xs leading-relaxed text-ink-secondary">
          <p className="font-semibold text-navy">Why these questions?</p>
          <p className="mt-1">
            ClaimVoice skipped the incident date, time, location, category, and
            damaged parts because they were already extracted from your initial
            recording.
          </p>
        </div>
      </aside>
    </div>
  );
}
