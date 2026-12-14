"use client";

import * as React from "react";
import Link from "next/link";
import { Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ARTICLE_CATEGORIES,
  normalizeArticleCategory,
  type ArticleCategory,
  type ArticleStatus,
} from "@/lib/articles";
import { ROADMAP_LEVELS, ROADMAP_TAG } from "@/lib/roadmap";
import {
  DeleteArticleButton,
  ToggleArticleStatusButton,
} from "./ArticleListActions";

export interface AdminArticleListItem {
  id: string;
  title: string;
  slug: string;
  coverImage: string | null;
  category: string | null;
  status: string;
  isFeatured: boolean;
  readingTime: number | null;
  tags: string[];
  sortOrder: number;
  translationsCount: number;
}

const LEVEL_TAGS = new Set(ROADMAP_LEVELS.map((l) => l.tag));

const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  tutorial: "Tutorial",
  "case-study": "Case Study",
  news: "News / Update",
};

function roadmapLevelNumber(tags: string[]): number | null {
  const tag = tags.find((t) => LEVEL_TAGS.has(t));
  if (!tag) return null;
  return Number(tag.replace("level-", ""));
}

export default function ArticlesList({
  articles,
}: {
  articles: AdminArticleListItem[];
}) {
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [groupFilter, setGroupFilter] = React.useState("all");
  const [categoryFilter, setCategoryFilter] = React.useState("all");

  const q = query.trim().toLowerCase();
  const filtered = articles.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (groupFilter === ROADMAP_TAG && !a.tags.includes(ROADMAP_TAG)) {
      return false;
    }
    if (LEVEL_TAGS.has(groupFilter) && !a.tags.includes(groupFilter)) {
      return false;
    }
    if (
      categoryFilter !== "all" &&
      normalizeArticleCategory(a.category) !== categoryFilter
    ) {
      return false;
    }
    if (
      q &&
      !a.title.toLowerCase().includes(q) &&
      !a.slug.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const hasActiveFilter =
    q !== "" ||
    statusFilter !== "all" ||
    groupFilter !== "all" ||
    categoryFilter !== "all";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau slug..."
            className="pl-8"
          />
        </div>
        <Select value={groupFilter} onValueChange={setGroupFilter}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Grup" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Grup</SelectItem>
            <SelectItem value={ROADMAP_TAG}>Roadmap</SelectItem>
            {ROADMAP_LEVELS.map((l) => (
              <SelectItem key={l.tag} value={l.tag}>
                Level {l.level} — {l.title.id}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {ARTICLE_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground sm:ml-auto">
          {filtered.length} dari {articles.length} artikel
        </p>
      </div>

      {articles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              Belum ada artikel. Buat artikel pertama Anda.
            </p>
            <Button asChild className="mt-4">
              <Link href="/admin/articles/new">
                <Plus className="size-4" />
                New Article
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              {hasActiveFilter
                ? "Tidak ada artikel yang cocok dengan filter."
                : "Belum ada artikel."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((a) => {
            const status: ArticleStatus =
              a.status === "published" ? "published" : "draft";
            const levelNumber = roadmapLevelNumber(a.tags);
            return (
              <Card key={a.id} size="sm">
                <CardContent className="flex items-center gap-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    {a.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.coverImage}
                        alt={a.title}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-[10px] text-muted-foreground">
                        No img
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/articles/${a.id}`}
                        className="truncate font-medium hover:underline"
                      >
                        {a.title}
                      </Link>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          status === "published"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {status === "published" ? "Published" : "Draft"}
                      </span>
                      {a.isFeatured && (
                        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                          Featured
                        </span>
                      )}
                      {a.tags.includes(ROADMAP_TAG) && (
                        <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium text-sky-600">
                          Roadmap
                        </span>
                      )}
                      {levelNumber !== null && (
                        <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-600">
                          Level {levelNumber}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      /articles/{a.slug} · {a.category ?? "tutorial"} ·{" "}
                      {a.readingTime ?? 1} min · {a.translationsCount} locales
                      {" · urut "}
                      {a.sortOrder}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <ToggleArticleStatusButton
                      id={a.id}
                      status={status}
                      title={a.title}
                    />
                    <Button variant="ghost" size="icon-sm" asChild>
                      <Link
                        href={`/admin/articles/${a.id}`}
                        aria-label={`Edit ${a.title}`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                    </Button>
                    <DeleteArticleButton id={a.id} title={a.title} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
