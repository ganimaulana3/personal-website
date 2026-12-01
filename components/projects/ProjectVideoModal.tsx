"use client";

import { useEffect, useMemo } from "react";
import { X } from "lucide-react";
import { getProjectVideo } from "@/lib/project-video";

export default function ProjectVideoModal({
  videoUrl,
  title,
  duration,
  onClose,
}: {
  videoUrl: string | null;
  title: string;
  duration?: string | null;
  onClose: () => void;
}) {
  const video = useMemo(() => getProjectVideo(videoUrl), [videoUrl]);

  useEffect(() => {
    if (!video) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video ${title}`}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/80 p-4 backdrop-blur-md dark:bg-ink-950/90"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-line dark:bg-surface"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-4 py-3 dark:border-line">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {title}
            </p>
            {duration && (
              <p className="mt-0.5 text-xs text-slate-400 dark:text-mist">
                Durasi {duration}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup video"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 transition-colors hover:bg-slate-100 dark:border-line dark:bg-surface-2/80 dark:text-slate-300 dark:hover:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {video.type === "file" ? (
            <video
              src={video.src}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full"
            />
          ) : (
            <iframe
              src={video.embedUrl}
              title={`Video ${title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full"
            />
          )}
        </div>
      </div>
    </div>
  );
}
