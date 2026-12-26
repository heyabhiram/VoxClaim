"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  CLARIFICATION_QUESTIONS,
  MOCK_EXTRACTED_FIELDS,
  MOCK_TRANSCRIPT,
  formatDuration,
} from "@/lib/mock-data";
import type {
  ClarificationAnswer,
  DraftClaimFormData,
  ExtractedField,
  RecordingMetadata,
} from "@/lib/types";
import { AudioPlayer, AudioWaveform } from "@/components/AudioControls";

type RecorderPhase = "idle" | "recording" | "paused" | "recorded";

interface PendingRecording {
  objectUrl: string | null;
  audioBlob: Blob | null;
  durationSeconds: number;
  isDemoRecording: boolean;
  mimeType: string | null;
}

interface AgentMessage {
  id: string;
  sender: "agent";
  text: string;
  timestamp: string;
  extractedFields?: ExtractedField[];
  missingItems?: string[];
  isComplete?: boolean;
}

interface UserAudioMessage {
  id: string;
  sender: "user";
  audioUrl: string | null;
  durationSeconds: number;
  isDemoRecording: boolean;
  transcript: string;
  timestamp: string;
  label: string;
}

type ChatMessage = AgentMessage | UserAudioMessage;

const WELCOME_MESSAGE: AgentMessage = {
  id: "agent-welcome",
  sender: "agent",
  text: "Hello! I'm your ClaimVoice assistant. Please tap the microphone below and describe what happened in your own words — including when, where, what was damaged, and if anyone else was involved.",
  timestamp: "Just now",
};

function timeNow() {
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export function VoiceChat({
  policyRegistrationNumber,
  onInitialRecordingSubmit,
  onClarificationAnswer,
  onAnalysisReady,
}: {
  policyRegistrationNumber: string;
  onInitialRecordingSubmit: (metadata: RecordingMetadata) => void;
  onClarificationAnswer: (
    answer: ClarificationAnswer,
    fieldKey: keyof DraftClaimFormData,
    mappedValue: string
  ) => void;
  onAnalysisReady?: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [readAloud, setReadAloud] = useState(true);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [openTranscripts, setOpenTranscripts] = useState<Record<string, boolean>>({});

  // -1 = initial incident story, 0..N-1 = follow-up question index, N = complete
  const [stepIndex, setStepIndex] = useState(-1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Voice recording state
  const [phase, setPhase] = useState<RecorderPhase>("idle");
  const [duration, setDuration] = useState(0);
  const [pending, setPending] = useState<PendingRecording | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [liveLevels, setLiveLevels] = useState<number[]>([]);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const durationRef = useRef(0);
  const demoActiveRef = useRef(false);
  const readAloudRef = useRef(readAloud);
  const endRef = useRef<HTMLDivElement | null>(null);
  const blobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  useEffect(() => {
    readAloudRef.current = readAloud;
  }, [readAloud]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isAnalyzing, phase]);

  // Helper: stop timer, mic stream, and waveform analyser
  const stopHardware = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setLiveLevels([]);
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setSpeakingId(id);
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
  }, []);

  // Cleanup everything on unmount
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      stopHardware();
      stopSpeech();
      urls.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      });
    };
  }, [stopHardware, stopSpeech]);

  const startTimer = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => setDuration((d) => d + 1), 1000);
  };

  const startLiveWaveform = (stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        setLiveLevels(Array.from(data.slice(0, 22)).map((v) => Math.max(0.16, v / 255)));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Falls back to CSS animation automatically
    }
  };

  const startDemoRecording = () => {
    demoActiveRef.current = true;
    setIsDemoMode(true);
    setDuration(0);
    setPhase("recording");
    startTimer();
  };

  const handleStart = async () => {
    stopSpeech();
    setMicWarning(null);
    chunksRef.current = [];
    demoActiveRef.current = false;

    const supported =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (!supported) {
      setMicWarning("Microphone is unavailable in this browser. Using interactive demo recording mode.");
      startDemoRecording();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        const url = URL.createObjectURL(blob);
        blobUrlsRef.current.push(url);
        stopHardware();

        setPending({
          objectUrl: url,
          audioBlob: blob,
          durationSeconds: Math.max(1, durationRef.current),
          isDemoRecording: false,
          mimeType: mime,
        });
        setIsDemoMode(false);
        setPhase("recorded");
      };

      recorderRef.current = recorder;
      recorder.start(250);
      setIsDemoMode(false);
      setDuration(0);
      setPhase("recording");
      startLiveWaveform(stream);
      startTimer();
    } catch {
      setMicWarning("Microphone permission denied or no mic detected. Continuing in demo recording mode.");
      startDemoRecording();
    }
  };

  const handlePauseOrResume = () => {
    if (phase === "recording") {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (!demoActiveRef.current && recorderRef.current?.state === "recording") {
        recorderRef.current.pause();
      }
      setPhase("paused");
    } else {
      if (!demoActiveRef.current && recorderRef.current?.state === "paused") {
        recorderRef.current.resume();
      }
      startTimer();
      setPhase("recording");
    }
  };

  const handleStop = () => {
    if (demoActiveRef.current) {
      demoActiveRef.current = false;
      stopHardware();
      const finalDuration = Math.max(stepIndex === -1 ? 18 : 5, durationRef.current);
      setDuration(finalDuration);
      setPending({
        objectUrl: null,
        audioBlob: null,
        durationSeconds: finalDuration,
        isDemoRecording: true,
        mimeType: null,
      });
      setPhase("recorded");
      return;
    }

    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      stopHardware();
      setPhase("idle");
    }
  };

  const handleUseSample = () => {
    stopSpeech();
    stopHardware();
    demoActiveRef.current = false;
    setMicWarning(null);
    const secs = stepIndex === -1 ? 24 : 6;
    setDuration(secs);
    setIsDemoMode(true);
    setPending({
      objectUrl: null,
      audioBlob: null,
      durationSeconds: secs,
      isDemoRecording: true,
      mimeType: null,
    });
    setPhase("recorded");
  };

  const handleDiscard = () => {
    stopHardware();
    demoActiveRef.current = false;
    setPending(null);
    setDuration(0);
    setIsDemoMode(false);
    setPhase("idle");
  };

  const pushAgentMessage = (msg: Omit<AgentMessage, "sender" | "timestamp">) => {
    const full: AgentMessage = { ...msg, sender: "agent", timestamp: timeNow() };
    setMessages((prev) => [...prev, full]);
    if (readAloudRef.current) speak(full.id, full.text);
  };

  const handleSubmitVoice = () => {
    if (!pending) return;

    const currentStep = stepIndex;
    const isInitial = currentStep === -1;

    // ------------------------------------------------------------------
    // BACKEND INTEGRATION POINT (see /steps.md):
    // When pending.audioBlob exists, upload it via FormData to FastAPI:
    //   isInitial -> POST /api/claims/analyze-audio
    //   follow-up -> POST /api/claims/answer-audio (with questionId, fieldKey)
    // Replace the mock transcript / extractedFields below with API JSON.
    // ------------------------------------------------------------------
    const transcript = isInitial
      ? MOCK_TRANSCRIPT
      : CLARIFICATION_QUESTIONS[currentStep].id === "q-reg"
      ? policyRegistrationNumber
      : CLARIFICATION_QUESTIONS[currentStep].simulatedVoiceAnswer;

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${Date.now()}`,
        sender: "user",
        audioUrl: pending.objectUrl,
        durationSeconds: pending.durationSeconds,
        isDemoRecording: pending.isDemoRecording,
        transcript,
        timestamp: timeNow(),
        label: isInitial ? "Incident explanation" : `Answer ${currentStep + 1}`,
      },
    ]);

    setPending(null);
    setDuration(0);
    setIsDemoMode(false);
    setPhase("idle");
    setMicWarning(null);
    setIsAnalyzing(true);

    if (isInitial) {
      onInitialRecordingSubmit({
        hasRecording: true,
        durationSeconds: pending.durationSeconds,
        isDemoRecording: pending.isDemoRecording,
        recordedAt: new Date().toISOString(),
        mimeType: pending.mimeType,
        objectUrl: pending.objectUrl,
        audioBlob: pending.audioBlob,
      });

      window.setTimeout(() => {
        setIsAnalyzing(false);
        setStepIndex(0);
        pushAgentMessage({
          id: `agent-analysis-${Date.now()}`,
          text: `Thank you. I've analyzed your recording and extracted the key details below. A few required details are still missing — let's start with the first one: ${CLARIFICATION_QUESTIONS[0].prompt}`,
          extractedFields: MOCK_EXTRACTED_FIELDS,
          missingItems: [
            "Vehicle registration number",
            "Was anyone injured?",
            "Police report status",
            "Is the vehicle drivable?",
          ],
        });
        onAnalysisReady?.();
      }, 950);
    } else {
      const q = CLARIFICATION_QUESTIONS[currentStep];
      onClarificationAnswer(
        {
          questionId: q.id,
          value: transcript,
          inputMode: "voice",
          transcript,
          confirmed: true,
          audioDuration: pending.durationSeconds,
        },
        q.fieldKey,
        transcript
      );

      const nextIdx = currentStep + 1;
      window.setTimeout(() => {
        setIsAnalyzing(false);
        if (nextIdx < CLARIFICATION_QUESTIONS.length) {
          setStepIndex(nextIdx);
          pushAgentMessage({
            id: `agent-q-${nextIdx}-${Date.now()}`,
            text: `Got it, I've noted that. Next question (${nextIdx + 1} of ${CLARIFICATION_QUESTIONS.length}): ${CLARIFICATION_QUESTIONS[nextIdx].prompt}`,
          });
        } else {
          setStepIndex(CLARIFICATION_QUESTIONS.length);
          pushAgentMessage({
            id: `agent-complete-${Date.now()}`,
            text: "Thank you! I now have all the required details from your voice recordings to prepare your structured claim form. You can review, edit any field, upload supporting documents, and submit when ready.",
            isComplete: true,
          });
        }
      }, 750);
    }
  };

  const handleReset = () => {
    stopSpeech();
    stopHardware();
    demoActiveRef.current = false;
    setMessages([WELCOME_MESSAGE]);
    setOpenTranscripts({});
    setStepIndex(-1);
    setPending(null);
    setDuration(0);
    setPhase("idle");
    setIsAnalyzing(false);
    setMicWarning(null);
  };

  const isCompleted = stepIndex >= CLARIFICATION_QUESTIONS.length;
  const promptHint =
    stepIndex === -1
      ? "Describe the accident in your own words"
      : isCompleted
      ? "All questions answered"
      : CLARIFICATION_QUESTIONS[stepIndex].prompt;

  return (
    <div className="flex h-[680px] max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      {/* Header with Read Aloud toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
            <ShieldCheck className="h-[18px] w-[18px] text-[#5eead4]" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-navy">ClaimVoice Assistant</p>
              <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 sm:inline-flex">
                Demo Transcription
              </span>
            </div>
            <p className="truncate text-xs text-ink-muted">
              {isAnalyzing
                ? "Analyzing voice recording…"
                : isCompleted
                ? "Ready for final review"
                : stepIndex === -1
                ? "Waiting for your incident explanation"
                : `Follow-up ${stepIndex + 1} of ${CLARIFICATION_QUESTIONS.length}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-2.5 text-xs font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
              title="Restart conversation"
              aria-label="Restart conversation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setReadAloud((prev) => {
                if (prev) stopSpeech();
                return !prev;
              });
            }}
            aria-pressed={readAloud}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
              readAloud
                ? "border-primary-border bg-primary-soft text-primary hover:bg-[#e1f2f0]"
                : "border-line bg-canvas text-ink-secondary hover:bg-subtle hover:text-navy"
            }`}
          >
            {readAloud ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{readAloud ? "Read Aloud: On" : "Read Aloud: Off"}</span>
          </button>
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 space-y-5 overflow-y-auto bg-canvas/70 px-4 py-5 sm:px-6">
        {messages.map((msg) => {
          if (msg.sender === "agent") {
            const isSpeaking = speakingId === msg.id;
            return (
              <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                  <ShieldCheck className="h-4 w-4 text-[#5eead4]" />
                </div>

                <div className="max-w-[88%] space-y-2.5 sm:max-w-[80%]">
                  <div className="rounded-2xl rounded-tl-md border border-line bg-card p-4 shadow-card">
                    <p className="text-sm leading-relaxed text-ink">{msg.text}</p>

                    {msg.extractedFields && (
                      <div className="mt-4 space-y-2.5 border-t border-line pt-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                            Extracted Details (Demo)
                          </span>
                          <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10.5px] font-medium text-primary">
                            {msg.extractedFields.length} captured
                          </span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {msg.extractedFields.map((field) => (
                            <div
                              key={field.key}
                              className="rounded-xl border border-line bg-canvas px-3 py-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10.5px] font-medium text-ink-muted">
                                  {field.label}
                                </span>
                                <span
                                  className={`text-[10px] font-semibold tabular-nums ${
                                    field.level === "high" ? "text-emerald-700" : "text-amber-700"
                                  }`}
                                >
                                  {field.confidence}%
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs font-semibold text-navy">
                                {field.value}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.missingItems && msg.missingItems.length > 0 && (
                      <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-amber-800">
                          Still needed
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {msg.missingItems.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-amber-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-amber-900"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.isComplete && (
                      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-line pt-4">
                        <Link
                          href="/claims/new/review"
                          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-hover"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Review &amp; Submit Claim
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href="/claims/new/analysis"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-medium text-navy transition hover:bg-subtle"
                        >
                          View Full Analysis
                        </Link>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-3 pt-1 text-[11px] text-ink-muted">
                      <span>{msg.timestamp}</span>
                      <button
                        type="button"
                        onClick={() => (isSpeaking ? stopSpeech() : speak(msg.id, msg.text))}
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium transition ${
                          isSpeaking ? "bg-primary-soft text-primary" : "hover:bg-subtle hover:text-navy"
                        }`}
                        aria-label={isSpeaking ? "Stop reading reply" : "Read this reply aloud"}
                      >
                        {isSpeaking ? (
                          <>
                            <Square className="h-2.5 w-2.5 fill-current" />
                            Speaking…
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            Listen
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          const transcriptOpen = Boolean(openTranscripts[msg.id]);
          return (
            <div key={msg.id} className="flex flex-col items-end">
              <div className="w-[70%] rounded-2xl rounded-tr-md bg-navy p-3.5 text-white shadow-card sm:p-4">
                <div className="mb-2 flex items-center justify-between gap-2 text-[11px] text-white/70">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Mic className="h-3 w-3 text-[#7ee8de]" />
                    {msg.label}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                <AudioPlayer
                  src={msg.audioUrl}
                  durationSeconds={msg.durationSeconds}
                  isDemoRecording={msg.isDemoRecording}
                  variant="user"
                />

                <div className="mt-2.5 border-t border-white/12 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenTranscripts((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }))
                    }
                    aria-expanded={transcriptOpen}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90 transition hover:bg-white/18 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    <FileText className="h-3 w-3 text-[#7ee8de]" />
                    <span>{transcriptOpen ? "Hide Transcript" : "Transcript"}</span>
                    {transcriptOpen ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>

                  {transcriptOpen && (
                    <div className="mt-2 rounded-xl bg-white/8 px-3 py-2.5 text-xs leading-relaxed text-white/90">
                      <p>&ldquo;{msg.transcript}&rdquo;</p>
                      <p className="mt-1 text-[10px] text-white/55">
                        Illustrative demo transcription
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isAnalyzing && (
          <div className="flex items-start gap-2.5 sm:gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-white">
              <ShieldCheck className="h-4 w-4 text-[#5eead4]" />
            </div>
            <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-line bg-card px-4 py-3 text-xs font-medium text-ink-secondary shadow-card">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
              <span>
                {stepIndex === -1
                  ? "Transcribing & analyzing your recording…"
                  : "Processing your voice answer…"}
              </span>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Voice-Only Composer */}
      <div className="border-t border-line bg-card px-4 py-3.5 sm:px-5 sm:py-4">
        {micWarning && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{micWarning}</span>
          </div>
        )}

        {isCompleted ? (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>All required voice details captured — ready for review.</span>
            </div>
            <Link
              href="/claims/new/review"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover sm:w-auto"
            >
              Review &amp; Submit Claim
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : phase === "idle" ? (
          <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:justify-between">
            <div className="flex w-full items-center gap-3 sm:w-auto">
              <button
                type="button"
                onClick={handleStart}
                disabled={isAnalyzing}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
              >
                <Mic className="h-4 w-4" />
                Record Voice Reply
              </button>
              <button
                type="button"
                onClick={handleUseSample}
                disabled={isAnalyzing}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas px-3.5 py-3 text-xs font-medium text-navy transition hover:bg-subtle disabled:opacity-50"
                title="Load simulated demo voice clip without microphone"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="hidden sm:inline">Sample Audio</span>
                <span className="sm:hidden">Demo</span>
              </button>
            </div>
            <p className="w-full truncate text-center text-xs text-ink-muted sm:w-auto sm:max-w-[260px] sm:text-right">
              {promptHint}
            </p>
          </div>
        ) : phase === "recording" || phase === "paused" ? (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <div className="flex w-full items-center gap-3 rounded-xl border border-primary-border bg-primary-soft/60 px-3.5 py-2 sm:w-[70%]">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  phase === "recording" ? "animate-pulse bg-red-500" : "bg-amber-500"
                }`}
              />
              <div className="min-w-0 flex-1">
                <AudioWaveform
                  active={phase === "recording"}
                  paused={phase === "paused"}
                  levels={isDemoMode ? undefined : liveLevels}
                />
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-navy">
                {formatDuration(duration)}
              </span>
            </div>

            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              <button
                type="button"
                onClick={handlePauseOrResume}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-3.5 py-2.5 text-xs font-semibold text-navy transition hover:bg-subtle sm:flex-none"
              >
                {phase === "recording" ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Resume
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 sm:flex-none"
              >
                <Square className="h-3 w-3 fill-current" />
                Stop
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-[70%] rounded-xl border border-line bg-canvas px-3 py-2.5">
              <AudioPlayer
                src={pending?.objectUrl ?? null}
                durationSeconds={pending?.durationSeconds ?? duration}
                isDemoRecording={pending?.isDemoRecording ?? isDemoMode}
                variant="preview"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleDiscard}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2.5 text-xs font-medium text-ink-secondary transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                aria-label="Discard and retake recording"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Retake</span>
              </button>
              <button
                type="button"
                onClick={handleSubmitVoice}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-hover"
              >
                <Send className="h-3.5 w-3.5" />
                Submit Voice
              </button>
            </div>
          </div>
        )}

        <div className="mt-2.5 flex items-center justify-between gap-2 text-[10.5px] text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3 w-3 text-primary" />
            Voice-only intake · Recordings stay local in this demo
          </span>
          <span className="hidden sm:inline">
            {readAloud ? "Agent replies read aloud automatically" : "Text-only agent replies"}
          </span>
        </div>
      </div>
    </div>
  );
}
