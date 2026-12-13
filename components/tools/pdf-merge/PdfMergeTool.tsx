"use client";

import { useCallback, useRef, useState } from "react";
import { AlertTriangle, Download, FileStack, Merge, RotateCcw } from "lucide-react";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import PdfDropzone from "./PdfDropzone";
import PdfFileList from "./PdfFileList";
import MergeProgressBar from "./MergeProgress";
import {
  classifyPdfError,
  createPdfItemId,
  getPdfPageCount,
  mergePdfFiles,
  pdfBytesToBlob,
  type MergeProgress,
  type PdfItem,
} from "@/lib/pdf/merge";

const MAX_FILES = 20;
const SIZE_WARNING_BYTES = 300 * 1024 * 1024; // 300 MB total

/**
 * File System Access API — tidak ada di lib.dom TS versi ini,
 * jadi didefinisikan minimal di sini.
 */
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

function interpolate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replace(`{${key}}`, value),
    template
  );
}

export default function PdfMergeTool() {
  const { dict } = useI18n();
  const t = dict.toolsPdfMerge;

  const [items, setItems] = useState<PdfItem[]>([]);
  const [phase, setPhase] = useState<"idle" | "merging" | "done">("idle");
  const [progress, setProgress] = useState<MergeProgress | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultMeta, setResultMeta] = useState<{ files: number; pages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parseChainRef = useRef<Promise<void>>(Promise.resolve());
  const resultUrlRef = useRef<string | null>(null);

  const readyItems = items.filter((i) => i.status === "ready");
  const busy = phase === "merging";
  const totalReadySize = readyItems.reduce((acc, i) => acc + i.size, 0);
  const totalReadyPages = readyItems.reduce((acc, i) => acc + (i.pageCount ?? 0), 0);

  const revokeResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResultUrl(null);
    setResultBlob(null);
    setResultMeta(null);
  }, []);

  /** Parse page count sequential via promise chain — satu file pada satu waktu. */
  const enqueueParse = useCallback((id: string, file: File) => {
    parseChainRef.current = parseChainRef.current.then(async () => {
      try {
        const pageCount = await getPdfPageCount(file);
        setItems((prev) =>
          prev.map((it) =>
            it.id === id ? { ...it, pageCount, status: "ready" } : it
          )
        );
      } catch (err) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === id
              ? { ...it, status: "error", error: classifyPdfError(err) }
              : it
          )
        );
      }
    });
  }, []);

  const handleFiles = useCallback(
    (files: File[]) => {
      setError(null);
      // Menambah file setelah merge selesai → hasil lama dibuang,
      // kembali ke mode edit tanpa perlu "Start over" manual.
      if (phase === "done") {
        revokeResult();
        setPhase("idle");
      }
      const remaining = MAX_FILES - items.length;
      if (remaining <= 0) {
        setError(t.errors.tooManyFiles);
        return;
      }
      const accepted = files.slice(0, remaining);
      if (files.length > remaining) {
        setError(t.errors.tooManyFiles);
      }
      const next: PdfItem[] = accepted.map((file) => {
        const item: PdfItem = {
          id: createPdfItemId(),
          file,
          name: file.name,
          size: file.size,
          pageCount: null,
          status: "parsing",
        };
        enqueueParse(item.id, file);
        return item;
      });
      setItems((prev) => [...prev, ...next]);
    },
    [items.length, phase, revokeResult, enqueueParse, t.errors.tooManyFiles]
  );

  const handleReorder = useCallback((orderedIds: string[]) => {
    setItems((prev) => {
      const byId = new Map(prev.map((it) => [it.id, it]));
      return orderedIds
        .map((id) => byId.get(id))
        .filter((it): it is PdfItem => Boolean(it));
    });
  }, []);

  const handleRemove = useCallback(
    (id: string) => {
      setItems((prev) => prev.filter((it) => it.id !== id));
      setError(null);
    },
    []
  );

  const handleMerge = async () => {
    if (busy || readyItems.length < 2) return;
    setError(null);
    revokeResult();
    setPhase("merging");
    setProgress({ done: 0, total: readyItems.length, currentName: "" });

    try {
      const bytes = await mergePdfFiles(
        readyItems.map((i) => i.file),
        (p) => setProgress(p)
      );
      const blob = pdfBytesToBlob(bytes);
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResultUrl(url);
      setResultBlob(blob);
      setResultMeta({ files: readyItems.length, pages: totalReadyPages });
      setPhase("done");
    } catch {
      setError(t.errors.mergeFailed);
      setPhase("idle");
    } finally {
      setProgress(null);
    }
  };

  const handleDownload = useCallback(async () => {
    if (!resultBlob) return;

    // Chrome/Edge: dialog "Save As" native — user pilih lokasi & nama.
    const picker = (
      window as unknown as { showSaveFilePicker?: SaveFilePicker }
    ).showSaveFilePicker;
    if (picker) {
      try {
        const handle = await picker({
          suggestedName: "merged.pdf",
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
        // User cancel dialog → diam saja, jangan fallback download.
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        // Error lain → lanjut ke fallback download biasa.
      }
    }

    // Firefox/Safari atau picker gagal → download via object URL.
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = "merged.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [resultBlob, resultUrl]);

  const handleReset = useCallback(() => {
    revokeResult();
    setItems([]);
    setPhase("idle");
    setError(null);
    setProgress(null);
  }, [revokeResult]);

  const canMerge = !busy && phase !== "done" && readyItems.length >= 2;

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
        <PdfDropzone
          onFiles={handleFiles}
          onError={setError}
          disabled={busy}
        />
      </BlurFade>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <BlurFade delay={0.1}>
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-line dark:bg-ink-900">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand-soft/10 dark:text-brand-soft">
                  <FileStack className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {interpolate(t.fileCount, { n: String(items.length) })}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-mist/70">
                    {interpolate(t.readyCount, { n: String(readyItems.length) })}
                    {" · "}
                    {interpolate(t.totalPages, { n: String(totalReadyPages) })}
                  </p>
                </div>
              </div>
            </div>

            {totalReadySize > SIZE_WARNING_BYTES && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{t.sizeWarning}</span>
              </div>
            )}

            <PdfFileList
              items={items}
              onReorder={handleReorder}
              onRemove={handleRemove}
              disabled={busy}
            />

            {progress && <MergeProgressBar progress={progress} />}

            <div className="flex flex-col gap-2 sm:flex-row">
              {phase === "done" && resultUrl ? (
                <>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark dark:bg-brand-soft dark:text-ink-900 dark:hover:bg-white"
                  >
                    <Download className="h-4 w-4" />
                    {t.download}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-line dark:text-mist dark:hover:bg-white/5"
                  >
                    <RotateCcw className="h-4 w-4" />
                    {t.startOver}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleMerge}
                  disabled={!canMerge}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50 dark:bg-brand-soft dark:text-ink-900 dark:hover:bg-white"
                >
                  <Merge className="h-4 w-4" />
                  {readyItems.length >= 2
                    ? interpolate(t.merge, { n: String(readyItems.length) })
                    : t.mergeMin}
                </button>
              )}
            </div>

            {phase === "done" && resultMeta && (
              <p className="text-center text-xs text-slate-500 dark:text-mist/70">
                {interpolate(t.resultSummary, {
                  files: String(resultMeta.files),
                  pages: String(resultMeta.pages),
                })}
              </p>
            )}
          </div>
        </BlurFade>
      )}
    </div>
  );
}
