"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileArchive, Loader2, Minimize2, X } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import CompressDropzone from "./CompressDropzone";
import CompressControls from "./CompressControls";
import CompressProgressBar from "./CompressProgress";
import CompressResult from "./CompressResult";
import {
  classifyCompressError,
  compressPdf,
  formatBytes,
  inspectPdf,
  type CompressImageFormat,
  type CompressPresetId,
  type CompressProgress,
} from "@/lib/pdf/compress";

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: { description?: string; accept: Record<string, string[]> }[];
}
interface SaveFilePickerHandle {
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>;
    close: () => Promise<void>;
  }>;
}
type SaveFilePicker = (
  options?: SaveFilePickerOptions
) => Promise<SaveFilePickerHandle>;

function getOutputFileName(originalName: string): string {
  const base = originalName.replace(/\.pdf$/i, "") || "document";
  return `${base}-compressed.pdf`;
}

export default function PdfCompressTool() {
  const { dict } = useI18n();
  const t = dict.toolsPdfCompress;

  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<
    "idle" | "parsing" | "ready" | "compressing" | "done"
  >("idle");
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [preset, setPreset] = useState<CompressPresetId>("balance");
  const [format, setFormat] = useState<CompressImageFormat>("jpeg");
  const [progress, setProgress] = useState<CompressProgress | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resultUrlRef = useRef<string | null>(null);
  const activeInspectRef = useRef<number>(0);

  const revokeResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResultBlob(null);
    setResultSize(null);
  }, []);

  useEffect(() => {
    return () => {
      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current);
      }
    };
  }, []);

  const handleFile = useCallback(
    async (selected: File) => {
      const inspectId = ++activeInspectRef.current;
      revokeResult();
      setError(null);
      setFile(selected);
      setPageCount(null);
      setThumbnailUrl(null);
      setProgress(null);
      setPhase("parsing");

      try {
        const info = await inspectPdf(selected);
        if (activeInspectRef.current !== inspectId) return;
        setPageCount(info.pageCount);
        setThumbnailUrl(info.thumbnailUrl);
        setPhase("ready");
      } catch (err) {
        if (activeInspectRef.current !== inspectId) return;
        const kind = classifyCompressError(err);
        setError(t.errors[kind]);
        setFile(null);
        setPhase("idle");
      }
    },
    [revokeResult, t.errors]
  );

  const handlePresetChange = useCallback(
    (next: CompressPresetId) => {
      setPreset(next);
      if (phase === "done") {
        revokeResult();
        setPhase("ready");
      }
    },
    [phase, revokeResult]
  );

  const handleFormatChange = useCallback(
    (next: CompressImageFormat) => {
      setFormat(next);
      if (phase === "done") {
        revokeResult();
        setPhase("ready");
      }
    },
    [phase, revokeResult]
  );

  const handleCompress = async () => {
    if (!file || phase !== "ready") return;
    setError(null);
    revokeResult();
    setPhase("compressing");
    setProgress({ done: 0, total: pageCount ?? 1 });

    try {
      const res = await compressPdf(file, { preset, format }, (p) =>
        setProgress(p)
      );
      const url = URL.createObjectURL(res.blob);
      resultUrlRef.current = url;
      setResultBlob(res.blob);
      setResultSize(res.compressedSize);
      setPhase("done");
    } catch (err) {
      const kind = classifyCompressError(err);
      setError(
        kind === "encrypted" || kind === "tooManyPages"
          ? t.errors[kind]
          : t.errors.compressFailed
      );
      setPhase("ready");
    } finally {
      setProgress(null);
    }
  };

  const handleDownload = useCallback(async () => {
    if (!resultBlob || !file) return;
    const outputName = getOutputFileName(file.name);

    const picker = (
      window as unknown as { showSaveFilePicker?: SaveFilePicker }
    ).showSaveFilePicker;
    if (picker) {
      try {
        const handle = await picker({
          suggestedName: outputName,
          types: [
            {
              description: "PDF Document",
              accept: { "application/pdf": [".pdf"] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(resultBlob);
        await writable.close();
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
      }
    }

    const url = resultUrlRef.current;
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = outputName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [file, resultBlob]);

  const handleReset = useCallback(() => {
    activeInspectRef.current += 1;
    revokeResult();
    setFile(null);
    setPageCount(null);
    setThumbnailUrl(null);
    setProgress(null);
    setError(null);
    setPhase("idle");
  }, [revokeResult]);

  const busy = phase === "parsing" || phase === "compressing";
  const outputFileName = file ? getOutputFileName(file.name) : "";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-6 pt-4">
      {/* Header */}
      <BlurFade delay={0} className="flex flex-col items-center gap-2 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-brand dark:text-brand-soft">
          {t.eyebrow}
        </span>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {t.title}
        </h1>
        <p className="max-w-xl text-sm text-slate-500 dark:text-mist/80">
          {t.subtitle}
        </p>
      </BlurFade>

      {/* Dropzone */}
      <BlurFade delay={0.05}>
        <CompressDropzone
          onFile={handleFile}
          onError={(msg) => {
            setError(msg);
          }}
          disabled={busy}
        />
      </BlurFade>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}

      {file && (
        <BlurFade delay={0.1}>
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
            {/* File info + page 1 thumbnail */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {thumbnailUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={thumbnailUrl}
                    alt={file.name}
                    className="h-16 w-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-line"
                  />
                ) : (
                  <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-brand dark:border-line dark:bg-ink-950/60 dark:text-brand-soft">
                    {phase === "parsing" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <FileArchive className="h-5 w-5" />
                    )}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {file.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-mist/70">
                    {formatBytes(file.size)}
                    {" · "}
                    {phase === "parsing" || pageCount === null
                      ? t.parsing
                      : t.pages.replace("{n}", String(pageCount))}
                  </p>
                </div>
              </div>

              {!busy && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label={t.remove}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:text-mist/60 dark:hover:bg-white/5 dark:hover:text-mist"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Compression controls */}
            <CompressControls
              preset={preset}
              format={format}
              onPresetChange={handlePresetChange}
              onFormatChange={handleFormatChange}
              disabled={busy}
            />

            {/* Progress */}
            {progress && <CompressProgressBar progress={progress} />}

            {/* Action or Result */}
            {phase === "done" && resultSize !== null ? (
              <CompressResult
                fileName={outputFileName}
                originalSize={file.size}
                compressedSize={resultSize}
                onDownload={handleDownload}
                onReset={handleReset}
              />
            ) : (
              <button
                type="button"
                onClick={handleCompress}
                disabled={phase !== "ready"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50 dark:bg-brand-soft dark:text-ink-900 dark:hover:bg-white"
              >
                <Minimize2 className="h-4 w-4" />
                {t.compress}
              </button>
            )}
          </div>
        </BlurFade>
      )}
    </div>
  );
}
