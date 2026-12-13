import { PDFDocument } from "pdf-lib";
import { classifyPdfError, formatBytes, pdfBytesToBlob, type PdfErrorKind } from "./merge";

export { formatBytes, pdfBytesToBlob };

export const MAX_COMPRESS_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_COMPRESS_PAGES = 300;

export type CompressPresetId = "extreme" | "balance" | "nearOriginal";
export type CompressImageFormat = "jpeg" | "png";

export interface CompressPresetConfig {
  id: CompressPresetId;
  dpi: number;
  jpegQuality: number;
  estimatedPercent: number;
}

export const COMPRESS_PRESETS: Record<CompressPresetId, CompressPresetConfig> = {
  extreme: {
    id: "extreme",
    dpi: 96,
    jpegQuality: 0.4,
    estimatedPercent: 25,
  },
  balance: {
    id: "balance",
    dpi: 150,
    jpegQuality: 0.6,
    estimatedPercent: 45,
  },
  nearOriginal: {
    id: "nearOriginal",
    dpi: 200,
    jpegQuality: 0.85,
    estimatedPercent: 75,
  },
};

export interface CompressProgress {
  done: number;
  total: number;
}

export interface PdfInspection {
  pageCount: number;
  thumbnailUrl: string | null;
}

export interface CompressResultData {
  bytes: Uint8Array;
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  pageCount: number;
}

export class TooManyPagesError extends Error {
  constructor(pageCount: number) {
    super(`PDF has ${pageCount} pages, exceeding limit of ${MAX_COMPRESS_PAGES}`);
    this.name = "TooManyPagesError";
  }
}

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist")
      .then((pdfjs) => {
        if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
          pdfjs.GlobalWorkerOptions.workerSrc = new URL(
            "pdfjs-dist/build/pdf.worker.min.mjs",
            import.meta.url
          ).toString();
        }
        return pdfjs;
      })
      .catch((err) => {
        pdfjsPromise = null;
        throw err;
      });
  }
  return pdfjsPromise;
}

export function classifyCompressError(
  err: unknown
): PdfErrorKind | "tooManyPages" {
  if (err instanceof TooManyPagesError) return "tooManyPages";
  if (err instanceof Error && err.name === "PasswordException") {
    return "encrypted";
  }
  return classifyPdfError(err);
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode page image"));
      },
      type,
      quality
    );
  });
}

/**
 * Validasi PDF, hitung jumlah halaman, dan render thumbnail halaman 1.
 * Menolak PDF > MAX_COMPRESS_PAGES atau PDF terenkripsi/rusak.
 */
export async function inspectPdf(file: File): Promise<PdfInspection> {
  const pdfjs = await getPdfJs();
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const doc = await loadingTask.promise;

  try {
    const pageCount = doc.numPages;
    if (pageCount <= 0) {
      throw new Error("PDF has no pages");
    }
    if (pageCount > MAX_COMPRESS_PAGES) {
      throw new TooManyPagesError(pageCount);
    }

    let thumbnailUrl: string | null = null;
    try {
      const firstPage = await doc.getPage(1);
      const baseViewport = firstPage.getViewport({ scale: 1 });
      const targetWidth = 180;
      const scale = targetWidth / Math.max(1, baseViewport.width);
      const thumbViewport = firstPage.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(thumbViewport.width));
      canvas.height = Math.max(1, Math.floor(thumbViewport.height));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await firstPage.render({ canvas, viewport: thumbViewport }).promise;
        thumbnailUrl = canvas.toDataURL("image/jpeg", 0.75);
      }
      canvas.width = 0;
      canvas.height = 0;
      firstPage.cleanup();
    } catch {
      // Thumbnail bersifat opsional — jangan gagalkan inspeksi file.
    }

    return { pageCount, thumbnailUrl };
  } finally {
    await loadingTask.destroy();
  }
}

/**
 * Render tiap halaman PDF secara berurutan ke canvas pada DPI target,
 * encode ke JPEG/PNG, lalu susun ulang menjadi PDFDocument baru.
 */
export async function compressPdf(
  file: File,
  options: { preset: CompressPresetId; format: CompressImageFormat },
  onProgress?: (progress: CompressProgress) => void
): Promise<CompressResultData> {
  const pdfjs = await getPdfJs();
  const srcBytes = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data: srcBytes });
  const srcDoc = await loadingTask.promise;

  try {
    const totalPages = srcDoc.numPages;
    if (totalPages <= 0) {
      throw new Error("PDF has no pages");
    }
    if (totalPages > MAX_COMPRESS_PAGES) {
      throw new TooManyPagesError(totalPages);
    }

    const outDoc = await PDFDocument.create();
    const presetConfig = COMPRESS_PRESETS[options.preset];
    const scale = presetConfig.dpi / 72;
    const mimeType = options.format === "png" ? "image/png" : "image/jpeg";
    const quality =
      options.format === "jpeg" ? presetConfig.jpegQuality : undefined;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({ done: pageNum - 1, total: totalPages });

      const page = await srcDoc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(renderViewport.width));
      canvas.height = Math.max(1, Math.floor(renderViewport.height));

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Canvas 2D context unavailable");
      }

      // PDF default transparan; JPEG butuh background putih agar tidak hitam.
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvas, viewport: renderViewport }).promise;

      const imgBlob = await canvasToBlob(canvas, mimeType, quality);
      const imgBytes = new Uint8Array(await imgBlob.arrayBuffer());

      // Lepas memori canvas segera setelah tiap halaman selesai di-encode.
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();

      const embedded =
        options.format === "png"
          ? await outDoc.embedPng(imgBytes)
          : await outDoc.embedJpg(imgBytes);

      const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
      outPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });

      onProgress?.({ done: pageNum, total: totalPages });
    }

    const bytes = await outDoc.save({ useObjectStreams: true });
    const blob = pdfBytesToBlob(bytes);

    return {
      bytes,
      blob,
      originalSize: file.size,
      compressedSize: blob.size,
      pageCount: totalPages,
    };
  } finally {
    await loadingTask.destroy();
  }
}
