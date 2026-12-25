"use client";

import { useRef } from "react";
import { FileText, Trash2, UploadCloud } from "lucide-react";
import { formatFileSize, formatTodayDisplay } from "@/lib/mock-data";
import type { DocumentUploadItem } from "@/lib/types";

export interface FileUploadProps {
  category: DocumentUploadItem["category"];
  label: string;
  description: string;
  required?: boolean;
  accept?: string;
  files: DocumentUploadItem[];
  onAddFile: (doc: DocumentUploadItem) => void;
  onRemoveFile: (docId: string) => void;
}

export function FileUpload({
  category,
  label,
  description,
  required = false,
  accept = "image/*,.pdf",
  files,
  onAddFile,
  onRemoveFile,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;
    Array.from(selected).forEach((file) => {
      onAddFile({
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        category,
        fileName: file.name,
        fileSize: formatFileSize(file.size),
        uploadedAt: formatTodayDisplay(),
      });
    });
    e.target.value = "";
  };

  return (
    <div className="rounded-xl border border-line bg-canvas p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-navy">{label}</p>
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                required
                  ? "bg-primary-soft text-primary border border-primary-border"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              {required ? "Recommended" : "Optional"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
        </div>

        <div className="shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={category === "accident_photos"}
            onChange={handleChange}
            className="hidden"
            aria-label={`Upload ${label}`}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary-border bg-card px-3.5 py-2 text-xs font-semibold text-primary transition hover:bg-primary-soft"
          >
            <UploadCloud className="h-4 w-4" />
            Choose File
          </button>
        </div>
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2 border-t border-line pt-3">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-card px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate font-medium text-navy">
                  {file.fileName}
                </span>
                <span className="shrink-0 text-ink-muted">
                  ({file.fileSize})
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRemoveFile(file.id)}
                className="rounded-md p-1 text-ink-muted transition hover:bg-red-50 hover:text-red-600"
                aria-label={`Remove ${file.fileName}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
