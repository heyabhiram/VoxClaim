import { FileAudio, Quote } from "lucide-react";
import { AudioPlayer } from "@/components/voice/AudioPlayer";

export interface TranscriptCardProps {
  transcript: string;
  audioUrl?: string | null;
  durationSeconds?: number;
  isDemoRecording?: boolean;
}

export function TranscriptCard({
  transcript,
  audioUrl = null,
  durationSeconds = 24,
  isDemoRecording = true,
}: TranscriptCardProps) {
  return (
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
        <Quote
          className="mb-1.5 h-4 w-4 text-primary/60"
          aria-hidden="true"
        />
        <p>{transcript}</p>
      </blockquote>

      <div className="mt-4">
        <AudioPlayer
          src={audioUrl}
          durationSeconds={durationSeconds > 0 ? durationSeconds : 24}
          isDemoRecording={isDemoRecording || !audioUrl}
          label="Source recording playback"
        />
      </div>
    </div>
  );
}
