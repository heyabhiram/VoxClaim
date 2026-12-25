"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Edit3,
  Mic,
  ShieldCheck,
  Square,
} from "lucide-react";
import { formatDuration } from "@/lib/mock-data";
import type { ClarificationAnswer, ClarificationQuestion } from "@/lib/types";
import { AudioWaveform } from "@/components/voice/AudioWaveform";

export interface QuestionCardProps {
  question: ClarificationQuestion;
  questionIndex: number;
  totalQuestions: number;
  existingAnswer?: ClarificationAnswer;
  policyRegistrationSuggestion?: string;
  onSaveAnswer: (answer: ClarificationAnswer) => void;
}

export function QuestionCard({
  question,
  questionIndex,
  totalQuestions,
  existingAnswer,
  policyRegistrationSuggestion,
  onSaveAnswer,
}: QuestionCardProps) {
  const [inputValue, setInputValue] = useState(existingAnswer?.value ?? "");
  const [inputMode, setInputMode] = useState<"voice" | "text" | "quick">(
    existingAnswer?.inputMode ?? "text"
  );
  const [simulatedTranscript, setSimulatedTranscript] = useState<string | null>(
    existingAnswer?.transcript ?? null
  );
  const [isEditing, setIsEditing] = useState(!existingAnswer?.confirmed);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const secondsRef = useRef(0);

  useEffect(() => {
    secondsRef.current = recordSeconds;
  }, [recordSeconds]);

  const stopMedia = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopMedia();
  }, [stopMedia]);

  const startVoiceAnswer = async () => {
    setValidationError(null);
    setRecordSeconds(0);
    setIsRecording(true);

    const canRecord =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (canRecord) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        recorderRef.current = recorder;
        recorder.start();
      } catch {
        // Continue with graceful demo voice capture
      }
    }

    timerRef.current = window.setInterval(() => {
      setRecordSeconds((prev) => prev + 1);
    }, 1000);
  };

  const stopVoiceAnswer = () => {
    const elapsed = Math.max(2, secondsRef.current);
    stopMedia();
    setIsRecording(false);
    setIsProcessing(true);

    window.setTimeout(() => {
      const text =
        question.id === "q-reg" && policyRegistrationSuggestion
          ? policyRegistrationSuggestion
          : question.simulatedVoiceAnswer;
      setSimulatedTranscript(text);
      setInputValue(text);
      setInputMode("voice");
      setIsProcessing(false);
      setIsEditing(true);
    }, 650);
    setRecordSeconds(elapsed);
  };

  const handleConfirm = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setValidationError("Please provide or record an answer before continuing.");
      return;
    }
    setValidationError(null);
    setIsEditing(false);
    onSaveAnswer({
      questionId: question.id,
      value: trimmed,
      inputMode,
      transcript: inputMode === "voice" ? simulatedTranscript ?? trimmed : undefined,
      confirmed: true,
      audioDuration: inputMode === "voice" ? Math.max(2, recordSeconds) : undefined,
    });
  };

  const handleQuickSelect = (option: string) => {
    setValidationError(null);
    setInputValue(option);
    setInputMode("quick");
    setSimulatedTranscript(null);
  };

  const suggestion =
    question.id === "q-reg" ? policyRegistrationSuggestion : question.suggestedValue;

  return (
    <div className="rounded-2xl border border-line bg-card p-6 shadow-card sm:p-8">
      {/* Assistant header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy text-white">
            <ShieldCheck className="h-4 w-4 text-[#5eead4]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-navy">
              ClaimVoice Guided Assistant
            </p>
            <p className="text-[11px] text-ink-muted">
              Question {questionIndex + 1} of {totalQuestions}
            </p>
          </div>
        </div>

        {existingAnswer?.confirmed && !isEditing && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Confirmed
          </span>
        )}
      </div>

      {/* Assistant prompt bubble */}
      <div className="mt-5 rounded-xl border border-primary-border/70 bg-primary-soft/55 px-4 py-3.5">
        <p className="text-xs leading-relaxed text-ink-secondary">
          {question.assistantIntro}
        </p>
        <h2 className="mt-2 text-lg font-semibold tracking-tight text-navy sm:text-xl">
          {question.prompt}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">{question.helperText}</p>
      </div>

      {/* Confirmed read-only state */}
      {existingAnswer?.confirmed && !isEditing ? (
        <div className="mt-5 rounded-xl border border-line bg-canvas p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Your confirmed response{" "}
                {existingAnswer.inputMode === "voice"
                  ? "· Transcribed from voice (demo)"
                  : existingAnswer.inputMode === "quick"
                  ? "· Quick selection"
                  : "· Typed"}
              </p>
              <p className="mt-1.5 text-base font-semibold text-navy">
                {existingAnswer.value}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Voice recording bar */}
          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={isRecording ? stopVoiceAnswer : startVoiceAnswer}
                  disabled={isProcessing}
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-sm transition focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 disabled:opacity-50 ${
                    isRecording
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "bg-primary text-white hover:bg-primary-hover"
                  }`}
                  aria-label={
                    isRecording ? "Stop voice response" : "Record voice response"
                  }
                >
                  {isRecording ? (
                    <Square className="h-4 w-4 fill-current" />
                  ) : (
                    <Mic className="h-5 w-5" />
                  )}
                </button>
                <div>
                  <p className="text-sm font-semibold text-navy">
                    {isRecording
                      ? "Recording voice response…"
                      : isProcessing
                      ? "Generating simulated transcript…"
                      : "Answer with your voice"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {isRecording
                      ? `Elapsed ${formatDuration(recordSeconds)} · Click stop when finished`
                      : "Tap the microphone to respond naturally (demo transcription)"}
                  </p>
                </div>
              </div>

              {isRecording && (
                <div className="w-full sm:w-44">
                  <AudioWaveform active heightClass="h-9" barCount={18} />
                </div>
              )}
            </div>

            {simulatedTranscript && !isRecording && !isProcessing && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                <span className="font-semibold">Simulated transcript:</span>{" "}
                “{simulatedTranscript}” — you can edit the text below before
                confirming.
              </div>
            )}
          </div>

          {/* Quick choice chips when applicable */}
          {question.inputType === "choice" && question.options && (
            <div>
              <p className="mb-2 text-xs font-medium text-ink-muted">
                Quick select
              </p>
              <div className="flex flex-wrap gap-2">
                {question.options.map((option) => {
                  const selected =
                    inputValue.toLowerCase() === option.toLowerCase() ||
                    inputValue.toLowerCase().startsWith(option.toLowerCase());
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleQuickSelect(option)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-primary bg-primary text-white shadow-sm"
                          : "border-line bg-card text-navy hover:border-primary-border hover:bg-primary-soft/60"
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Suggested value pill */}
          {suggestion && inputValue !== suggestion && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span>From selected policy:</span>
              <button
                type="button"
                onClick={() => {
                  setInputValue(suggestion);
                  setInputMode("quick");
                  setValidationError(null);
                }}
                className="rounded-lg border border-primary-border bg-primary-soft px-2.5 py-1 font-mono text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
              >
                Use {suggestion}
              </button>
            </div>
          )}

          {/* Text input fallback */}
          <div>
            <label
              htmlFor={`q-input-${question.id}`}
              className="mb-1.5 block text-xs font-medium text-ink-secondary"
            >
              Or type / edit your answer
            </label>
            <input
              id={`q-input-${question.id}`}
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (inputMode !== "voice") setInputMode("text");
                setValidationError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleConfirm();
                }
              }}
              placeholder={question.placeholder ?? "Type your response here…"}
              className="w-full rounded-xl border border-line bg-card px-4 py-3 text-sm text-navy placeholder:text-ink-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {validationError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {validationError}
              </p>
            )}
          </div>

          {/* Submit button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isRecording || isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {existingAnswer?.confirmed
                ? "Update & Confirm Answer"
                : "Submit Answer"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
