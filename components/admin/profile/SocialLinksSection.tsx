"use client";

import * as React from "react";
import {
  Globe,
  GripVertical,
  MessageCircle,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import { Github, Instagram, Linkedin, Tiktok } from "@/components/ShadcnIcons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  SOCIAL_PLATFORMS,
  type SocialLinkInput,
} from "@/app/admin/(dashboard)/profile/types";

interface SocialLinksSectionProps {
  socials: SocialLinkInput[];
  onChange: (next: SocialLinkInput[]) => void;
}

function PlatformIcon({ platform }: { platform: string }) {
  switch (platform) {
    case "github":
      return <Github size={16} />;
    case "linkedin":
      return <Linkedin size={16} />;
    case "instagram":
      return <Instagram size={16} />;
    case "tiktok":
      return <Tiktok size={16} />;
    case "youtube":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={16}
          height={16}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      );
    case "discord":
      return <MessageCircle className="size-4" />;
    default:
      return <Globe className="size-4" />;
  }
}

export function SocialLinksSection({
  socials,
  onChange,
}: SocialLinksSectionProps) {
  const [draggedIndex, setDraggedIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);

  function handleAdd() {
    const newItem: SocialLinkInput = {
      clientKey: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      platform: "github",
      url: "",
      iconKey: "github",
      sortOrder: socials.length,
      isActive: true,
    };
    onChange([...socials, newItem]);
  }

  function handleRemove(index: number) {
    const next = socials
      .filter((_, i) => i !== index)
      .map((item, idx) => ({ ...item, sortOrder: idx }));
    onChange(next);
  }

  function handleUpdate(
    index: number,
    patch: Partial<SocialLinkInput>
  ) {
    const next = socials.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange(next);
  }

  function handleReorder(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const copy = [...socials];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    onChange(copy.map((item, idx) => ({ ...item, sortOrder: idx })));
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center gap-2">
          <Share2 className="size-4 text-muted-foreground" />
          <CardTitle>Tautan Sosial</CardTitle>
        </div>
        <CardDescription>
          Kelola daftar tautan media sosial. Seret handle di sebelah kiri baris untuk mengatur urutan tampilan.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {socials.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-8 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Belum ada tautan sosial
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Klik tombol di bawah untuk menambahkan tautan sosial pertama Anda.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {socials.map((item, index) => {
              const isDragging = draggedIndex === index;
              const isDragOver = dragOverIndex === index && draggedIndex !== index;

              return (
                <div
                  key={item.clientKey}
                  draggable
                  onDragStart={(e) => {
                    setDraggedIndex(index);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(index));
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (dragOverIndex !== index) {
                      setDragOverIndex(index);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedIndex !== null) {
                      handleReorder(draggedIndex, index);
                    }
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`flex flex-col gap-2 rounded-lg border bg-card p-2.5 transition-all sm:flex-row sm:items-center ${
                    isDragging ? "opacity-50" : ""
                  } ${
                    isDragOver ? "border-primary ring-2 ring-primary/20" : ""
                  }`}
                >
                  {/* Drag Handle + Order */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
                      title="Seret untuk mengubah urutan"
                      aria-label={`Seret tautan ${index + 1}`}
                    >
                      <GripVertical className="size-4" />
                    </button>

                    {/* Platform / iconKey Dropdown */}
                    <Select
                      value={item.platform}
                      onValueChange={(value) =>
                        handleUpdate(index, {
                          platform: value,
                          iconKey: value,
                        })
                      }
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Pilih platform" />
                      </SelectTrigger>
                      <SelectContent>
                        {SOCIAL_PLATFORMS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            <span className="flex items-center gap-2">
                              <PlatformIcon platform={p.value} />
                              <span>{p.label}</span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* URL Input */}
                  <div className="flex-1">
                    <Input
                      type="url"
                      value={item.url}
                      onChange={(e) =>
                        handleUpdate(index, { url: e.target.value })
                      }
                      placeholder={`https://${item.platform || "example"}.com/username`}
                      aria-label="URL tautan sosial"
                    />
                  </div>

                  {/* Active Toggle & Delete */}
                  <div className="flex items-center justify-end gap-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        id={`social-active-${item.clientKey}`}
                        checked={item.isActive}
                        onCheckedChange={(checked) =>
                          handleUpdate(index, { isActive: checked })
                        }
                      />
                      <label
                        htmlFor={`social-active-${item.clientKey}`}
                        className="cursor-pointer text-xs text-muted-foreground select-none"
                      >
                        {item.isActive ? "Aktif" : "Nonaktif"}
                      </label>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleRemove(index)}
                      title="Hapus tautan"
                      aria-label="Hapus tautan sosial"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAdd}
          >
            <Plus className="size-4" />
            + Add Social Link
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
