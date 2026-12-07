"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";
import type { DraftClientState, DraftField } from "@/lib/chat/draft";

interface DraftCardProps {
  sessionId: string;
  draft: DraftClientState;
  onRefresh: () => void;
  onSystemMessage: (text: string) => void;
}

export default function DraftCard({
  sessionId,
  draft,
  onRefresh,
  onSystemMessage,
}: DraftCardProps) {
  const { dict } = useI18n();
  const d = dict.chat.draft;
  const [editing, setEditing] = useState<{
    field: DraftField;
    value: string;
  } | null>(null);
  const [busy, setBusy] = useState<"save" | "submit" | "cancel" | null>(null);

  const fields: { key: DraftField; label: string; value: string | null }[] = [
    { key: "name", label: d.fieldName, value: draft.name },
    { key: "contact", label: d.fieldContact, value: draft.contact },
    { key: "message", label: d.fieldMessage, value: draft.message },
  ];

  const startEdit = (field: DraftField) => {
    setEditing({ field, value: draft[field] ?? "" });
  };

  const saveEdit = async () => {
    if (!editing) return;
    const { field, value } = editing;
    setEditing(null);
    const trimmed = value.trim();
    if (!trimmed || trimmed === (draft[field] ?? "")) return;
    setBusy("save");
    try {
      await fetch("/api/chat/draft", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, field, value: trimmed }),
      });
      onRefresh();
    } finally {
      setBusy(null);
    }
  };

  const submit = async () => {
    setBusy("submit");
    try {
      const res = await fetch("/api/chat/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = (await res.json().catch(() => null)) as {
        reply?: string;
      } | null;
      if (res.ok && data?.reply) onSystemMessage(data.reply);
      onRefresh();
    } finally {
      setBusy(null);
    }
  };

  const cancel = async () => {
    setBusy("cancel");
    try {
      const res = await fetch(
        `/api/chat/draft?sessionId=${encodeURIComponent(sessionId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => null)) as {
        reply?: string;
      } | null;
      if (data?.reply) onSystemMessage(data.reply);
      onRefresh();
    } finally {
      setBusy(null);
    }
  };

  const canSubmit =
    draft.name !== null &&
    draft.contact !== null &&
    draft.message !== null &&
    busy === null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-brand/30 bg-white/90 p-3 shadow-sm backdrop-blur-md dark:border-brand/30 dark:bg-[#16132B]/85 dark:shadow-[0_8px_24px_rgba(124,93,250,0.15)]"
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {d.cardTitle}
        </span>
        <span className="text-[10px] text-slate-400 dark:text-slate-500">
          {d.cardEditHint}
        </span>
      </div>

      <div className="space-y-1.5">
        {fields.map((f) => (
          <div
            key={f.key}
            className="flex items-start gap-2 rounded-xl bg-slate-50/80 px-2.5 py-1.5 dark:bg-white/5"
          >
            <span className="w-14 shrink-0 pt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {f.label}
            </span>
            {editing?.field === f.key ? (
              f.key === "message" ? (
                <textarea
                  autoFocus
                  value={editing.value}
                  onChange={(e) =>
                    setEditing({ field: f.key, value: e.target.value })
                  }
                  onBlur={saveEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      saveEdit();
                    }
                    if (e.key === "Escape") setEditing(null);
                  }}
                  rows={2}
                  className="w-full resize-none bg-transparent text-sm text-slate-800 outline-none dark:text-slate-100"
                />
              ) : (
                <input
                  autoFocus
                  type="text"
                  value={editing.value}
                  onChange={(e) =>
                    setEditing({ field: f.key, value: e.target.value })
                  }
                  onBlur={saveEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit();
                    if (e.key === "Escape") setEditing(null);
                  }}
                  className="w-full bg-transparent text-sm text-slate-800 outline-none dark:text-slate-100"
                />
              )
            ) : (
              <button
                type="button"
                onDoubleClick={() => startEdit(f.key)}
                className="flex-1 text-left text-sm text-slate-700 dark:text-slate-200"
              >
                {f.value ?? (
                  <span className="text-slate-400 dark:text-slate-500">—</span>
                )}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={cancel}
          disabled={busy !== null}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-brand/25 dark:text-slate-300 dark:hover:bg-[#282247]"
        >
          <X className="h-3 w-3" />
          {d.cardCancel}
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="inline-flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-xs font-medium text-white shadow-[0_0_12px_rgba(124,93,250,0.4)] transition-all hover:bg-brand-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-3 w-3" />
          {busy === "submit" ? d.cardSending : d.cardSend}
        </button>
      </div>
    </motion.div>
  );
}
