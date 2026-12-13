import { PDFDocument } from "pdf-lib";

export type PdfErrorKind = "encrypted" | "invalid";

export type PdfItemStatus = "parsing" | "ready" | "error";

/** Item PDF di list merger — File asli disimpan untuk merge nanti. */
export interface PdfItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number | null;
  status: PdfItemStatus;
  error?: PdfErrorKind;
}

export interface MergeProgress {
  done: number;
  total: number;
  currentName: string;
}

/**
 * pdf-lib melempar EncryptedPDFError untuk PDF berpassword dan error
 * generik untuk file korup/non-PDF. Klasifikasi dipakai untuk badge
 * error per file di UI.
 */
export function classifyPdfError(err: unknown): PdfErrorKind {
  const msg = err instanceof Error ? err.message : String(err);
  if (/encrypt|password|decrypt/i.test(msg)) return "encrypted";
  return "invalid";
}

/** Load dokumen sekali untuk mengambil jumlah halaman, lalu discard. */
export async function getPdfPageCount(file: File): Promise<number> {
  const bytes = await file.arrayBuffer();
  const doc = await PDFDocument.load(bytes);
  return doc.getPageCount();
}

/**
 * Gabung halaman semua file secara berurutan ke satu PDFDocument baru.
 * File yang gagal di-load di-skip; throw hanya bila tidak ada satupun
 * file yang berhasil. onProgress dipanggil setelah tiap file selesai.
 */
export async function mergePdfFiles(
  files: File[],
  onProgress?: (progress: MergeProgress) => void
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  let done = 0;

  for (const file of files) {
    onProgress?.({ done, total: files.length, currentName: file.name });
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const pages = await merged.copyPages(src, src.getPageIndices());
      for (const page of pages) merged.addPage(page);
    } catch {
      // File corrupt/encrypted di-skip — caller sudah menandainya error.
    }
    done += 1;
    onProgress?.({ done, total: files.length, currentName: file.name });
  }

  if (merged.getPageCount() === 0) {
    throw new Error("No mergeable PDF pages found");
  }

  return merged.save({ useObjectStreams: true });
}

export function pdfBytesToBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

/** crypto.randomUUID butuh secure context — fallback untuk http/IP lama. */
export function createPdfItemId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `pdf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** "48 KB", "1.2 MB", "3 GB" — versi lokal, tidak bergantung lib assets. */
export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}
