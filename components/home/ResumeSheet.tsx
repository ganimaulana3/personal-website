"use client";

import { FileText } from "lucide-react";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";

export default function ResumeSheet({
  open,
  onOpenChange,
  resumeUrl,
  emptyTitle,
  emptyText,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resumeUrl: string | null;
  emptyTitle: string;
  emptyText: string;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="data-[side=right]:inset-x-0 data-[side=right]:inset-y-6 data-[side=right]:mx-auto data-[side=right]:h-auto data-[side=right]:w-[92vw] data-[side=right]:max-w-4xl data-[side=right]:rounded-2xl"
      >
        <SheetHeader className="border-b p-4" />
        {resumeUrl ? (
          <iframe src={resumeUrl} className="min-h-0 flex-1" title="Resume preview" />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-400 dark:border-line dark:bg-surface-2 dark:text-mist">
              <FileText className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-white">
              {emptyTitle}
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-500 dark:text-mist">
              {emptyText}
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
