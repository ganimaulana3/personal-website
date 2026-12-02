"use client";

import { useMemo, useState } from "react";
import {
  FolderTree,
  Layers,
  LayoutGrid,
  List,
  Plus,
  Search,
  Star,
  Tags,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  reorderSkillCategoriesAction,
  reorderSkillGroupsAction,
  reorderSkillsAction,
  setSkillFlagAction,
} from "@/app/admin/(dashboard)/skills/actions";
import {
  sortByOrder,
  type SkillCategoryData,
  type SkillData,
  type SkillGroupData,
} from "@/lib/skills";
import type { TaxonomyKind } from "@/app/admin/(dashboard)/skills/types";
import { SkillDndList, SkillGridCard, SkillRowContent } from "./SkillList";
import { SkillEditorSheet } from "./SkillEditorSheet";
import { TaxonomyManagerSheet } from "./TaxonomyManagerSheet";
import { UncategorizedPill } from "./SkillBits";

const ALL = "__all__";
const NONE = "__none__";

type ViewMode = "grouped" | "flat" | "grid";
type FeaturedFilter = "all" | "featured" | "not";
type StatusFilter = "all" | "active" | "inactive";

const FEATURED_HOME_LIMIT = 8;

export function SkillsWorkspace({
  initialSkills,
  initialGroups,
  initialCategories,
}: {
  initialSkills: SkillData[];
  initialGroups: SkillGroupData[];
  initialCategories: SkillCategoryData[];
}) {
  const [skills, setSkills] = useState<SkillData[]>(() =>
    sortByOrder(initialSkills)
  );
  const [groups, setGroups] = useState<SkillGroupData[]>(() =>
    sortByOrder(initialGroups)
  );
  const [categories, setCategories] = useState<SkillCategoryData[]>(() =>
    sortByOrder(initialCategories)
  );

  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>(ALL);
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL);
  const [featuredFilter, setFeaturedFilter] = useState<FeaturedFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grouped");

  const [skillEditor, setSkillEditor] = useState<SkillData | "new" | null>(null);
  const [taxOpen, setTaxOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const hasActiveFilters =
    search.trim() !== "" ||
    groupFilter !== ALL ||
    categoryFilter !== ALL ||
    featuredFilter !== "all" ||
    statusFilter !== "all";

  // Drag hanya masuk akal saat daftar tidak difilter — urutan global harus utuh.
  const canReorder = !hasActiveFilters;

  const featuredCount = useMemo(
    () => skills.filter((s) => s.isFeatured && s.isActive).length,
    [skills]
  );

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return skills.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q)) return false;
      if (groupFilter === NONE && s.groupId) return false;
      if (groupFilter !== ALL && groupFilter !== NONE && s.groupId !== groupFilter)
        return false;
      if (categoryFilter === NONE && s.categoryId) return false;
      if (
        categoryFilter !== ALL &&
        categoryFilter !== NONE &&
        s.categoryId !== categoryFilter
      )
        return false;
      if (featuredFilter === "featured" && !s.isFeatured) return false;
      if (featuredFilter === "not" && s.isFeatured) return false;
      if (statusFilter === "active" && !s.isActive) return false;
      if (statusFilter === "inactive" && s.isActive) return false;
      return true;
    });
  }, [
    skills,
    search,
    groupFilter,
    categoryFilter,
    featuredFilter,
    statusFilter,
  ]);

  const sortedGroups = useMemo(() => sortByOrder(groups), [groups]);
  const sortedCategories = useMemo(() => sortByOrder(categories), [categories]);

  // Sections untuk grouped view: group yang punya ≥1 skill terfilter + Uncategorized.
  const groupedSections = useMemo(() => {
    const sections: {
      key: string;
      title: string;
      group: SkillGroupData | null;
      items: SkillData[];
    }[] = [];

    const byGroup = new Map<string, SkillData[]>();
    const uncategorized: SkillData[] = [];

    for (const skill of filteredSkills) {
      const belongs =
        skill.groupId && groups.some((g) => g.id === skill.groupId);
      if (belongs && skill.groupId) {
        const list = byGroup.get(skill.groupId) ?? [];
        list.push(skill);
        byGroup.set(skill.groupId, list);
      } else {
        uncategorized.push(skill);
      }
    }

    for (const group of sortedGroups) {
      const items = byGroup.get(group.id);
      if (items?.length) {
        sections.push({
          key: group.id,
          title: group.title,
          group,
          items: sortByOrder(items),
        });
      }
    }

    // Group yang punya skill tapi tidak ada di daftar groups (edge: data stale)
    // sudah ditangani fallback uncategorized di atas.

    if (uncategorized.length > 0) {
      sections.push({
        key: "__uncategorized__",
        title: "Uncategorized",
        group: null,
        items: sortByOrder(uncategorized),
      });
    }

    return sections;
  }, [filteredSkills, sortedGroups, groups]);

  // ---------- Skill handlers ----------

  function handleSkillSaved(saved: SkillData, isNew: boolean) {
    setSkills((prev) => {
      const next = isNew
        ? [...prev, saved]
        : prev.map((s) => (s.id === saved.id ? saved : s));
      return sortByOrder(next);
    });
    setNotice(isNew ? "Skill baru dibuat." : "Skill disimpan.");
    setTimeout(() => setNotice(null), 3000);
  }

  function handleSkillDeleted(id: string) {
    setSkills((prev) => prev.filter((s) => s.id !== id));
    setSkillEditor(null);
  }

  async function handleSkillFlag(
    skill: SkillData,
    field: "isFeatured" | "isActive",
    value: boolean
  ) {
    const snapshot = skills;
    setSkills((prev) =>
      prev.map((s) => (s.id === skill.id ? { ...s, [field]: value } : s))
    );
    const res = await setSkillFlagAction(skill.id, field, value);
    if (!res.ok) {
      setSkills(snapshot);
      setActionError(res.error);
    }
  }

  function applyReorderSnapshot(orderedIds: string[]) {
    // Mirror logika server: slot sortOrder lama dipertahankan, hanya
    // dipermutasi mengikuti urutan baru.
    const scope = new Map(orderedIds.map((id) => [id, true]));
    const scoped = skills
      .filter((s) => scope.has(s.id))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
    const slots = scoped.map((s) => s.sortOrder).sort((a, b) => a - b);
    const slotById = new Map<string, number>();
    orderedIds.forEach((id, i) => {
      if (slots[i] !== undefined) slotById.set(id, slots[i]);
    });
    return (prev: SkillData[]) =>
      prev.map((s) =>
        slotById.has(s.id) ? { ...s, sortOrder: slotById.get(s.id)! } : s
      );
  }

  async function handleSkillReorder(orderedIds: string[]) {
    const snapshot = skills;
    setSkills(applyReorderSnapshot(orderedIds));
    const res = await reorderSkillsAction(orderedIds);
    if (!res.ok) {
      setSkills(snapshot);
      setActionError(res.error);
    }
  }

  // ---------- Taxonomy handlers ----------

  function handleTaxonomyUpsert(
    kind: TaxonomyKind,
    item: SkillGroupData | SkillCategoryData
  ) {
    if (kind === "group") {
      const g = item as SkillGroupData;
      setGroups((prev) =>
        sortByOrder(
          prev.some((x) => x.id === g.id)
            ? prev.map((x) => (x.id === g.id ? g : x))
            : [...prev, g]
        )
      );
    } else {
      const c = item as SkillCategoryData;
      setCategories((prev) =>
        sortByOrder(
          prev.some((x) => x.id === c.id)
            ? prev.map((x) => (x.id === c.id ? c : x))
            : [...prev, c]
        )
      );
    }
  }

  function handleTaxonomyDeleted(kind: TaxonomyKind, id: string) {
    if (kind === "group") {
      setGroups((prev) => prev.filter((g) => g.id !== id));
      // onDelete: SetNull — skill terkait menjadi Uncategorized
      setSkills((prev) =>
        prev.map((s) =>
          s.groupId === id ? { ...s, groupId: null, group: null } : s
        )
      );
    } else {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setSkills((prev) =>
        prev.map((s) =>
          s.categoryId === id ? { ...s, categoryId: null, category: null } : s
        )
      );
    }
  }

  function handleTaxonomyReorder(kind: TaxonomyKind, orderedIds: string[]) {
    const snapshot = kind === "group" ? groups : categories;
    const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
    const apply = <T extends { id: string; sortOrder: number }>(list: T[]) =>
      sortByOrder(
        list.map((x) =>
          orderMap.has(x.id) ? { ...x, sortOrder: orderMap.get(x.id)! } : x
        )
      );

    if (kind === "group") {
      setGroups((prev) => apply(prev));
    } else {
      setCategories((prev) => apply(prev));
    }

    const action =
      kind === "group" ? reorderSkillGroupsAction : reorderSkillCategoriesAction;
    action(orderedIds).then((res) => {
      if (!res.ok) {
        if (kind === "group") setGroups(snapshot as SkillGroupData[]);
        else setCategories(snapshot as SkillCategoryData[]);
        setActionError(res.error);
      }
    });
  }

  // ---------- Render helpers ----------

  function renderSkillList(items: SkillData[]) {
    if (!canReorder) {
      return (
        <div className="divide-y rounded-xl border bg-card">
          {items.map((skill) => (
            <div key={skill.id} className="px-3 py-2.5">
              <SkillRowContent
                skill={skill}
                onEdit={() => setSkillEditor(skill)}
                onToggleFeatured={(v) => handleSkillFlag(skill, "isFeatured", v)}
                onToggleActive={(v) => handleSkillFlag(skill, "isActive", v)}
              />
            </div>
          ))}
        </div>
      );
    }
    return (
      <SkillDndList
        items={items}
        onReorder={handleSkillReorder}
        onEdit={(s) => setSkillEditor(s)}
        onToggleFeatured={(s, v) => handleSkillFlag(s, "isFeatured", v)}
        onToggleActive={(s, v) => handleSkillFlag(s, "isActive", v)}
      />
    );
  }

  const activeSkillCount = skills.filter((s) => s.isActive).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Skills Workspace
          </h1>
          <p className="text-sm text-muted-foreground">
            {activeSkillCount} active · {skills.length} total ·{" "}
            <span
              className={cn(
                featuredCount > FEATURED_HOME_LIMIT &&
                  "font-medium text-amber-600 dark:text-amber-400"
              )}
            >
              {featuredCount} featured on Home
              {featuredCount > FEATURED_HOME_LIMIT &&
                ` (>${FEATURED_HOME_LIMIT} — cek proporsi SkillsCard)`}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setTaxOpen(true)}>
            <Tags />
            Groups &amp; Categories
          </Button>
          <Button onClick={() => setSkillEditor("new")}>
            <Plus />
            New Skill
          </Button>
        </div>
      </div>

      {notice && (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400">
          {notice}
        </p>
      )}
      {actionError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {actionError}
        </p>
      )}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari skill…"
              className="pl-8"
            />
          </div>
          <Select value={groupFilter} onValueChange={setGroupFilter}>
            <SelectTrigger className="w-full lg:w-44">
              <SelectValue placeholder="Group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All groups</SelectItem>
              <SelectItem value={NONE}>Uncategorized</SelectItem>
              {sortedGroups.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.title}
                  {!g.isActive ? " (inactive)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full lg:w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              <SelectItem value={NONE}>Uncategorized</SelectItem>
              {sortedCategories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.label}
                  {!c.isActive ? " (inactive)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={featuredFilter}
            onValueChange={(v) => setFeaturedFilter(v as FeaturedFilter)}
          >
            <SelectTrigger className="w-full lg:w-36">
              <SelectValue placeholder="Featured" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Featured: all</SelectItem>
              <SelectItem value="featured">
                <span className="flex items-center gap-1.5">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  Featured only
                </span>
              </SelectItem>
              <SelectItem value="not">Not featured</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as StatusFilter)}
          >
            <SelectTrigger className="w-full lg:w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <p className="text-xs text-muted-foreground">
            {filteredSkills.length} skill
            {filteredSkills.length === 1 ? "" : "s"} ditampilkan
            {hasActiveFilters && (
              <span className="ml-1 italic">
                — drag &amp; drop nonaktif saat filter aktif
              </span>
            )}
          </p>
          <div className="flex items-center rounded-lg bg-muted p-1">
            {(
              [
                ["grouped", "Grouped", Layers],
                ["flat", "Flat", List],
                ["grid", "Grid", LayoutGrid],
              ] as const
            ).map(([mode, label, Icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  viewMode === mode
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      {filteredSkills.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <FolderTree className="mx-auto size-8 text-muted-foreground/50" />
          <p className="mt-2 text-sm text-muted-foreground">
            {skills.length === 0
              ? "Belum ada skill. Tekan \"New Skill\" untuk memulai."
              : "Tidak ada skill yang cocok dengan filter."}
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearch("");
                setGroupFilter(ALL);
                setCategoryFilter(ALL);
                setFeaturedFilter("all");
                setStatusFilter("all");
              }}
            >
              Reset filter
            </Button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSkills.map((skill) => (
            <SkillGridCard
              key={skill.id}
              skill={skill}
              onEdit={() => setSkillEditor(skill)}
              onToggleFeatured={(v) => handleSkillFlag(skill, "isFeatured", v)}
              onToggleActive={(v) => handleSkillFlag(skill, "isActive", v)}
            />
          ))}
        </div>
      ) : viewMode === "flat" ? (
        renderSkillList(filteredSkills)
      ) : (
        <div className="space-y-5">
          {groupedSections.map((section) => (
            <section key={section.key}>
              <div className="mb-2 flex items-center gap-2">
                {section.group ? (
                  <h2 className="text-sm font-semibold">{section.title}</h2>
                ) : (
                  <h2 className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                    <UncategorizedPill />
                  </h2>
                )}
                {section.group && !section.group.isActive && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                    group inactive
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {section.items.length} skill
                  {section.items.length === 1 ? "" : "s"}
                </span>
              </div>
              {renderSkillList(section.items)}
            </section>
          ))}
        </div>
      )}

      {/* Sheets */}
      {skillEditor !== null && (
        <SkillEditorSheet
          key={skillEditor === "new" ? "new" : skillEditor.id}
          skill={skillEditor === "new" ? null : skillEditor}
          groups={sortedGroups}
          categories={sortedCategories}
          open
          onOpenChange={(v) => !v && setSkillEditor(null)}
          onSaved={handleSkillSaved}
          onDeleted={handleSkillDeleted}
          onTaxonomyUpsert={handleTaxonomyUpsert}
        />
      )}

      <TaxonomyManagerSheet
        open={taxOpen}
        onOpenChange={setTaxOpen}
        groups={sortedGroups}
        categories={sortedCategories}
        onUpsert={handleTaxonomyUpsert}
        onDeleted={handleTaxonomyDeleted}
        onReorder={handleTaxonomyReorder}
      />
    </div>
  );
}
