"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import type { ProjectTagInput } from "@/app/admin/(dashboard)/projects/types";

interface TagsSectionProps {
  tags: ProjectTagInput[];
  onChange: (updater: (prev: ProjectTagInput[]) => ProjectTagInput[]) => void;
  suggestions?: string[];
}

const COLOR_PRESETS = [
  "#6b7280", "#000000", "#ffffff", "#3b82f6", "#8b5cf6", "#ec4899",
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6", "#0ea5e9",
];

let keyCounter = 0;
function nextKey() {
  return `tag-${Date.now()}-${keyCounter++}`;
}

function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return `rgba(107,114,128,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function TagsSection({ tags, onChange, suggestions = [] }: TagsSectionProps) {
  const [input, setInput] = React.useState("");
  const [editingKey, setEditingKey] = React.useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = React.useState(false);

  const editingTag = tags.find((t) => t.clientKey === editingKey) ?? null;

  const filteredSuggestions = React.useMemo(() => {
    const q = input.trim().toLowerCase();
    if (!q) return [];
    const existing = new Set(tags.map((t) => t.name.toLowerCase()));
    return suggestions
      .filter((s) => s.toLowerCase().includes(q) && !existing.has(s.toLowerCase()))
      .slice(0, 6);
  }, [input, suggestions, tags]);

  function addTag(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const exists = tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) return;
    onChange((prev) => [
      ...prev,
      { clientKey: nextKey(), name: trimmed, color: "#6b7280" },
    ]);
    setInput("");
    setShowSuggestions(false);
  }

  function updateTag(clientKey: string, patch: Partial<ProjectTagInput>) {
    onChange((prev) =>
      prev.map((t) => (t.clientKey === clientKey ? { ...t, ...patch } : t))
    );
  }

  function removeTag(clientKey: string) {
    onChange((prev) => prev.filter((t) => t.clientKey !== clientKey));
    if (editingKey === clientKey) setEditingKey(null);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1].clientKey);
    }
  }

  const previewColor = /^#[0-9a-fA-F]{6}$/.test(editingTag?.color ?? "")
    ? editingTag!.color
    : "#6b7280";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tech Stack</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Input
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            placeholder="Ketik nama tag lalu Enter..."
          />
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-md">
              {filteredSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="flex w-full items-center px-3 py-2 text-left text-sm hover:bg-accent"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    addTag(s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const color = /^#[0-9a-fA-F]{6}$/.test(tag.color) ? tag.color : "#6b7280";
              const active = editingKey === tag.clientKey;
              return (
                <button
                  key={tag.clientKey}
                  type="button"
                  onClick={() => setEditingKey(active ? null : tag.clientKey)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
                    active && "ring-2 ring-primary"
                  )}
                  style={{
                    backgroundColor: hexToRgba(color, 0.15),
                    borderColor: color,
                    color,
                  }}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {tag.name}
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={`Remove ${tag.name}`}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-black/10"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(tag.clientKey);
                    }}
                  >
                    <X className="size-3" />
                  </span>
                </button>
              );
            })}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => addTag(input || "")}
              disabled={!input.trim()}
            >
              <Plus className="size-3.5" />
              Add Tag
            </Button>
          </div>
        )}

        {editingTag && (
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Name
                  </label>
                  <Input
                    value={editingTag.name}
                    onChange={(e) => updateTag(editingTag.clientKey, { name: e.target.value })}
                    className="h-8"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Color
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {COLOR_PRESETS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateTag(editingTag.clientKey, { color: c })}
                        className={cn(
                          "size-6 rounded-full border transition-transform hover:scale-110",
                          previewColor.toLowerCase() === c.toLowerCase() &&
                            "ring-2 ring-foreground ring-offset-1"
                        )}
                        style={{ backgroundColor: c }}
                        aria-label={`Color ${c}`}
                      />
                    ))}
                    <label className="relative ml-1 flex h-6 w-10 cursor-pointer items-center overflow-hidden rounded-full border">
                      <input
                        type="color"
                        value={previewColor}
                        onChange={(e) =>
                          updateTag(editingTag.clientKey, { color: e.target.value })
                        }
                        className="absolute inset-0 cursor-pointer opacity-0"
                      />
                      <span
                        className="size-full"
                        style={{ background: `conic-gradient(red, yellow, lime, aqua, blue, magenta, red)` }}
                      />
                    </label>
                    <Input
                      value={editingTag.color}
                      onChange={(e) =>
                        updateTag(editingTag.clientKey, {
                          color: e.target.value.startsWith("#")
                            ? e.target.value
                            : `#${e.target.value}`,
                        })
                      }
                      placeholder="#6b7280"
                      className="h-7 w-24 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Preview
                </label>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium"
                  style={{
                    backgroundColor: hexToRgba(previewColor, 0.15),
                    borderColor: previewColor,
                    color: previewColor,
                  }}
                >
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: previewColor }}
                  />
                  {editingTag.name || "Tag name"}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
