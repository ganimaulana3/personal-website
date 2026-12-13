"use client";

import { useCallback } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { FileStack, UploadCloud } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";

const ACCEPTED = {
  "application/pdf": [".pdf"],
};

const MAX_SIZE = 100 * 1024 * 1024; // 100 MB per file

interface Props {
  onFiles: (files: File[]) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

export default function PdfDropzone({ onFiles, onError, disabled }: Props) {
  const { dict } = useI18n();
  const t = dict.toolsPdfMerge;

  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      if (accepted.length > 0) {
        onFiles(accepted);
        return;
      }
      const code = rejected[0]?.errors[0]?.code;
      if (code === "file-too-large") {
        onError(t.errors.tooLarge);
      } else {
        onError(t.errors.invalidType);
      }
    },
    [onFiles, onError, t]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_SIZE,
    multiple: true,
    disabled,
  });

  return (
    <div
      {...getRootProps()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
        isDragActive
          ? "border-brand bg-brand/5 dark:border-brand-soft"
          : "border-slate-300 bg-slate-50 hover:border-slate-400 dark:border-line dark:bg-ink-900 dark:hover:border-slate-500"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <input {...getInputProps()} />
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand dark:bg-brand-soft/10 dark:text-brand-soft">
        {isDragActive ? (
          <FileStack className="h-6 w-6" />
        ) : (
          <UploadCloud className="h-6 w-6" />
        )}
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {isDragActive ? t.dropActive : t.dropTitle}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-mist/70">
          {t.dropHint}
        </p>
      </div>
    </div>
  );
}
