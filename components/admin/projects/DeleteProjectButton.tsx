"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteProjectAction } from "@/app/admin/(dashboard)/projects/actions";

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={async () => {
        if (window.confirm(`Hapus project "${title}"? Tindakan ini tidak dapat dibatalkan.`)) {
          await deleteProjectAction(id);
        }
      }}
    >
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        className="text-muted-foreground hover:text-destructive"
        aria-label={`Delete ${title}`}
      >
        <Trash2 className="size-4" />
      </Button>
    </form>
  );
}
