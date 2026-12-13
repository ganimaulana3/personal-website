"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertTriangle, FileText, GripVertical, Loader2, X } from "lucide-react";
import { cn } from "cn";
import { useI18n } from "@/components/global/I18nProvider";
import { formatBytes, type PdfItem } from "@/lib/pdf/merge";

function interpolate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replace(`{${key}}`, value),
    template
  );
}

export default function PdfFileRow({
  item,
  index,
  onRemove,
  disabled,
}: {
  item: PdfItem;
  index: number;
  onRemove: (id: string) => void;
  disabled?: boolean;
}) {
  const { dict } = useI18n();
  const t = dict.toolsPdfMerge;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled });

  const isError = item.status === "error";

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 rounded-xl border bg-white px-3 py-2.5 dark:bg-ink-900",
        isError
          ? "border-red-200 dark:border-red-500/30"
          : "border-slate-200 dark:border-line",
        isDragging && "z-10 opacity-80 shadow-lg"
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        disabled={disabled}
        aria-label={t.dragHandle}
        className={cn(
          "shrink-0 cursor-grab rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing dark:text-mist/50 dark:hover:bg-white/5 dark:hover:text-mist",
          disabled && "cursor-not-allowed opacity-40"
        )}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          isError
            ? "bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-400"
            : "bg-brand/10 text-brand dark:bg-brand-soft/10 dark:text-brand-soft"
        )}
      >
        {isError ? (
          <AlertTriangle className="h-4 w-4" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
          {item.name}
        </p>
        <p className="text-xs text-slate-500 dark:text-mist/70">
          {formatBytes(item.size)}
          {item.status === "parsing" && (
            <span className="ml-2 inline-flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              {t.parsing}
            </span>
          )}
          {item.status === "ready" && item.pageCount != null && (
            <span className="ml-2 inline-flex items-center rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand dark:bg-brand-soft/10 dark:text-brand-soft">
              {interpolate(t.pages, { n: String(item.pageCount) })}
            </span>
          )}
          {isError && (
            <span className="ml-2 text-red-600 dark:text-red-400">
              {item.error === "encrypted" ? t.errors.encrypted : t.errors.invalid}
            </span>
          )}
        </p>
      </div>

      <span className="shrink-0 text-[10px] font-medium text-slate-400 dark:text-mist/50">
        #{index + 1}
      </span>

      <button
        type="button"
        onClick={() => onRemove(item.id)}
        disabled={disabled}
        aria-label={t.remove}
        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:text-mist/50 dark:hover:bg-red-500/10 dark:hover:text-red-400"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
