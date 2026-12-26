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
  ClarificationQuestion,
  DraftClaimFormData,
  ExtractedField,
  RecordingMetadata,
} from "@/lib/types";
import { AudioWaveform } from "./AudioWaveform";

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

export interface VoiceChatRecorderProps {
  policyRegistrationNumber: string;
  onInitialRecordingSubmit: (metadata: RecordingMetadata) => void;
  onClarificationAnswer: (
    answer: ClarificationAnswer,
    fieldKey: keyof DraftClaimFormData,
    mappedValue: string
  ) => void;
  onAnalysisReady?: () => void;
}

const BUBBLE_WAVE_BARS = [
  28, 48, 72, 42, 86, 62, 36, 94, 58, 76, 44, 88, 66, 38, 82, 54, 70, 46, 90,
  60, 34, 74, 52, 68, 40, 80, 56, 32,
];

function formatTimeNow(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function BubbleAudioPlayer({
  src,
  durationSeconds,
  isDemoRecording,
  variant = "user",
}: {
  src: string | null;
  durationSeconds: number;
  isDemoRecording: boolean;
  variant?: "user" | "preview";
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [loadedDuration, setLoadedDuration] = useState<number | null>(null);
  const resolvedDuration = loadedDuration ?? Math.max(1, durationSeconds);

  useEffect(() => {
    if (src || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 0.2 >= resolvedDuration) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 0.2;
      });
    }, 200);
    return () => window.clearInterval(timer);
  }, [src, isPlaying, resolvedDuration]);

  const togglePlay = async () => {
    if (src && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentTime >= resolvedDuration) setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const progress = Math.min(100, (currentTime / resolvedDuration) * 100);
  const isUser = variant === "user";

  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) {
              setLoadedDuration(dur);
            }
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          className="hidden"
        />
      )}

      <button
        type="button"
        onClick={togglePlay}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm transition focus:outline-none focus-visible:ring-2 ${
          isUser
            ? "bg-white text-navy hover:bg-primary-soft focus-visible:ring-white/50"
            : "bg-navy text-white hover:bg-primary focus-visible:ring-primary/40"
        }`}
        aria-label={isPlaying ? "Pause voice message" : "Play voice message"}
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        )}
      </button>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div
          className="flex h-6 items-center gap-[2.5px]"
          aria-hidden="true"
        >
          {BUBBLE_WAVE_BARS.map((height, idx) => {
            const pct = ((idx + 1) / BUBBLE_WAVE_BARS.length) * 100;
            const active = pct <= progress;
            return (
              <span
                key={idx}
                className={`flex-1 rounded-full transition-colors ${
                  isUser
                    ? active
                      ? "bg-[#7ee8de]"
                      : "bg-white/30"
                    : active
                    ? "bg-primary"
                    : "bg-slate-300"
                }`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span
            className={`font-mono tabular-nums ${
              isUser ? "text-white/80" : "text-ink-muted"
            }`}
          >
            {formatDuration(currentTime)} / {formatDuration(resolvedDuration)}
          </span>
          {isDemoRecording && (
            <span
              className={`rounded px-1.5 py-0.5 text-[9.5px] font-medium ${
                isUser
                  ? "bg-white/15 text-white/90"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              Demo Audio
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

const WELCOME_MESSAGE: AgentMessage = {
  id: "agent-welcome",
  sender: "agent",
  text: "Hello! I'm your ClaimVoice assistant. Please tap the microphone below and describe what happened in your own words — including when, where, what was damaged, and if anyone else was involved.",
  timestamp: "Just now",
};

export function VoiceChatRecorder({
  policyRegistrationNumber,
  onInitialRecordingSubmit,
  onClarificationAnswer,
  onAnalysisReady,
}: VoiceChatRecorderProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [readAloud, setReadAloud] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(
    null
  );
  const [expandedTranscripts, setExpandedTranscripts] = useState<
    Record<string, boolean>
  >({});

  // Conversation step: -1 = waiting for initial incident explanation,
  // 0..N-1 = waiting for CLARIFICATION_QUESTIONS[idx],
  // N = complete
  const [stepIndex, setStepIndex] = useState(-1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Voice recorder state
  const [phase, setPhase] = useState<RecorderPhase>("idle");
  const [duration, setDuration] = useState(0);
  const [pending, setPending] = useState<PendingRecording | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [liveLevels, setLiveLevels] = useState<number[]>([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const durationRef = useRef(0);
  const demoActiveRef = useRef(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const readAloudRef = useRef(readAloud);
  const createdUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  useEffect(() => {
    readAloudRef.current = readAloud;
  }, [readAloud]);

  // Auto-scroll to latest chat message
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isAnalyzing, phase]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, []);

  const speakText = useCallback((messageId: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeakingMessageId(messageId);
    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);
    window.speechSynthesis.speak(utterance);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopAnalyser = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setLiveLevels([]);
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      stopTimer();
      stopAnalyser();
      stopStream();
      stopSpeech();
      urls.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      });
    };
  }, [stopAnalyser, stopSpeech, stopStream, stopTimer]);

  const toggleReadAloud = () => {
    setReadAloud((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeech();
      }
      return next;
    });
  };

  const pushAgentMessage = useCallback(
    (msg: Omit<AgentMessage, "timestamp" | "sender">) => {
      const full: AgentMessage = {
        ...msg,
        sender: "agent",
        timestamp: formatTimeNow(),
      };
      setMessages((prev) => [...prev, full]);
      if (readAloudRef.current) {
        speakText(full.id, full.text);
      }
    },
    [speakText]
  );

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = window.setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, [stopTimer]);

  const startAnalyser = useCallback((stream: MediaStream) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const bars = Array.from(data.slice(0, 22)).map((v) =>
          Math.max(0.16, v / 255)
        );
        setLiveLevels(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Fallback to CSS animation
    }
  }, []);

  const startDemoCapture = useCallback(() => {
    demoActiveRef.current = true;
    setIsDemoMode(true);
    setDuration(0);
    setPhase("recording");
    startTimer();
  }, [startTimer]);

  const handleStart = async () => {
    stopSpeech();
    setMicWarning(null);
    chunksRef.current = [];
    demoActiveRef.current = false;

    const canRecord =
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof MediaRecorder !== "undefined";

    if (!canRecord) {
      setMicWarning(
        "Microphone is unavailable in this browser. Using interactive demo recording mode."
      );
      startDemoCapture();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        const url = URL.createObjectURL(blob);
        createdUrlsRef.current.push(url);
        stopStream();
        stopAnalyser();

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

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsDemoMode(false);
      setDuration(0);
      setPhase("recording");
      startAnalyser(stream);
      startTimer();
    } catch {
      setMicWarning(
        "Microphone permission denied or no mic detected. Continuing in demo recording mode."
      );
      startDemoCapture();
    }
  };

  const handlePause = () => {
    stopTimer();
    if (
      !demoActiveRef.current &&
      mediaRecorderRef.current?.state === "recording"
    ) {
      mediaRecorderRef.current.pause();
    }
    setPhase("paused");
  };

  const handleResume = () => {
    if (!demoActiveRef.current && mediaRecorderRef.current?.state === "paused") {
      mediaRecorderRef.current.resume();
    }
    startTimer();
    setPhase("recording");
  };

  const handleStop = () => {
    stopTimer();
    stopAnalyser();

    if (demoActiveRef.current) {
      demoActiveRef.current = false;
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

    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      stopStream();
      setPhase("idle");
    }
  };

  const handleUseSampleAudio = () => {
    stopSpeech();
    stopTimer();
    stopAnalyser();
    stopStream();
    demoActiveRef.current = false;
    setMicWarning(null);
    const sampleDuration = stepIndex === -1 ? 24 : 6;
    setDuration(sampleDuration);
    setIsDemoMode(true);
    setPending({
      objectUrl: null,
      audioBlob: null,
      durationSeconds: sampleDuration,
      isDemoRecording: true,
      mimeType: null,
    });
    setPhase("recorded");
  };

  const handleDiscardPending = () => {
    stopTimer();
    stopAnalyser();
    stopStream();
    demoActiveRef.current = false;
    setPending(null);
    setDuration(0);
    setIsDemoMode(false);
    setPhase("idle");
  };

  const getSimulatedTranscriptForStep = (idx: number): {
    transcript: string;
    value: string;
    label: string;
  } => {
    if (idx === -1) {
      return {
        transcript: MOCK_TRANSCRIPT,
        value: MOCK_TRANSCRIPT,
        label: "Incident explanation",
      };
    }
    const q: ClarificationQuestion = CLARIFICATION_QUESTIONS[idx];
    const simulated =
      q.id === "q-reg" ? policyRegistrationNumber : q.simulatedVoiceAnswer;
    return {
      transcript: simulated,
      value: simulated,
      label: `Answer ${idx + 1}`,
    };
  };

  const handleSubmitVoice = () => {
    if (!pending) return;

    const currentStep = stepIndex;
    const { transcript, value, label } = getSimulatedTranscriptForStep(currentStep);

    const userMsg: UserAudioMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      audioUrl: pending.objectUrl,
      durationSeconds: pending.durationSeconds,
      isDemoRecording: pending.isDemoRecording,
      transcript,
      timestamp: formatTimeNow(),
      label,
    };

    setMessages((prev) => [...prev, userMsg]);
    setPending(null);
    setDuration(0);
    setIsDemoMode(false);
    setPhase("idle");
    setMicWarning(null);
    setIsAnalyzing(true);

    // Save real recording / clarification data into ClaimsProvider immediately
    if (currentStep === -1) {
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
        const firstQuestion = CLARIFICATION_QUESTIONS[0];
        setStepIndex(0);
        pushAgentMessage({
          id: `agent-analysis-${Date.now()}`,
          text: `Thank you. I've analyzed your recording and extracted the key details below. A few required details are still missing — let's start with the first one: ${firstQuestion.prompt}`,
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
      const answeredQuestion = CLARIFICATION_QUESTIONS[currentStep];
      onClarificationAnswer(
        {
          questionId: answeredQuestion.id,
          value,
          inputMode: "voice",
          transcript,
          confirmed: true,
          audioDuration: pending.durationSeconds,
        },
        answeredQuestion.fieldKey,
        value
      );

      const nextIdx = currentStep + 1;

      window.setTimeout(() => {
        setIsAnalyzing(false);
        if (nextIdx < CLARIFICATION_QUESTIONS.length) {
          const nextQuestion = CLARIFICATION_QUESTIONS[nextIdx];
          setStepIndex(nextIdx);
          pushAgentMessage({
            id: `agent-q-${nextIdx}-${Date.now()}`,
            text: `Got it, I've noted that. Next question (${nextIdx + 1} of ${CLARIFICATION_QUESTIONS.length}): ${nextQuestion.prompt}`,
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

  const handleRestartChat = () => {
    stopSpeech();
    stopTimer();
    stopAnalyser();
    stopStream();
    demoActiveRef.current = false;
    setMessages([WELCOME_MESSAGE]);
    setExpandedTranscripts({});
    setStepIndex(-1);
    setPending(null);
    setDuration(0);
    setPhase("idle");
    setIsAnalyzing(false);
    setMicWarning(null);
  };

  const toggleTranscript = (messageId: string) => {
    setExpandedTranscripts((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };

  const isCompleted = stepIndex >= CLARIFICATION_QUESTIONS.length;
  const activePromptHint =
    stepIndex === -1
      ? "Describe the accident in your own words"
      : isCompleted
      ? "All questions answered"
      : CLARIFICATION_QUESTIONS[stepIndex].prompt;

  return (
    <div className="flex h-[680px] max-h-[82vh] flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      {/* Chat Box Header with Read-Aloud Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-card px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
            <ShieldCheck className="h-[18px] w-[18px] text-[#5eead4]" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-500" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-navy">
                ClaimVoice Assistant
              </p>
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
              onClick={handleRestartChat}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-2.5 text-xs font-medium text-ink-secondary transition hover:bg-subtle hover:text-navy"
              title="Restart conversation"
              aria-label="Restart conversation"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          {/* Read aloud toggle button */}
          <button
            type="button"
            onClick={toggleReadAloud}
            aria-pressed={readAloud}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
              readAloud
                ? "border-primary-border bg-primary-soft text-primary hover:bg-[#e1f2f0]"
                : "border-line bg-canvas text-ink-secondary hover:bg-subtle hover:text-navy"
            }`}
          >
            {readAloud ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
            <span>{readAloud ? "Read Aloud: On" : "Read Aloud: Off"}</span>
          </button>
        </div>
      </div>

      {/* Chat Messages Thread */}
      <div className="flex-1 space-y-5 overflow-y-auto bg-canvas/70 px-4 py-5 sm:px-6">
        {messages.map((msg) => {
          if (msg.sender === "agent") {
            const isSpeaking = speakingMessageId === msg.id;
            return (
              <div
                key={msg.id}
                className="flex items-start gap-2.5 sm:gap-3"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                  <ShieldCheck className="h-4 w-4 text-[#5eead4]" />
                </div>

                <div className="max-w-[88%] space-y-2.5 sm:max-w-[80%]">
                  <div className="rounded-2xl rounded-tl-md border border-line bg-card p-4 shadow-card">
                    <p className="text-sm leading-relaxed text-ink">
                      {msg.text}
                    </p>

                    {/* Structured extraction cards right inside agent reply */}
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
                                    field.level === "high"
                                      ? "text-emerald-700"
                                      : "text-amber-700"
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

                    {/* Missing info pills */}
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

                    {/* Completion CTAs */}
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

                    {/* Agent footer: timestamp + manual speak/stop */}
                    <div className="mt-2.5 flex items-center justify-between gap-3 pt-1 text-[11px] text-ink-muted">
                      <span>{msg.timestamp}</span>
                      <button
                        type="button"
                        onClick={() =>
                          isSpeaking
                            ? stopSpeech()
                            : speakText(msg.id, msg.text)
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium transition ${
                          isSpeaking
                            ? "bg-primary-soft text-primary"
                            : "hover:bg-subtle hover:text-navy"
                        }`}
                        aria-label={
                          isSpeaking
                            ? "Stop reading reply"
                            : "Read this reply aloud"
                        }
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

          /* User voice message bubble — strictly 70% of container width */
          const transcriptOpen = Boolean(expandedTranscripts[msg.id]);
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

                <BubbleAudioPlayer
                  src={msg.audioUrl}
                  durationSeconds={msg.durationSeconds}
                  isDemoRecording={msg.isDemoRecording}
                  variant="user"
                />

                {/* Transcript toggle button directly below the user's audio */}
                <div className="mt-2.5 border-t border-white/12 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleTranscript(msg.id)}
                    aria-expanded={transcriptOpen}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/90 transition hover:bg-white/18 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  >
                    <FileText className="h-3 w-3 text-[#7ee8de]" />
                    <span>
                      {transcriptOpen ? "Hide Transcript" : "Transcript"}
                    </span>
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

        {/* Agent analyzing state */}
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

      {/* Voice-Only Composer Footer (No text input!) */}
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
                onClick={handleUseSampleAudio}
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
              {activePromptHint}
            </p>
          </div>
        ) : phase === "recording" || phase === "paused" ? (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            {/* 70%-width active recording bar */}
            <div className="flex w-full items-center gap-3 rounded-xl border border-primary-border bg-primary-soft/60 px-3.5 py-2 sm:w-[70%]">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  phase === "recording"
                    ? "animate-pulse bg-red-500"
                    : "bg-amber-500"
                }`}
              />
              <div className="min-w-0 flex-1">
                <AudioWaveform
                  active={phase === "recording"}
                  paused={phase === "paused"}
                  levels={isDemoMode ? undefined : liveLevels}
                  barCount={22}
                  heightClass="h-8"
                />
              </div>
              <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-navy">
                {formatDuration(duration)}
              </span>
            </div>

            <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
              <button
                type="button"
                onClick={phase === "recording" ? handlePause : handleResume}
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
          /* Preview recorded voice at 70% container width before sending */
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-[70%] rounded-xl border border-line bg-canvas px-3 py-2.5">
              <BubbleAudioPlayer
                src={pending?.objectUrl ?? null}
                durationSeconds={pending?.durationSeconds ?? duration}
                isDemoRecording={pending?.isDemoRecording ?? isDemoMode}
                variant="preview"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleDiscardPending}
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
            {readAloud
              ? "Agent replies read aloud automatically"
              : "Text-only agent replies"}
          </span>
        </div>
      </div>
    </div>
  );
}
