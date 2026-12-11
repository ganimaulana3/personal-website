"use client"

import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import {
    Star,
    ChevronLeft,
    ChevronRight,
    Calendar,
    Users,
    Link2,
    ArrowUpRight,
    Lightbulb,
    Check,
    Image as ImageIcon,
    Play,
    X,
    ZoomIn,
    ZoomOut,
    RotateCcw,
    GitCommitHorizontal,
    ArrowRight,
} from "lucide-react";
import BackgroundFX from "@/components/fx/BackgroundFX";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";
import { getProjectVideo } from "@/lib/project-video";
import { pickByLocale } from "@/lib/project-i18n";
import type { ProjectDetail, ProjectImageItem } from "@/lib/projects";

/** Reusable section heading. */
function SectionHeading({
    id,
    icon,
    title,
}: {
    id: string;
    icon: React.ReactNode;
    title: string;
}) {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/15 text-brand dark:text-brand-soft shrink-0">
                {icon}
            </div>
            <h2 id={id} className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {title}
            </h2>
        </div>
    );
}

export default function DetailContent({ project }: { project: ProjectDetail }) {
    const [selectedImage, setSelectedImage] = useState<ProjectImageItem | null>(null);
    const [showAllFeatures, setShowAllFeatures] = useState(false);
    const [featureViewer, setFeatureViewer] = useState<{
        title: string;
        images: { id: string; url: string; alt: string | null }[];
    } | null>(null);
    const [featureCategoryFilter, setFeatureCategoryFilter] = useState<string | null>(null);
    const [lightboxZoom, setLightboxZoom] = useState(1);
    const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
    const lightboxDrag = useRef<{
        pointerId: number;
        startX: number;
        startY: number;
        panX: number;
        panY: number;
    } | null>(null);
    const lightboxDragMoved = useRef(false);
    const { locale, dict: Dict } = useI18n();
    const detailDict = Dict.projects.detail;

    const translation = pickByLocale(project.translations, locale);
    const title = translation?.title ?? project.title;
    const description = translation?.description ?? project.description;
    const role = translation?.role ?? project.role;
    const startDate = translation?.startDate ?? project.startDate;

    const slides: ProjectImageItem[] =
        project.mockups.length > 0
            ? project.mockups
            : project.gallery.length > 0
                ? project.gallery
                : project.thumbnail
                    ? [
                        {
                            id: "thumbnail",
                            url: project.thumbnail,
                            alt: title,
                            kind: "mockup",
                            sortOrder: 0,
                        },
                    ]
                    : [];

    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
    const [selectedIndex, setSelectedIndex] = useState(0);

    const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
    const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
    const scrollTo = useCallback(
        (index: number) => emblaApi?.scrollTo(index),
        [emblaApi]
    );

    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        setSelectedIndex(emblaApi.selectedScrollSnap());
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;
        emblaApi.on("select", onSelect);
        emblaApi.on("reInit", onSelect);
        return () => {
            emblaApi.off("select", onSelect);
            emblaApi.off("reInit", onSelect);
        };
    }, [emblaApi, onSelect]);

    // ── Gallery carousel ──
    const [galleryEmblaRef, galleryEmblaApi] = useEmblaCarousel({
        align: "start",
        containScroll: "trimSnaps",
    });
    const [galleryIndex, setGalleryIndex] = useState(0);
    const galleryDragStart = useRef<{ x: number; y: number } | null>(null);

    const galleryScrollPrev = useCallback(
        () => galleryEmblaApi?.scrollPrev(),
        [galleryEmblaApi]
    );
    const galleryScrollNext = useCallback(
        () => galleryEmblaApi?.scrollNext(),
        [galleryEmblaApi]
    );

    const onGallerySelect = useCallback(() => {
        if (!galleryEmblaApi) return;
        setGalleryIndex(galleryEmblaApi.selectedScrollSnap());
    }, [galleryEmblaApi]);

    useEffect(() => {
        if (!galleryEmblaApi) return;
        galleryEmblaApi.on("select", onGallerySelect);
        galleryEmblaApi.on("reInit", onGallerySelect);
        return () => {
            galleryEmblaApi.off("select", onGallerySelect);
            galleryEmblaApi.off("reInit", onGallerySelect);
        };
    }, [galleryEmblaApi, onGallerySelect]);

    const openLightbox = useCallback((item: ProjectImageItem) => {
        setLightboxZoom(1);
        setLightboxPan({ x: 0, y: 0 });
        lightboxDrag.current = null;
        lightboxDragMoved.current = false;
        setSelectedImage(item);
    }, []);
    const keyFeatureItems = project.keyFeatures.map((feature) => ({
        ...feature,
        text:
            pickByLocale(feature.translations, locale)?.text ?? feature.text,
    }));
    const keyFeatures = keyFeatureItems.map((feature) => feature.text);
    const featureGroups = (() => {
        const groups = new Map<
            string,
            {
                category: (typeof keyFeatureItems)[number]["category"];
                items: typeof keyFeatureItems;
            }
        >();
        for (const feature of keyFeatureItems) {
            const key = feature.category?.id ?? "__none";
            const group = groups.get(key) ?? { category: feature.category, items: [] };
            group.items.push(feature);
            groups.set(key, group);
        }
        return [...groups.values()].sort(
            (a, b) =>
                (a.category?.sortOrder ?? Number.MAX_SAFE_INTEGER) -
                (b.category?.sortOrder ?? Number.MAX_SAFE_INTEGER)
        );
    })();
    const baseGalleryImages = project.gallery;
    const featureGalleryImages: ProjectImageItem[] = keyFeatureItems
        .flatMap((feature) =>
            feature.images
                .filter((image) => image.showInGallery)
                .map((image) => ({
                    id: image.id,
                    url: image.url,
                    alt: image.alt ?? feature.text,
                    kind: "gallery" as const,
                    sortOrder: image.sortOrder,
                    fromFeature: true,
                }))
        );
    const galleryImages = [...baseGalleryImages, ...featureGalleryImages];
    const contributions = project.contributions.map(
        (feature) => pickByLocale(feature.translations, locale)?.text ?? feature.text
    );
    const projectVideo = getProjectVideo(project.videoUrl);

    const handleShare = async () => {
        const shareData = {
            title: title,
            text: detailDict.shareText.replace("{title}", title),
            url: window.location.href,
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch {
                // User cancelled or share failed — silent.
            }
        } else {
            await navigator.clipboard.writeText(window.location.href);
        }
    };

    // Keep handleShare in scope but mark as potentially unused via void
    void handleShare;

    return (
        <>
            <BackgroundFX scene="project-detail">
                <div className="relative space-y-8">

                    {/* ── 1. HERO MOCKUP CAROUSEL ───────────────────────────────── */}
                    <BlurFade delay={0}>
                    <section className="-mt-6 md:-mt-10">
                        {/* Ambient glow */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1/2 top-1/4 h-48 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/20 blur-[80px] dark:bg-brand/30"
                        />

                        {/* Mockup carousel */}
                        <div className="relative z-10 mx-auto w-full">
                            <div
                                ref={emblaRef}
                                className="overflow-hidden rounded-b-2xl border border-slate-200 bg-transparent shadow-sm dark:border-line"
                            >
                                <div className="flex aspect-[16/10] touch-pan-y">
                                    {slides.length > 0 ? (
                                        slides.map((slide) => (
                                            <div
                                                key={slide.id}
                                                className="relative h-full min-w-0 flex-[0_0_100%]"
                                            >
                                                <Image
                                                    src={slide.url}
                                                    alt={slide.alt ?? title}
                                                    fill
                                                    className="object-contain"
                                                    sizes="(max-width: 1024px) 100vw, 1024px"
                                                />
                                            </div>
                                        ))
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand/10 via-slate-100 to-slate-200 p-6 text-center text-sm text-slate-500 dark:from-brand/20 dark:via-surface-2 dark:to-ink-950 dark:text-mist">
                                            {title}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Prev / Next arrows */}
                            {slides.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={scrollPrev}
                                        aria-label={detailDict.prevSlide}
                                        className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 shadow-sm backdrop-blur transition-all hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface/90 dark:text-slate-300 dark:hover:border-brand-soft/50 dark:hover:text-brand-soft"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={scrollNext}
                                        aria-label={detailDict.nextSlide}
                                        className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 shadow-sm backdrop-blur transition-all hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface/90 dark:text-slate-300 dark:hover:border-brand-soft/50 dark:hover:text-brand-soft"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Pagination dots + counter */}
                        {slides.length > 1 && (
                            <div className="relative z-10 mt-4 flex items-center justify-center gap-3">
                                <div
                                    role="tablist"
                                    aria-label={detailDict.galleryLabel}
                                    className="flex items-center gap-2"
                                >
                                    {slides.map((slide, index) => {
                                        const isActive = selectedIndex === index;
                                        return (
                                            <button
                                                key={slide.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={isActive}
                                                aria-label={detailDict.slideLabel.replace("{n}", String(index + 1))}
                                                onClick={() => scrollTo(index)}
                                                className={`h-2 rounded-full transition-all duration-300 ${isActive
                                                    ? "w-6 bg-brand shadow-[0_0_8px_rgba(6,182,212,0.6)] dark:bg-brand-soft dark:shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                                                    : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40"
                                                    }`}
                                            />
                                        );
                                    })}
                                </div>
                                <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-mist">
                                    {selectedIndex + 1} / {slides.length}
                                </span>
                            </div>
                        )}
                    </section>
                    </BlurFade>

                    {/* ── 2. JUDUL & RINGKASAN ─────────────────────────────────── */}
                    <BlurFade delay={0.06}>
                    <section>
                        {/* Featured badge */}
                        {project.featured && (
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 dark:border-brand/40 dark:bg-brand/15">
                                <Star className="h-3 w-3 fill-brand text-brand dark:fill-brand-soft dark:text-brand-soft" />
                                <span className="text-xs font-semibold text-brand-deep dark:text-brand-soft">{Dict.projects.featured}</span>
                            </div>
                        )}

                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                            {title}
                        </h1>

                        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-mist sm:text-base">
                            {description}
                        </p>
                    </section>
                    </BlurFade>

                    {/* ── 3. TECH STACK ────────────────────────────────────────── */}
                    <BlurFade delay={0.12}>
                    <section aria-label={detailDict.techStackLabel}>
                        {project.tags.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-2">
                                {project.tags.map((tag) => (
                                    <div
                                        key={tag.id}
                                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-brand/40 hover:text-brand-deep dark:border-line dark:bg-surface dark:text-slate-300 dark:hover:border-brand/50 dark:hover:text-brand-soft sm:text-sm"
                                    >
                                        <span
                                            className="h-2.5 w-2.5 rounded-full"
                                            style={{ backgroundColor: tag.color ?? "#6b7280" }}
                                        />
                                        <span>{tag.name}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 dark:text-mist">
                                {detailDict.techStackEmpty}
                            </p>
                        )}
                    </section>
                    </BlurFade>

                    {/* ── 4. PROJECT METADATA ──────────────────────────────────── */}
                    <BlurFade delay={0.18}>
                    <section aria-label={detailDict.metadataLabel}>
                        <div className="grid grid-cols-1 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-line dark:border-line dark:bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">

                            {/* Periode */}
                            <div className="flex items-center gap-3.5 p-4 sm:px-5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                                    <Calendar className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-500 dark:text-mist">{detailDict.period}</p>
                                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                                        {startDate ?? "—"}
                                        {locale === "jp" && startDate && /\d$/.test(startDate) ? "年" : ""}
                                    </p>
                                </div>
                            </div>

                            {/* Peran */}
                            <div className="flex items-center gap-3.5 p-4 sm:px-5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-500 dark:text-mist">{detailDict.role}</p>
                                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                                        {role ?? "—"}
                                    </p>
                                </div>
                            </div>

                            {/* Live Demo */}
                            <div className="flex items-center gap-3.5 p-4 sm:px-5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                                    <Link2 className="h-5 w-5 -rotate-45" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-500 dark:text-mist">{detailDict.liveDemo}</p>
                                    {project.link ? (
                                        <a
                                            href={project.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-brand-deep underline underline-offset-4 transition-colors hover:text-[#155E75] dark:text-brand-soft dark:hover:text-white"
                                        >
                                            <span>{detailDict.viewSite}</span>
                                            <ArrowUpRight className="h-4 w-4 shrink-0" />
                                        </a>
                                    ) : (
                                        <p className="mt-0.5 text-sm font-semibold text-slate-500 dark:text-mist">
                                            {detailDict.noLiveDemo}
                                        </p>
                                    )}
                                </div>
                            </div>

                        </div>
                    </section>
                    </BlurFade>

                    {/* ── DEMO VIDEO ──────────────────────────────────────────── */}
                    {projectVideo && (
                        <BlurFade delay={0.24}>
                        <section aria-labelledby="video-heading">
                            <SectionHeading
                                id="video-heading"
                                icon={<Play className="h-4 w-4" />}
                                title={detailDict.demoVideo}
                            />
                            <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-black shadow-sm dark:border-line">
                                {projectVideo.type === "file" ? (
                                    <video
                                        src={projectVideo.src}
                                        controls
                                        playsInline
                                        preload="metadata"
                                        className="h-full w-full"
                                    />
                                ) : (
                                    <iframe
                                        src={projectVideo.embedUrl}
                                        title={`${title} ${detailDict.demoVideo.toLowerCase()}`}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        className="h-full w-full"
                                    />
                                )}
                            </div>
                            {project.videoDuration && (
                                <p className="mt-2 text-xs text-slate-500 dark:text-mist">
                                    {detailDict.duration.replace("{duration}", project.videoDuration)}
                                </p>
                            )}
                        </section>
                        </BlurFade>
                    )}

                    {/* ── 5. PROJECT OVERVIEW ──────────────────────────────────── */}
                    {/* <BlurFade delay={0.3}>
                    <section aria-labelledby="overview-heading">
                        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-line dark:bg-surface sm:p-6">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand dark:border-brand/30 dark:bg-brand/15 dark:text-brand-soft sm:h-14 sm:w-14">
                                <Lightbulb className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h2 id="overview-heading" className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                                    {detailDict.overview}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-mist sm:text-base">
                                    {description}
                                </p>
                            </div>
                        </div>
                    </section>
                    </BlurFade> */}

                    {/* ── 6. KEY FEATURES ──────────────────────────────────────── */}
                    <BlurFade delay={0.36}>
                    <section aria-labelledby="features-heading">
                        <SectionHeading
                            id="features-heading"
                            icon={<Star className="h-4 w-4 fill-brand text-brand dark:fill-brand-soft dark:text-brand-soft" />}
                            title={detailDict.keyFeatures}
                        />

                        {keyFeatures.length > 0 ? (
                            <>
                                <ul
                                    className={`mt-4 space-y-3 ${keyFeatures.length > 5
                                        ? "[-webkit-mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)] [mask-image:linear-gradient(to_bottom,black_65%,transparent_100%)]"
                                        : ""
                                        }`}
                                >
                                    {keyFeatures.slice(0, 5).map((feature, index) => (
                                        <li key={`${feature}-${index}`} className="flex items-start gap-3">
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand dark:bg-brand/20 dark:text-brand-soft">
                                                <Check className="h-3 w-3 stroke-[2.5]" />
                                            </span>
                                            <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                                                {feature}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                {keyFeatures.length > 5 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFeatureCategoryFilter(null);
                                            setShowAllFeatures(true);
                                        }}
                                        className="group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-deep transition-colors hover:text-[#155E75] dark:text-brand-soft dark:hover:text-white"
                                    >
                                        {detailDict.seeAll}
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                    </button>
                                )}
                            </>
                        ) : (
                            <p className="mt-4 text-sm text-slate-500 dark:text-mist">
                                {detailDict.keyFeaturesEmpty}
                            </p>
                        )}
                    </section>
                    </BlurFade>

                    {/* ── 6b. KEY FEATURES — MODAL SEMUA FITUR ────────────────── */}
                    {showAllFeatures && (
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="all-features-heading"
                            onClick={() => setShowAllFeatures(false)}
                            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-md dark:bg-ink-950/85"
                        >
                            <div
                                onClick={(e) => e.stopPropagation()}
                                className="relative flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-line dark:bg-surface"
                            >
                                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-line">
                                    <h3
                                        id="all-features-heading"
                                        className="text-base font-bold text-slate-900 dark:text-white sm:text-lg"
                                    >
                                        {detailDict.allFeatures}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setShowAllFeatures(false)}
                                        aria-label={detailDict.close}
                                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-line dark:bg-surface-2 dark:text-slate-300 dark:hover:bg-surface-2"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                                <div className="overflow-y-auto px-5 py-5">
                                    {featureGroups.length > 1 && (
                                        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                                            <button
                                                type="button"
                                                onClick={() => setFeatureCategoryFilter(null)}
                                                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                                    featureCategoryFilter === null
                                                        ? "border-brand bg-brand/15 text-brand-deep dark:border-brand-soft/50 dark:bg-brand/20 dark:text-brand-soft"
                                                        : "border-slate-200 text-slate-500 hover:border-brand/40 hover:text-brand-deep dark:border-line dark:text-mist dark:hover:text-brand-soft"
                                                }`}
                                            >
                                                {detailDict.all} ({keyFeatureItems.length})
                                            </button>
                                            {featureGroups.map((group) => {
                                                const key = group.category?.id ?? "__none";
                                                const label = group.category?.label ?? detailDict.other;
                                                const active = featureCategoryFilter === key;
                                                return (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => setFeatureCategoryFilter(key)}
                                                        className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                                            active
                                                                ? "border-brand bg-brand/15 text-brand-deep dark:border-brand-soft/50 dark:bg-brand/20 dark:text-brand-soft"
                                                                : "border-slate-200 text-slate-500 hover:border-brand/40 hover:text-brand-deep dark:border-line dark:text-mist dark:hover:text-brand-soft"
                                                        }`}
                                                    >
                                                        {label} ({group.items.length})
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                    <ul className="space-y-3.5">
                                        {(featureCategoryFilter === null
                                            ? featureGroups.flatMap((group) => group.items)
                                            : featureGroups.find(
                                                (group) =>
                                                    (group.category?.id ?? "__none") ===
                                                    featureCategoryFilter
                                            )?.items ?? []
                                        ).map((feature, index) => (
                                            <li
                                                key={`${feature.id}-${index}`}
                                                className="flex items-start gap-3"
                                            >
                                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand dark:bg-brand/20 dark:text-brand-soft">
                                                    <Check className="h-3 w-3 stroke-[2.5]" />
                                                </span>
                                                <span className="min-w-0 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                                                    {feature.text}
                                                </span>
                                                {feature.images.length > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setFeatureViewer({
                                                                title: feature.text,
                                                                images: feature.images.map(
                                                                    (image) => ({
                                                                        id: image.id,
                                                                        url: image.url,
                                                                        alt: image.alt,
                                                                    })
                                                                ),
                                                            })
                                                        }
                                                        className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-500 transition-colors hover:border-brand/40 hover:text-brand-deep dark:border-line dark:text-mist dark:hover:border-brand-soft/50 dark:hover:text-brand-soft"
                                                    >
                                                        <ImageIcon className="h-3.5 w-3.5" />
                                                        {detailDict.viewImages} ({feature.images.length})
                                                    </button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── 6c. FEATURE IMAGE VIEWER — SCROLL HORIZONTAL ────────── */}
                    {featureViewer && (
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="feature-viewer-heading"
                            onClick={() => setFeatureViewer(null)}
                            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-md dark:bg-ink-950/85"
                        >
                            <div
                                onClick={(e) => e.stopPropagation()}
                                className="relative flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-line dark:bg-surface"
                            >
                                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-line">
                                    <h3
                                        id="feature-viewer-heading"
                                        className="min-w-0 truncate text-base font-bold text-slate-900 dark:text-white sm:text-lg"
                                    >
                                        {featureViewer.title}
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setFeatureViewer(null)}
                                        aria-label={detailDict.close}
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-line dark:bg-surface-2 dark:text-slate-300 dark:hover:bg-surface-2"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                                <div className="flex gap-4 overflow-x-auto px-5 py-5">
                                    {featureViewer.images.map((image) => (
                                        <button
                                            key={image.id}
                                            type="button"
                                            onClick={() => {
                                                openLightbox({
                                                    id: image.id,
                                                    url: image.url,
                                                    alt: image.alt,
                                                    kind: "gallery",
                                                    sortOrder: 0,
                                                });
                                            }}
                                            className="group relative aspect-video h-[60vh] shrink-0 cursor-zoom-in overflow-hidden rounded-lg"
                                            aria-label={detailDict.expandImage}
                                        >
                                            <Image
                                                src={image.url}
                                                alt={image.alt ?? featureViewer.title}
                                                fill
                                                className="object-cover object-top"
                                                sizes="(max-width: 1024px) 90vw, 1024px"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── 7. PROJECT GALLERY ───────────────────────────────────── */}
                    <section aria-labelledby="gallery-heading">
                        <BlurFade delay={0.42}>
                        <SectionHeading
                            id="gallery-heading"
                            icon={<ImageIcon className="h-4 w-4" />}
                            title={detailDict.gallery}
                        />

                        {galleryImages.length > 0 ? (
                            <div className="relative mt-4">
                                <div ref={galleryEmblaRef} className="overflow-hidden">
                                    <div className="flex gap-3.5 touch-pan-y">
                                        {galleryImages.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onPointerDown={(e) => {
                                                    galleryDragStart.current = {
                                                        x: e.clientX,
                                                        y: e.clientY,
                                                    };
                                                }}
                                                onClick={(e) => {
                                                    const start = galleryDragStart.current;
                                                    galleryDragStart.current = null;
                                                    if (start) {
                                                        const dx = e.clientX - start.x;
                                                        const dy = e.clientY - start.y;
                                                        if (Math.hypot(dx, dy) > 8) {
                                                            e.preventDefault();
                                                            return;
                                                        }
                                                    }
                                                    openLightbox(item);
                                                }}
                                                className="group relative aspect-[16/10] w-[78%] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 transition-all duration-200 hover:border-brand/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand dark:border-line dark:bg-surface sm:w-[calc(50%-7px)] lg:w-[calc(33.333%-9.5px)]"
                                            >
                                                <Image
                                                    src={item.url}
                                                    alt={item.alt ?? title}
                                                    fill
                                                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                                    sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
                                                />
                                                <div className="absolute inset-0 bg-slate-900/0 transition-colors group-hover:bg-slate-900/10 dark:bg-black/0 dark:group-hover:bg-black/15" />
                                                {item.fromFeature && (
                                                    <span className="absolute bottom-1.5 left-1.5 rounded bg-brand/90 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur dark:bg-brand-soft/90 dark:text-ink-950">
                                                        {detailDict.fromFeature}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {galleryImages.length > 1 && (
                                    <div className="mt-3 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={galleryScrollPrev}
                                                aria-label={detailDict.prevImage}
                                                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface dark:text-slate-300 dark:hover:border-brand-soft/50 dark:hover:text-brand-soft"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={galleryScrollNext}
                                                aria-label={detailDict.nextImage}
                                                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface dark:text-slate-300 dark:hover:border-brand-soft/50 dark:hover:text-brand-soft"
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                        <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-mist">
                                            {galleryIndex + 1} / {galleryImages.length}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="mt-4 text-sm text-slate-500 dark:text-mist">
                                {detailDict.galleryEmpty}
                            </p>
                        )}
                        </BlurFade>

                        {/* Lightbox modal */}
                        {selectedImage && (
                            <div
                                role="dialog"
                                aria-modal="true"
                                onClick={() => setSelectedImage(null)}
                                className={`fixed inset-0 flex items-center justify-center bg-slate-900/70 p-2 backdrop-blur-md dark:bg-ink-950/85 sm:p-4 ${featureViewer ? "z-[70]" : "z-50"}`}
                            >
                                <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="relative flex w-full max-w-[min(96vw,90rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-line dark:bg-surface"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedImage(null)}
                                        aria-label={detailDict.closePreview}
                                        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100 dark:border-line dark:bg-surface-2/80 dark:text-slate-300 dark:hover:bg-surface-2"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                    {/* Zoom controls */}
                                    <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setLightboxZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))}
                                            disabled={lightboxZoom <= 1}
                                            aria-label={detailDict.zoomOut}
                                            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 backdrop-blur transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-line dark:bg-surface-2/80 dark:text-slate-300 dark:hover:bg-surface-2"
                                        >
                                            <ZoomOut className="h-4 w-4" />
                                        </button>
                                        <span className="rounded-full border border-slate-200 bg-white/90 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-slate-600 backdrop-blur dark:border-line dark:bg-surface-2/80 dark:text-slate-300">
                                            {Math.round(lightboxZoom * 100)}%
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setLightboxZoom((z) => Math.min(4, +(z + 0.5).toFixed(1)))}
                                            disabled={lightboxZoom >= 4}
                                            aria-label={detailDict.zoomIn}
                                            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 backdrop-blur transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-line dark:bg-surface-2/80 dark:text-slate-300 dark:hover:bg-surface-2"
                                        >
                                            <ZoomIn className="h-4 w-4" />
                                        </button>
                                        {lightboxZoom !== 1 && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setLightboxZoom(1);
                                                    setLightboxPan({ x: 0, y: 0 });
                                                }}
                                                aria-label={detailDict.resetZoom}
                                                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 backdrop-blur transition-colors hover:bg-slate-100 dark:border-line dark:bg-surface-2/80 dark:text-slate-300 dark:hover:bg-surface-2"
                                            >
                                                <RotateCcw className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    <div
                                        className="relative h-[55vh] w-full min-h-[280px] select-none overflow-hidden sm:h-[75vh] lg:h-[82vh]"
                                        style={{ cursor: lightboxZoom > 1 ? "grab" : "zoom-in" }}
                                        onPointerDown={(e) => {
                                            if (lightboxZoom <= 1) return;
                                            lightboxDrag.current = {
                                                pointerId: e.pointerId,
                                                startX: e.clientX,
                                                startY: e.clientY,
                                                panX: lightboxPan.x,
                                                panY: lightboxPan.y,
                                            };
                                            lightboxDragMoved.current = false;
                                        }}
                                        onPointerMove={(e) => {
                                            const drag = lightboxDrag.current;
                                            if (!drag || drag.pointerId !== e.pointerId) return;
                                            const dx = e.clientX - drag.startX;
                                            const dy = e.clientY - drag.startY;
                                            if (Math.hypot(dx, dy) > 4) {
                                                lightboxDragMoved.current = true;
                                            }
                                            setLightboxPan({
                                                x: drag.panX + dx,
                                                y: drag.panY + dy,
                                            });
                                        }}
                                        onPointerUp={(e) => {
                                            if (lightboxDrag.current?.pointerId === e.pointerId) {
                                                lightboxDrag.current = null;
                                            }
                                        }}
                                        onPointerCancel={() => {
                                            lightboxDrag.current = null;
                                            lightboxDragMoved.current = false;
                                        }}
                                        onClick={() => {
                                            if (lightboxDragMoved.current) {
                                                lightboxDragMoved.current = false;
                                                return;
                                            }
                                            setLightboxZoom((z) => (z === 1 ? 2 : 1));
                                            if (lightboxZoom !== 1) {
                                                setLightboxPan({ x: 0, y: 0 });
                                            }
                                        }}
                                    >
                                        <div
                                            className="absolute inset-0 transition-transform duration-200 ease-out"
                                            style={{
                                                transform: `translate(${lightboxPan.x}px, ${lightboxPan.y}px) scale(${lightboxZoom})`,
                                            }}
                                        >
                                            <Image
                                                src={selectedImage.url}
                                                alt={selectedImage.alt ?? title}
                                                fill
                                                className="object-contain"
                                                sizes="(max-width: 896px) 100vw, 1440px"
                                                draggable={false}
                                            />
                                        </div>
                                    </div>
                                    <p className="border-t border-slate-100 bg-white px-4 py-3 text-xs text-slate-500 dark:border-line dark:bg-surface dark:text-mist sm:text-sm">
                                        {selectedImage.alt ?? title}
                                    </p>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* ── 8. MY CONTRIBUTIONS ──────────────────────────────────── */}
                    <BlurFade delay={0.48}>
                    <section aria-labelledby="contributions-heading">
                        <SectionHeading
                            id="contributions-heading"
                            icon={<GitCommitHorizontal className="h-4 w-4" />}
                            title={detailDict.contributions}
                        />

                        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-line dark:bg-surface sm:p-6">
                            {contributions.length > 0 ? (
                                <ul className="space-y-3.5">
                                    {contributions.map((contribution, index) => (
                                        <li key={`${contribution}-${index}`} className="flex items-start gap-3.5">
                                            <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-brand/40 bg-brand/10 dark:border-brand-soft/40 dark:bg-brand/15">
                                                <span className="h-1.5 w-1.5 rounded-full bg-brand dark:bg-brand-soft" />
                                            </span>
                                            <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                                                {contribution}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-500 dark:text-mist">
                                    {detailDict.contributionsEmpty}
                                </p>
                            )}
                        </div>
                    </section>
                    </BlurFade>

                    {/* ── 9. CTA — VIEW SOURCE CODE ────────────────────────────── */}
                    <BlurFade delay={0.54}>
                    <section aria-label={detailDict.sourceCodeLabel}>
                        <a
                            href="https://github.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-brand/40 hover:shadow-md dark:border-line dark:bg-surface dark:hover:border-brand-soft/40 sm:px-5"
                        >
                            <div className="flex min-w-0 items-center gap-3.5">
                                {/* GitHub icon */}
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-700 dark:border-line dark:bg-surface-2 dark:text-slate-200">
                                    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
                                        <path
                                            fillRule="evenodd"
                                            clipRule="evenodd"
                                            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                                        />
                                    </svg>
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                                        {detailDict.sourceCodeTitle}
                                    </p>
                                    <p className="truncate text-xs text-slate-500 dark:text-mist sm:text-sm">
                                        {detailDict.sourceCodeSubtitle}
                                    </p>
                                </div>
                            </div>

                            <ArrowRight className="h-5 w-5 shrink-0 text-slate-500 transition-all duration-200 group-hover:translate-x-1 group-hover:text-brand dark:text-mist dark:group-hover:text-brand-soft" />
                        </a>
                    </section>
                    </BlurFade>

                </div>
            </BackgroundFX>
        </>
    );
}
