"use client";

import { useCallback } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { FileArchive, UploadCloud } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import { MAX_COMPRESS_FILE_BYTES } from "@/lib/pdf/compress";

const ACCEPTED = {
  "application/pdf": [".pdf"],
};

interface Props {
  onFile: (file: File) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

export default function CompressDropzone({ onFile, onError, disabled }: Props) {
  const { dict } = useI18n();
  const t = dict.toolsPdfCompress;

  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      if (accepted.length > 0) {
        onFile(accepted[0]);
        return;
      }
      const code = rejected[0]?.errors[0]?.code;
      if (code === "file-too-large") {
        onError(t.errors.tooLarge);
      } else {
        onError(t.errors.invalidType);
      }
    },
    [onFile, onError, t]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: MAX_COMPRESS_FILE_BYTES,
    multiple: false,
    maxFiles: 1,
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
          <FileArchive className="h-6 w-6" />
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
