"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deleteArticleAction,
  toggleArticleStatusAction,
} from "@/app/admin/(dashboard)/articles/actions";
import type { ArticleStatus } from "@/lib/articles";

export function ToggleArticleStatusButton({
  id,
  status,
  title,
}: {
  id: string;
  status: ArticleStatus;
  title: string;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function handleToggle() {
    setPending(true);
    const nextStatus: ArticleStatus =
      status === "published" ? "draft" : "published";
    const res = await toggleArticleStatusAction(id, nextStatus);
    setPending(false);
    if (res.ok) {
      router.refresh();
    } else {
      window.alert(res.error ?? "Gagal mengubah status.");
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      onClick={handleToggle}
      title={
        status === "published"
          ? `Jadikan draft: ${title}`
          : `Publikasikan: ${title}`
      }
      aria-label={
        status === "published"
          ? `Jadikan draft ${title}`
          : `Publikasikan ${title}`
      }
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : status === "published" ? (
        <EyeOff className="size-4" />
      ) : (
        <Eye className="size-4" />
      )}
    </Button>
  );
}

export function DeleteArticleButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);

  async function handleDelete() {
    if (!window.confirm(`Hapus artikel "${title}"? Tindakan ini permanen.`)) {
      return;
    }
    setPending(true);
    const res = await deleteArticleAction(id);
    setPending(false);
    if (res.ok) {
      router.refresh();
    } else {
      window.alert(res.error ?? "Gagal menghapus artikel.");
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      onClick={handleDelete}
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
      aria-label={`Hapus ${title}`}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Trash2 className="size-4" />
      )}
    </Button>
  );
}
