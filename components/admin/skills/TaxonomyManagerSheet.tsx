"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DraggableAttributes,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft,
  CircleHelp,
  Copy,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "cn";
import { icons as lucideIcons } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Locale } from "@/lib/i18n";
import {
  DEFAULT_SKILL_LOCALE,
  SKILL_LOCALE_META,
  SKILL_TRANSLATION_LOCALES,
  sortByOrder,
  type SkillCategoryData,
  type SkillGroupData,
} from "@/lib/skills";
import type { TaxonomyKind as TaxonomyKindType } from "@/app/admin/(dashboard)/skills/types";
import {
  deleteSkillCategoryAction,
  deleteSkillGroupAction,
  saveSkillCategoryAction,
  saveSkillGroupAction,
  setTaxonomyFlagAction,
} from "@/app/admin/(dashboard)/skills/actions";
import type {
  SkillCategoryPayload,
  SkillGroupPayload,
} from "@/app/admin/(dashboard)/skills/types";
import { LucideIconPicker } from "./LucideIconPicker";

// ---------- List rows ----------

function CategoryIcon({ iconKey }: { iconKey: string | null }) {
  const Icon = iconKey
    ? lucideIcons[iconKey as keyof typeof lucideIcons]
    : null;
  if (!Icon) return <CircleHelp className="size-4 text-muted-foreground" />;
  return <Icon className="size-4 text-muted-foreground" />;
}

type SortableListeners = ReturnType<typeof useSortable>["listeners"];

function SortableRow({
  id,
  children,
}: {
  id: string;
  children: (props: {
    attributes: DraggableAttributes;
    listeners: SortableListeners;
    isDragging: boolean;
  }) => React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "rounded-lg border bg-card",
        isDragging && "z-10 opacity-80 shadow-lg"
      )}
    >
      {children({ attributes, listeners, isDragging })}
    </div>
  );
}

function GripButton({
  attributes,
  listeners,
  isDragging,
}: {
  attributes: DraggableAttributes;
  listeners: SortableListeners;
  isDragging: boolean;
}) {
  return (
    <button
      type="button"
      {...attributes}
      {...listeners}
      aria-label="Seret untuk mengubah urutan"
      className={cn(
        "cursor-grab rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing",
        isDragging ? "opacity-100" : "opacity-40"
      )}
    >
      <GripVertical className="size-4" />
    </button>
  );
}

function LocaleDots({ item }: { item: SkillGroupData | SkillCategoryData }) {
  const has = (locale: Locale) =>
    item.translations.some((t) => t.locale === locale);
  return (
    <div className="flex items-center gap-1" title="Status terjemahan">
      {(["en", "jp"] as Locale[]).map((locale) => (
        <span
          key={locale}
          className={cn(
            "rounded px-1 text-[9px] font-bold",
            has(locale)
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "bg-muted text-muted-foreground/60"
          )}
        >
          {SKILL_LOCALE_META[locale].code}
        </span>
      ))}
    </div>
  );
}

function TaxonomyList({
  kind,
  items,
  onEdit,
  onDeleteRequest,
  onToggleActive,
  onReorder,
}: {
  kind: TaxonomyKindType;
  items: (SkillGroupData | SkillCategoryData)[];
  onEdit: (item: SkillGroupData | SkillCategoryData) => void;
  onDeleteRequest: (item: SkillGroupData | SkillCategoryData) => void;
  onToggleActive: (item: SkillGroupData | SkillCategoryData, value: boolean) => void;
  onReorder: (orderedIds: string[]) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  const ids = useMemo(() => items.map((i) => i.id), [items]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    const next = [...ids];
    next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
    onReorder(next);
  }

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        Belum ada {kind === "group" ? "group" : "kategori"}. Tekan &quot;Add&quot;{" "}
        untuk membuat.
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {items.map((item) => (
            <SortableRow key={item.id} id={item.id}>
              {({ attributes, listeners, isDragging }) => (
                <div className="flex items-center gap-2 px-3 py-2.5">
                  <GripButton
                    attributes={attributes}
                    listeners={listeners}
                    isDragging={isDragging}
                  />
                  {kind === "category" && (
                    <CategoryIcon
                      iconKey={(item as SkillCategoryData).iconKey}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">
                        {kind === "group"
                          ? (item as SkillGroupData).title
                          : (item as SkillCategoryData).label}
                      </span>
                      {!item.isActive && (
                        <Badge variant="outline" className="text-[10px]">
                          inactive
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono">{item.slug}</span>
                      <span>·</span>
                      <span>
                        {item.skillCount} skill
                        {item.skillCount === 1 ? "" : "s"}
                      </span>
                      <LocaleDots item={item} />
                    </div>
                  </div>
                  <Switch
                    checked={item.isActive}
                    onCheckedChange={(v) => onToggleActive(item, v)}
                    aria-label={`Toggle aktif ${item.slug}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(item)}
                    aria-label={`Edit ${item.slug}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onDeleteRequest(item)}
                    aria-label={`Hapus ${item.slug}`}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              )}
            </SortableRow>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

// ---------- Editor ----------

interface GroupDraft {
  slug: string;
  title: string;
  sortOrder: number;
  isActive: boolean;
  locales: Record<Locale, { title: string }>;
}

interface CategoryDraft {
  slug: string;
  label: string;
  iconKey: string | null;
  sortOrder: number;
  isActive: boolean;
  locales: Record<Locale, { label: string }>;
}

function emptyLocales<T>(factory: () => T): Record<Locale, T> {
  return {
    id: factory(),
    en: factory(),
    jp: factory(),
  } as Record<Locale, T>;
}

function groupToDraft(item: SkillGroupData | null, nextSort: number): GroupDraft {
  const locales = emptyLocales(() => ({ title: "" }));
  for (const t of item?.translations ?? []) {
    locales[t.locale] = { title: t.title };
  }
  return {
    slug: item?.slug ?? "",
    title: item?.title ?? "",
    sortOrder: item?.sortOrder ?? nextSort,
    isActive: item?.isActive ?? true,
    locales,
  };
}

function categoryToDraft(
  item: SkillCategoryData | null,
  nextSort: number
): CategoryDraft {
  const locales = emptyLocales(() => ({ label: "" }));
  for (const t of item?.translations ?? []) {
    locales[t.locale] = { label: t.label };
  }
  return {
    slug: item?.slug ?? "",
    label: item?.label ?? "",
    iconKey: item?.iconKey ?? null,
    sortOrder: item?.sortOrder ?? nextSort,
    isActive: item?.isActive ?? true,
    locales,
  };
}

function TaxonomyEditor({
  kind,
  item,
  nextSortOrder,
  onBack,
  onSaved,
  onDeleted,
}: {
  kind: TaxonomyKindType;
  item: SkillGroupData | SkillCategoryData | null;
  nextSortOrder: number;
  onBack: () => void;
  onSaved: (
    kind: TaxonomyKindType,
    item: SkillGroupData | SkillCategoryData
  ) => void;
  onDeleted: (kind: TaxonomyKindType, id: string) => void;
}) {
  const isGroup = kind === "group";
  const [groupDraft, setGroupDraft] = useState<GroupDraft>(() =>
    groupToDraft(isGroup ? (item as SkillGroupData) : null, nextSortOrder)
  );
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(() =>
    categoryToDraft(isGroup ? null : (item as SkillCategoryData), nextSortOrder)
  );
  const [activeLocale, setActiveLocale] = useState<Locale>(DEFAULT_SKILL_LOCALE);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const skillCount = item?.skillCount ?? 0;
  const displayName = isGroup
    ? (item as SkillGroupData | null)?.title
    : (item as SkillCategoryData | null)?.label;

  function updateGroupLocale(locale: Locale, title: string) {
    setGroupDraft((p) => ({
      ...p,
      locales: { ...p.locales, [locale]: { title } },
    }));
  }
  function updateCategoryLocale(locale: Locale, label: string) {
    setCategoryDraft((p) => ({
      ...p,
      locales: { ...p.locales, [locale]: { label } },
    }));
  }
  function copyDefault(kind2: "group" | "category", locale: Locale) {
    if (kind2 === "group") {
      setGroupDraft((p) => ({
        ...p,
        locales: { ...p.locales, [locale]: { title: p.title } },
      }));
    } else {
      setCategoryDraft((p) => ({
        ...p,
        locales: { ...p.locales, [locale]: { label: p.label } },
      }));
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setFormError(null);
    setFieldErrors({});

    const translations = Object.fromEntries(
      SKILL_TRANSLATION_LOCALES.map((locale) => [
        locale,
        isGroup
          ? { title: groupDraft.locales[locale]?.title ?? "" }
          : { label: categoryDraft.locales[locale]?.label ?? "" },
      ])
    );

    const res = isGroup
      ? await saveSkillGroupAction({
          id: item?.id ?? null,
          slug: groupDraft.slug,
          title: groupDraft.title,
          sortOrder: groupDraft.sortOrder,
          isActive: groupDraft.isActive,
          translations: translations as SkillGroupPayload["translations"],
        })
      : await saveSkillCategoryAction({
          id: item?.id ?? null,
          slug: categoryDraft.slug,
          label: categoryDraft.label,
          iconKey: categoryDraft.iconKey,
          sortOrder: categoryDraft.sortOrder,
          isActive: categoryDraft.isActive,
          translations: translations as SkillCategoryPayload["translations"],
        });

    setIsSaving(false);
    if (!res.ok) {
      setFormError(res.error);
      setFieldErrors(res.fieldErrors ?? {});
      return;
    }
    onSaved(kind, res.item);
    onBack();
  }

  async function handleDelete() {
    if (!item) return;
    setIsDeleting(true);
    setDeleteError(null);
    const res = isGroup
      ? await deleteSkillGroupAction(item.id)
      : await deleteSkillCategoryAction(item.id);
    setIsDeleting(false);
    if (!res.ok) {
      setDeleteError(res.error);
      return;
    }
    setDeleteOpen(false);
    onDeleted(kind, item.id);
    onBack();
  }

  const baseValue = isGroup ? groupDraft.title : categoryDraft.label;
  const baseFieldError = isGroup ? fieldErrors.title : fieldErrors.label;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft />
          Kembali
        </Button>
        <h3 className="text-sm font-semibold">
          {item ? `Edit ${kind === "group" ? "Group" : "Category"}` : `New ${kind === "group" ? "Group" : "Category"}`}
          {displayName ? ` — ${displayName}` : ""}
        </h3>
      </div>

      <FieldGroup>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(fieldErrors.slug)}>
            <FieldLabel htmlFor="tx-slug">Slug *</FieldLabel>
            <Input
              id="tx-slug"
              value={isGroup ? groupDraft.slug : categoryDraft.slug}
              onChange={(e) =>
                isGroup
                  ? setGroupDraft((p) => ({ ...p, slug: e.target.value }))
                  : setCategoryDraft((p) => ({ ...p, slug: e.target.value }))
              }
              placeholder="huruf-kecil-dan-strip"
            />
            <FieldError>{fieldErrors.slug}</FieldError>
          </Field>
          <Field data-invalid={Boolean(fieldErrors.sortOrder)}>
            <FieldLabel htmlFor="tx-sort">Sort order</FieldLabel>
            <Input
              id="tx-sort"
              type="number"
              value={isGroup ? groupDraft.sortOrder : categoryDraft.sortOrder}
              onChange={(e) =>
                isGroup
                  ? setGroupDraft((p) => ({
                      ...p,
                      sortOrder: Number(e.target.value) || 0,
                    }))
                  : setCategoryDraft((p) => ({
                      ...p,
                      sortOrder: Number(e.target.value) || 0,
                    }))
              }
            />
            <FieldError>{fieldErrors.sortOrder}</FieldError>
          </Field>
        </div>

        <Field data-invalid={Boolean(baseFieldError)}>
          <FieldLabel htmlFor="tx-label">
            {isGroup ? "Title (default / ID) *" : "Label (default / ID) *"}
          </FieldLabel>
          <Input
            id="tx-label"
            value={baseValue}
            onChange={(e) =>
              isGroup
                ? setGroupDraft((p) => ({ ...p, title: e.target.value }))
                : setCategoryDraft((p) => ({ ...p, label: e.target.value }))
            }
            placeholder={isGroup ? "mis. Technical Skills" : "mis. Programming"}
          />
          <FieldError>{baseFieldError}</FieldError>
        </Field>

        {!isGroup && (
          <Field data-invalid={Boolean(fieldErrors.iconKey)}>
            <FieldLabel>Icon (Lucide)</FieldLabel>
            <LucideIconPicker
              value={categoryDraft.iconKey}
              onChange={(v) =>
                setCategoryDraft((p) => ({ ...p, iconKey: v }))
              }
            />
            <FieldError>{fieldErrors.iconKey}</FieldError>
          </Field>
        )}

        <div className="flex items-center gap-2">
          <Switch
            id="tx-active"
            checked={isGroup ? groupDraft.isActive : categoryDraft.isActive}
            onCheckedChange={(v) =>
              isGroup
                ? setGroupDraft((p) => ({ ...p, isActive: v }))
                : setCategoryDraft((p) => ({ ...p, isActive: v }))
            }
          />
          <label htmlFor="tx-active" className="text-sm font-medium">
            Active — tampil di filter & halaman publik
          </label>
        </div>

        {/* Locale tabs untuk terjemahan non-default */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Terjemahan
            </p>
            {activeLocale !== DEFAULT_SKILL_LOCALE && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => copyDefault(kind, activeLocale)}
              >
                <Copy />
                Salin dari Default
              </Button>
            )}
          </div>
          <Tabs
            value={activeLocale}
            onValueChange={(v) => setActiveLocale(v as Locale)}
          >
            <TabsList>
              <TabsTrigger value={DEFAULT_SKILL_LOCALE} className="gap-2">
                <span className="font-semibold">
                  {SKILL_LOCALE_META[DEFAULT_SKILL_LOCALE].code}
                </span>
                <Badge variant="outline" className="px-1 text-[10px]">
                  DEFAULT
                </Badge>
              </TabsTrigger>
              {SKILL_TRANSLATION_LOCALES.map((locale) => (
                <TabsTrigger key={locale} value={locale} className="gap-2">
                  <span className="font-semibold">
                    {SKILL_LOCALE_META[locale].code}
                  </span>
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {SKILL_LOCALE_META[locale].label}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Default locale → edit field base */}
            <div className="pt-3 text-xs text-muted-foreground">
              {SKILL_LOCALE_META[DEFAULT_SKILL_LOCALE].label} — gunakan field{" "}
              {isGroup ? "Title" : "Label"} di atas.
            </div>

            {SKILL_TRANSLATION_LOCALES.map((locale) => {
              const value = isGroup
                ? groupDraft.locales[locale]?.title ?? ""
                : categoryDraft.locales[locale]?.label ?? "";
              return (
                <div key={locale} className="pt-3" hidden={activeLocale !== locale}>
                  <Field>
                    <FieldLabel htmlFor={`tx-tr-${locale}`}>
                      {isGroup ? "Title" : "Label"} —{" "}
                      {SKILL_LOCALE_META[locale].label}
                    </FieldLabel>
                    <Input
                      id={`tx-tr-${locale}`}
                      value={value}
                      onChange={(e) =>
                        isGroup
                          ? updateGroupLocale(locale, e.target.value)
                          : updateCategoryLocale(locale, e.target.value)
                      }
                      placeholder={baseValue || "Fallback ke default"}
                    />
                  </Field>
                </div>
              );
            })}
          </Tabs>
        </div>

        {formError && (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}
      </FieldGroup>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        {item ? (
          <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 />
              Hapus
            </Button>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Hapus {kind === "group" ? "group" : "kategori"} ini?
                </AlertDialogTitle>
                <AlertDialogDescription asChild>
                  <div className="space-y-2">
                    <p>
                      <strong>{displayName}</strong> (
                      <span className="font-mono">{item.slug}</span>) beserta
                      seluruh terjemahannya akan dihapus permanen.
                    </p>
                    {skillCount > 0 ? (
                      <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-amber-700 dark:text-amber-400">
                        {skillCount} skill saat ini terkait. Setelah dihapus,
                        relasi mereka menjadi <strong>Uncategorized</strong>{" "}
                        — skill TIDAK ikut terhapus.
                      </p>
                    ) : (
                      <p className="text-muted-foreground">
                        Tidak ada skill yang terkait.
                      </p>
                    )}
                    {deleteError && (
                      <p className="text-destructive">{deleteError}</p>
                    )}
                  </div>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isDeleting}>
                  Batal
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={isDeleting}
                  onClick={(e) => {
                    e.preventDefault();
                    void handleDelete();
                  }}
                >
                  {isDeleting ? "Menghapus…" : "Hapus Permanen"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onBack}>
            Batal
          </Button>
          <Button type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Menyimpan…" : item ? "Simpan" : "Buat"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------- Sheet root ----------

export function TaxonomyManagerSheet({
  open,
  onOpenChange,
  groups,
  categories,
  onUpsert,
  onDeleted,
  onReorder,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: SkillGroupData[];
  categories: SkillCategoryData[];
  onUpsert: (
    kind: TaxonomyKindType,
    item: SkillGroupData | SkillCategoryData
  ) => void;
  onDeleted: (kind: TaxonomyKindType, id: string) => void;
  onReorder: (kind: TaxonomyKindType, orderedIds: string[]) => void;
}) {
  const [tab, setTab] = useState<"group" | "category">("group");
  const [editing, setEditing] = useState<{
    kind: TaxonomyKindType;
    item: SkillGroupData | SkillCategoryData | null;
  } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    kind: TaxonomyKindType;
    item: SkillGroupData | SkillCategoryData;
  } | null>(null);

  const sortedGroups = useMemo(() => sortByOrder(groups), [groups]);
  const sortedCategories = useMemo(() => sortByOrder(categories), [categories]);

  const nextGroupSort = Math.max(0, ...groups.map((g) => g.sortOrder)) + 1;
  const nextCategorySort =
    Math.max(0, ...categories.map((c) => c.sortOrder)) + 1;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-2xl">
        <SheetHeader className="border-b">
          <SheetTitle>Groups &amp; Categories</SheetTitle>
          <SheetDescription>
            Kelola taksonomi skill dan terjemahan (ID default · EN · JP) tanpa
            meninggalkan halaman ini.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {editing ? (
            <TaxonomyEditor
              key={`${editing.kind}-${editing.item?.id ?? "new"}`}
              kind={editing.kind}
              item={editing.item}
              nextSortOrder={
                editing.kind === "group" ? nextGroupSort : nextCategorySort
              }
              onBack={() => setEditing(null)}
              onSaved={(kind, item) => onUpsert(kind, item)}
              onDeleted={(kind, id) => onDeleted(kind, id)}
            />
          ) : (
            <>
              <Tabs
                value={tab}
                onValueChange={(v) => setTab(v as "group" | "category")}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <TabsList>
                    <TabsTrigger value="group" className="gap-2">
                      Groups
                      <span className="rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
                        {groups.length}
                      </span>
                    </TabsTrigger>
                    <TabsTrigger value="category" className="gap-2">
                      Categories
                      <span className="rounded-full bg-muted px-1.5 text-[10px] font-semibold text-muted-foreground">
                        {categories.length}
                      </span>
                    </TabsTrigger>
                  </TabsList>
                  <Button
                    size="sm"
                    onClick={() =>
                      setEditing({ kind: tab, item: null })
                    }
                  >
                    <Plus />
                    Add {tab === "group" ? "Group" : "Category"}
                  </Button>
                </div>
              </Tabs>

              {tab === "group" ? (
                <TaxonomyList
                  kind="group"
                  items={sortedGroups}
                  onEdit={(item) =>
                    setEditing({ kind: "group", item: item as SkillGroupData })
                  }
                  onDeleteRequest={(item) =>
                    setPendingDelete({
                      kind: "group",
                      item: item as SkillGroupData,
                    })
                  }
                  onToggleActive={async (item, value) => {
                    const res = await setTaxonomyFlagAction(
                      "group",
                      item.id,
                      value
                    );
                    if (res.ok) {
                      onUpsert("group", {
                        ...(item as SkillGroupData),
                        isActive: value,
                      });
                    }
                  }}
                  onReorder={(ids) => onReorder("group", ids)}
                />
              ) : (
                <TaxonomyList
                  kind="category"
                  items={sortedCategories}
                  onEdit={(item) =>
                    setEditing({
                      kind: "category",
                      item: item as SkillCategoryData,
                    })
                  }
                  onDeleteRequest={(item) =>
                    setPendingDelete({
                      kind: "category",
                      item: item as SkillCategoryData,
                    })
                  }
                  onToggleActive={async (item, value) => {
                    const res = await setTaxonomyFlagAction(
                      "category",
                      item.id,
                      value
                    );
                    if (res.ok) {
                      onUpsert("category", {
                        ...(item as SkillCategoryData),
                        isActive: value,
                      });
                    }
                  }}
                  onReorder={(ids) => onReorder("category", ids)}
                />
              )}
            </>
          )}
        </div>
      </SheetContent>

      {/* Delete confirmation untuk penghapusan langsung dari list row */}
      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(v) => !v && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Hapus {pendingDelete?.kind === "group" ? "group" : "kategori"}{" "}
              ini?
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                {pendingDelete && (
                  <>
                    <p>
                      <strong>
                        {pendingDelete.kind === "group"
                          ? (pendingDelete.item as SkillGroupData).title
                          : (pendingDelete.item as SkillCategoryData).label}
                      </strong>{" "}
                      (
                      <span className="font-mono">
                        {pendingDelete.item.slug}
                      </span>
                      ) beserta seluruh terjemahannya akan dihapus permanen.
                    </p>
                    {pendingDelete.item.skillCount > 0 ? (
                      <p className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-amber-700 dark:text-amber-400">
                        {pendingDelete.item.skillCount} skill terkait akan
                        menjadi <strong>Uncategorized</strong> — skill TIDAK
                        ikut terhapus.
                      </p>
                    ) : (
                      <p className="text-muted-foreground">
                        Tidak ada skill yang terkait.
                      </p>
                    )}
                  </>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={async (e) => {
                e.preventDefault();
                if (!pendingDelete) return;
                const { kind, item } = pendingDelete;
                const res =
                  kind === "group"
                    ? await deleteSkillGroupAction(item.id)
                    : await deleteSkillCategoryAction(item.id);
                if (res.ok) {
                  onDeleted(kind, item.id);
                  setPendingDelete(null);
                }
              }}
            >
              Hapus Permanen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Sheet>
  );
}
