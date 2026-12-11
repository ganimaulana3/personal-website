"use client";

import Link from "next/link";
import { useState } from "react";
import BackgroundFX from "@/components/fx/BackgroundFX";
import ProjectVideoModal from "./ProjectVideoModal";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";
import { pickByLocale } from "@/lib/project-i18n";
import type { ProjectCategory, ProjectSummary } from "@/lib/projects";

type CategoryId = "all" | ProjectCategory;
interface CategoryItem {
    id: CategoryId;
    icon: React.ReactNode;
}

const CATEGORIES: CategoryItem[] = [
    {
        id: "all",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
            >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
        ),
    },
    {
        id: "web",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
            >
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
        ),
    },
    {
        id: "mobile",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
            >
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
        ),
    },
    {
        id: "others",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
            >
                <polyline points="16 18 22 12 16 6" />
                <polyline points="8 6 2 12 8 18" />
                <line x1="14" y1="4" x2="10" y2="20" />
            </svg>
        ),
    },
];

export default function ProjectsContent({
    projects,
}: {
    projects: ProjectSummary[];
}) {
    const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
    const [playingProject, setPlayingProject] = useState<ProjectSummary | null>(null);
    const { dict, locale } = useI18n();

    const mainTitle = dict.projects.mainTitle;
    const titleAccentIndex = dict.projects.mainTitle.lastIndexOf(" ");
    const titleStart =
        titleAccentIndex > 0
            ? dict.projects.mainTitle.slice(0, titleAccentIndex + 1)
            : "";
    const titleAccent =
        titleAccentIndex > 0
            ? dict.projects.mainTitle.slice(titleAccentIndex + 1)
            : dict.projects.mainTitle;

    const filteredProjects =
        activeCategory === "all"
            ? projects
            : projects.filter((project) => project.category === activeCategory);

    const visibleProjects = filteredProjects
        .slice()
        .sort((a, b) => Number(b.featured) - Number(a.featured))
        .map((project) => {
            const translation = pickByLocale(project.translations, locale);
            return {
                ...project,
                title: translation?.title ?? project.title,
                description: translation?.description ?? project.description,
            };
        });

    return (
        <BackgroundFX scene="projects">
            {/* Section Hero / Header */}
            <BlurFade delay={0}>
            <section className="relative z-10 mx-auto max-w-6xl space-y-6 md:space-y-8">
                <div className="mx-auto max-w-6xl">
                    <div className="flex flex-col-reverse items-start justify-between gap-8 md:flex-row md:items-center">

                        {/* Kolom Kiri: Teks & Deskripsi */}
                        <div className="flex max-w-[235px] flex-col space-y-1.5 sm:max-w-md md:max-w-xl md:space-y-2.5">
                            {/* Sub-judul dengan aksen garis miring */}
                            <div className="flex items-center gap-2">
                                <span
                                    className="text-brand dark:text-brand-soft font-black text-base select-none tracking-tighter transition-colors duration-300"
                                    aria-hidden="true"
                                >{"//"}</span>
                                <h2 className="text-xs font-semibold text-slate-600 tracking-wide transition-colors duration-300 dark:text-mist sm:text-sm">
                                    {dict.projects.subTitle}
                                </h2>
                            </div>

                            {/* Judul Utama */}
                            <h1 className="text-2xl font-bold leading-tight text-slate-900 transition-colors dark:text-white md:text-6xl md:font-extrabold md:leading-[1.05] md:tracking-tight">
                                {titleStart}
                                <span className="bg-gradient-to-r from-brand to-brand-soft bg-clip-text text-transparent">
                                    {titleAccent}
                                </span>
                            </h1>

                            {/* Deskripsi Singkat */}
                            <p className="text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist md:text-base">
                                {dict.projects.description}
                            </p>
                        </div>

                    </div>
                </div>
            </section>
            </BlurFade>

            {/* Section Category Filter Tabs */}
            <BlurFade delay={0.08}>
            <section className="relative mt-6">
                <div className="mx-auto max-w-6xl">
                    <div
                        role="tablist"
                        aria-label="Filter kategori proyek"
                        className="flex items-center gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {CATEGORIES.map((category) => {
                            const isActive = activeCategory === category.id;

                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setActiveCategory(category.id)}
                                    className={`group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-sm ${isActive
                                        ? "border-brand/50 bg-gradient-to-r from-brand to-brand-soft text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                                        : "border-slate-200 bg-white/80 text-slate-500 hover:border-brand/50 hover:bg-slate-50 hover:text-brand dark:border-line dark:bg-surface-2/80 dark:text-mist dark:hover:bg-surface-2 dark:hover:text-white"
                                        }`}
                                >
                                    <span
                                        className={`transition-colors duration-200 ${isActive
                                            ? "text-white"
                                            : "text-brand dark:text-brand-soft group-hover:text-brand-soft dark:group-hover:text-white"
                                            }`}
                                    >
                                        {category.icon}
                                    </span>
                                    <span>{dict.projects.filters[category.id]}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>
            </BlurFade>

            {/* Section Project Cards List */}
            <BlurFade delay={0.15}>
            <section className="relative mt-6">
                <div className="mx-auto max-w-6xl">
                    <div className="flex flex-col gap-5">
                        {visibleProjects.map((project, index) => (
                            <BlurFade
                                key={project.id}
                                delay={Math.min(index * 0.05, 0.3)}
                            >
                            <article
                                className="group relative flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white/90 p-4 transition-all duration-300 hover:border-brand/60 hover:bg-slate-50 hover:shadow-[0_8px_30px_rgba(6,182,212,0.12)] dark:border-line dark:bg-surface/90 dark:hover:bg-surface sm:flex-row sm:items-center sm:p-5"
                            >
                                {/* Thumbnail Preview (Kiri) */}
                                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:w-64 md:w-72 dark:border-line/80 dark:bg-ink-900">
                                    {project.thumbnail && (
                                        <img
                                            src={project.thumbnail}
                                            alt={`Preview ${project.title}`}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                            }}
                                        />
                                    )}

                                    {/* Placeholder dekoratif jika image belum diisi */}
                                    <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center bg-gradient-to-br from-brand/10 via-slate-100 to-slate-200 dark:from-brand/20 dark:via-surface-2 dark:to-ink-950">
                                        <span className="font-mono text-xs text-slate-400 dark:text-mist/60">
                                            {project.title}
                                        </span>
                                    </div>

                                    {/* Overlay Video: tombol play + badge durasi */}
                                    {project.videoUrl && (
                                        <button
                                            type="button"
                                            onClick={() => setPlayingProject(project)}
                                            aria-label={`Putar video ${project.title}`}
                                            className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-ink-950/75 text-white backdrop-blur-sm transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand"
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                className="ml-0.5 h-4 w-4"
                                            >
                                                <polygon points="5 3 19 12 5 21 5 3" />
                                            </svg>
                                        </button>
                                    )}
                                    {project.videoUrl && project.videoDuration && (
                                        <span className="absolute right-3 bottom-3 rounded-md bg-ink-950/80 px-2 py-0.5 font-mono text-xs font-medium text-white backdrop-blur-sm">
                                            {project.videoDuration}
                                        </span>
                                    )}
                                </div>

                                {/* Detail Konten (Kanan) */}
                                <div className="flex flex-1 flex-col justify-between self-stretch py-0.5">
                                    <div>
                                        {/* Baris Atas: Badge Featured + Tombol Action */}
                                        <div className="mb-2 flex items-start justify-between gap-4">
                                            <div className="flex flex-col gap-2">
                                                {project.featured && (
                                                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand/30 bg-brand/15 px-3 py-1 text-xs font-medium text-brand dark:text-brand-soft">
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            fill="currentColor"
                                                            className="h-3.5 w-3.5"
                                                        >
                                                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                                        </svg>
                                                        {dict.projects.featured}
                                                    </span>
                                                )}

                                                <h2 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-brand dark:text-white dark:group-hover:text-brand-soft sm:text-lg">
                                                    {project.title}
                                                </h2>
                                            </div>

                                            {/* Tombol Action Kanan Atas */}
                                            <Link
                                                href={project.detailPath}
                                                aria-label={`Buka detail ${project.title}`}
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:border-brand hover:bg-brand hover:text-white dark:border-line dark:bg-surface-2 dark:text-mist"
                                            >
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="h-4 w-4"
                                                >
                                                    <line x1="7" y1="17" x2="17" y2="7" />
                                                    <polyline points="7 7 17 7 17 17" />
                                                </svg>
                                            </Link>
                                        </div>

                                        {/* Deskripsi Proyek */}
                                        <p className="mb-5 line-clamp-2 text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist sm:text-sm">
                                            {project.description}
                                        </p>
                                    </div>

                                    {/* Tech Stack / Software Tags */}
                                    <div className="flex flex-wrap items-center gap-2">
                                        {project.tags.map((tag) => (
                                            <span
                                                key={tag.name}
                                                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors dark:border-line dark:bg-surface-2/90 dark:text-slate-200"
                                            >
                                                <span
                                                    className="h-2 w-2 rounded-full"
                                                    style={{ backgroundColor: tag.color ?? "#6b7280" }}
                                                />
                                                {tag.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </article>
                            </BlurFade>
                        ))}
                        {visibleProjects.length === 0 && (
                            <p className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500 dark:border-line dark:text-mist">
                                Belum ada project untuk kategori ini.
                            </p>
                        )}
                    </div>
                </div>
            </section>
            </BlurFade>

            {/* Section Call-to-Action (CTA) Banner */}
            <BlurFade delay={0.2}>
            <section className="relative mt-6">
                <div className="mx-auto max-w-6xl">
                    <div className="relative overflow-hidden rounded-2xl border border-brand-soft/30 bg-gradient-to-r from-[#0A151E] via-[#164E63] to-[#0A151E] px-5 py-4 shadow-[0_12px_40px_rgba(6,182,212,0.25)] sm:rounded-3xl sm:px-8 sm:py-5">

                        {/* Efek Cahaya Dekoratif */}
                        <div className="pointer-events-none absolute -top-16 -left-16 h-40 w-40 rounded-full bg-brand/30 blur-3xl" />
                        <div className="pointer-events-none absolute -right-12 -bottom-16 h-40 w-40 rounded-full bg-brand-soft/20 blur-3xl" />

                        <div className="relative z-10 flex flex-row items-center justify-between gap-4">
                            {/* Kiri: Ikon Roket + Teks — selalu sebaris */}
                            <div className="flex min-w-0 flex-row items-center gap-3">
                                {/* Ikon Roket */}
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 shadow-inner backdrop-blur-sm sm:h-12 sm:w-12">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="h-5 w-5 -rotate-12 text-brand-soft drop-shadow-[0_0_8px_rgba(34,211,238,0.6)] sm:h-6 sm:w-6"
                                    >
                                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                                        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
                                        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                                    </svg>
                                </div>

                                {/* Teks Judul & Sub-judul */}
                                <div className="min-w-0">
                                    <h2 className="mb-0.5 text-base font-semibold text-white sm:text-lg">
                                        {dict.projects.cta.title}
                                    </h2>
                                    <p className="max-w-md truncate text-xs leading-relaxed text-white/80 sm:max-w-lg sm:text-sm">
                                        {dict.projects.cta.description}
                                    </p>
                                </div>
                            </div>

                            {/* Bagian Kanan: Tombol Contact Me */}
                            <a
                                href="/chat"
                                className="group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all duration-200 hover:border-white hover:bg-white hover:text-ink-950 sm:gap-2 sm:px-5 sm:py-2.5"
                            >
                                <span>{dict.projects.cta.button}</span>
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1 sm:h-4 sm:w-4"
                                >
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>
            </section>
            </BlurFade>

            {playingProject && (
                <ProjectVideoModal
                    videoUrl={playingProject.videoUrl}
                    title={playingProject.title}
                    duration={playingProject.videoDuration}
                    onClose={() => setPlayingProject(null)}
                />
            )}
        </BackgroundFX>
    )
}
