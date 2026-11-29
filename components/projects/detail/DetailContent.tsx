"use client"

import { useState } from "react";
import Image from "next/image";
import {
    Star,
    Calendar,
    Users,
    Link2,
    ArrowUpRight,
    Lightbulb,
    Check,
    Image as ImageIcon,
    X,
    GitCommitHorizontal,
    ArrowRight,
} from "lucide-react";
import BackgroundFX from "./BackgroundFX";

// Data dummy untuk slide mockup (ganti src dengan path gambar mockup aslimu)
const MOCKUP_SLIDES = [
    {
        id: 1,
        src: "/testing/test-1.jpg",
        alt: "Club Taekwondo Web App - Desktop & Mobile Preview",
    },
    {
        id: 2,
        src: "/testing/test-2.jpg",
        alt: "Dashboard Admin View",
    },
    {
        id: 3,
        src: "/testing/test-3.jpg",
        alt: "Manajemen Anggota View",
    },
    {
        id: 4,
        src: "/testing/test-4.jpg",
        alt: "Tampilan Mobile Responsif",
    },
];

const TECH_STACK = [
    {
        name: "Vue.js",
        icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
                <path d="M2 3H5.5L12 14.2L18.5 3H22L12 20.5L2 3Z" fill="#41B883" />
                <path d="M5.5 3H9.2L12 7.8L14.8 3H18.5L12 14.2L5.5 3Z" fill="#35495E" />
            </svg>
        ),
    },
    {
        name: "Laravel",
        icon: (
            <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-[#FF2D20]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M4 5.5L8.5 3L13 5.5V11L17.5 8.5L21 10.5V15.5L13 20L4 15V5.5Z" />
                <path d="M4 5.5L8.5 8L13 5.5" />
                <path d="M8.5 8V13.5L13 11" />
                <path d="M13 11L17.5 13.5L21 10.5" />
                <path d="M13 15V20" />
            </svg>
        ),
    },
    {
        name: "MySQL",
        icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#00758F]" fill="currentColor">
                <path d="M19.8 15.2c-.8-.6-1.9-.9-2.9-.9-.3 0-.6 0-.9.1-.6-1.4-1.7-2.8-3.2-3.7-1.7-1-3.8-1.3-5.7-.9-.6.1-1.3.4-1.8.8-.3.2-.5.6-.3.9.2.3.6.4.9.2.4-.2.8-.4 1.3-.5 1.5-.3 3.2-.1 4.6.8 1.2.7 2.1 1.9 2.6 3.1-.8.4-1.5 1-1.9 1.7-.2.3-.1.7.2.9.3.2.7.1.9-.2.4-.6 1-1.1 1.7-1.4.8-.3 1.7-.3 2.5 0 .4.1.8.4 1.1.7.3.3.7.3.9 0 .3-.3.3-.7 0-1.6zM6.5 14c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1z" />
            </svg>
        ),
    },
    {
        name: "Bootstrap",
        icon: (
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#7952B3] text-[9px] font-bold text-white">
                B
            </span>
        ),
    },
];

const GALLERY_IMAGES = [
    {
        id: 1,
        src: "/images/gallery-dashboard.png",
        alt: "Tampilan Dashboard Utama Club Taekwondo",
    },
    {
        id: 2,
        src: "/images/gallery-table.png",
        alt: "Tampilan Manajemen Data Anggota dan Pelatih",
    },
    {
        id: 3,
        src: "/images/gallery-mobile.png",
        alt: "Tampilan Responsif Perangkat Mobile",
    },
];

const KEY_FEATURES = [
    "Manajemen anggota, pelatih, dan dojang",
    "Pencatatan kehadiran dengan rekap otomatis",
    "Pengelolaan honor dan iuran",
    "Desain responsif untuk desktop & mobile",
];

const MY_CONTRIBUTIONS = [
    "Mengembangkan komponen dan halaman frontend menggunakan Vue.js.",
    "Mengintegrasikan frontend dengan Laravel API.",
    "Mengembangkan fitur berdasarkan role Admin, Pelatih, dan Anggota.",
    "Memperbaiki tampilan responsif untuk perangkat mobile.",
    "Melakukan debugging dan perbaikan fungsionalitas.",
];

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

export default function DetailContent() {
    const [activeSlide, setActiveSlide] = useState(0);
    const [selectedImage, setSelectedImage] = useState<(typeof GALLERY_IMAGES)[0] | null>(null);

    const handleShare = async () => {
        const shareData = {
            title: "Club Taekwondo Web App",
            text: "Lihat detail proyek Club Taekwondo Web App",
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
            <BackgroundFX>
                <div className="relative space-y-8">

                    {/* ── 1. HERO MOCKUP CAROUSEL ───────────────────────────────── */}
                    <section>
                        {/* Ambient glow */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1/2 top-1/4 h-48 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/20 blur-[80px] dark:bg-brand/30"
                        />

                        {/* Mockup image */}
                        <div className="relative z-10 mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-line dark:bg-surface aspect-[16/10]">
                            <Image
                                src={MOCKUP_SLIDES[activeSlide].src}
                                alt={MOCKUP_SLIDES[activeSlide].alt}
                                fill
                                className="object-cover transition-all duration-300"
                                sizes="(max-width: 672px) 100vw, 672px"
                            />
                        </div>

                        {/* Pagination dots */}
                        <div
                            role="tablist"
                            aria-label="Galeri pratinjau proyek"
                            className="relative z-10 mt-4 flex items-center justify-center gap-2"
                        >
                            {MOCKUP_SLIDES.map((slide, index) => {
                                const isActive = activeSlide === index;
                                return (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isActive}
                                        aria-label={`Slide ${index + 1}`}
                                        onClick={() => setActiveSlide(index)}
                                        className={`h-2 rounded-full transition-all duration-300 ${isActive
                                            ? "w-6 bg-brand shadow-[0_0_8px_rgba(124,93,250,0.6)] dark:bg-brand-soft dark:shadow-[0_0_8px_rgba(142,117,255,0.6)]"
                                            : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40"
                                            }`}
                                    />
                                );
                            })}
                        </div>
                    </section>

                    {/* ── 2. JUDUL & RINGKASAN ─────────────────────────────────── */}
                    <section>
                        {/* Featured badge */}
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 dark:border-brand/40 dark:bg-brand/15">
                            <Star className="h-3 w-3 fill-brand text-brand dark:fill-brand-soft dark:text-brand-soft" />
                            <span className="text-xs font-semibold text-brand dark:text-brand-soft">Featured</span>
                        </div>

                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                            Club Taekwondo Web App
                        </h1>

                        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-mist sm:text-base">
                            Sistem manajemen klub taekwondo berbasis web dengan fitur lengkap
                            untuk anggota, pelatih, dan admin.
                        </p>
                    </section>

                    {/* ── 3. TECH STACK ────────────────────────────────────────── */}
                    <section aria-label="Teknologi yang digunakan">
                        <div className="flex flex-wrap items-center gap-2">
                            {TECH_STACK.map((tech) => (
                                <div
                                    key={tech.name}
                                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-brand/40 hover:text-brand dark:border-line dark:bg-surface dark:text-slate-300 dark:hover:border-brand/50 dark:hover:text-brand-soft sm:text-sm"
                                >
                                    {tech.icon}
                                    <span>{tech.name}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── 4. PROJECT METADATA ──────────────────────────────────── */}
                    <section aria-label="Informasi metadata proyek">
                        <div className="grid grid-cols-1 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-line dark:border-line dark:bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">

                            {/* Periode */}
                            <div className="flex items-center gap-3.5 p-4 sm:px-5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                                    <Calendar className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-400 dark:text-mist">Periode</p>
                                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                                        2024 – 2025
                                    </p>
                                </div>
                            </div>

                            {/* Peran */}
                            <div className="flex items-center gap-3.5 p-4 sm:px-5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-400 dark:text-mist">Peran</p>
                                    <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-white">
                                        Web Developer Intern
                                    </p>
                                </div>
                            </div>

                            {/* Live Demo */}
                            <div className="flex items-center gap-3.5 p-4 sm:px-5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-brand/15 dark:text-brand-soft">
                                    <Link2 className="h-5 w-5 -rotate-45" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-slate-400 dark:text-mist">Live Demo</p>
                                    <a
                                        href="https://example.com"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-brand underline underline-offset-4 transition-colors hover:text-brand-soft dark:text-brand-soft dark:hover:text-white"
                                    >
                                        <span>View Site</span>
                                        <ArrowUpRight className="h-4 w-4 shrink-0" />
                                    </a>
                                </div>
                            </div>

                        </div>
                    </section>

                    {/* ── 5. PROJECT OVERVIEW ──────────────────────────────────── */}
                    <section aria-labelledby="overview-heading">
                        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-line dark:bg-surface sm:p-6">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand dark:border-brand/30 dark:bg-brand/15 dark:text-brand-soft sm:h-14 sm:w-14">
                                <Lightbulb className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h2 id="overview-heading" className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                                    Project Overview
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-mist sm:text-base">
                                    Club Taekwondo Web App adalah aplikasi berbasis web yang dibuat untuk
                                    membantu pengelolaan klub taekwondo secara efisien. Aplikasi ini
                                    mencakup manajemen anggota, pelatih, kehadiran, hingga keuangan dengan
                                    tampilan yang modern dan responsif di berbagai perangkat.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* ── 6. KEY FEATURES ──────────────────────────────────────── */}
                    <section aria-labelledby="features-heading">
                        <SectionHeading
                            id="features-heading"
                            icon={<Star className="h-4 w-4 fill-brand text-brand dark:fill-brand-soft dark:text-brand-soft" />}
                            title="Key Features"
                        />

                        <ul className="mt-4 space-y-3">
                            {KEY_FEATURES.map((feature) => (
                                <li key={feature} className="flex items-start gap-3">
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand dark:bg-brand/20 dark:text-brand-soft">
                                        <Check className="h-3 w-3 stroke-[2.5]" />
                                    </span>
                                    <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                                        {feature}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* ── 7. PROJECT GALLERY ───────────────────────────────────── */}
                    <section aria-labelledby="gallery-heading">
                        <SectionHeading
                            id="gallery-heading"
                            icon={<ImageIcon className="h-4 w-4" />}
                            title="Project Gallery"
                        />

                        <div className="mt-4 flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
                            {GALLERY_IMAGES.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelectedImage(item)}
                                    className="group relative aspect-[16/10] w-[230px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 transition-all duration-200 hover:border-brand/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand dark:border-line dark:bg-surface sm:w-full"
                                >
                                    <Image
                                        src={item.src}
                                        alt={item.alt}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                        sizes="(max-width: 640px) 230px, 33vw"
                                    />
                                    <div className="absolute inset-0 bg-slate-900/0 transition-colors group-hover:bg-slate-900/10 dark:bg-black/0 dark:group-hover:bg-black/15" />
                                </button>
                            ))}
                        </div>

                        {/* Lightbox modal */}
                        {selectedImage && (
                            <div
                                role="dialog"
                                aria-modal="true"
                                onClick={() => setSelectedImage(null)}
                                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-md dark:bg-ink-950/85"
                            >
                                <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-line dark:bg-surface"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedImage(null)}
                                        aria-label="Tutup pratinjau"
                                        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 hover:bg-slate-100 dark:border-line dark:bg-surface-2/80 dark:text-slate-300 dark:hover:bg-surface-2"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                    <div className="relative max-h-[80vh] w-full" style={{ minHeight: "300px" }}>
                                        <Image
                                            src={selectedImage.src}
                                            alt={selectedImage.alt}
                                            fill
                                            className="object-contain"
                                            sizes="(max-width: 896px) 100vw, 896px"
                                        />
                                    </div>
                                    <p className="border-t border-slate-100 bg-white px-4 py-3 text-xs text-slate-500 dark:border-line dark:bg-surface dark:text-mist sm:text-sm">
                                        {selectedImage.alt}
                                    </p>
                                </div>
                            </div>
                        )}
                    </section>

                    {/* ── 8. MY CONTRIBUTIONS ──────────────────────────────────── */}
                    <section aria-labelledby="contributions-heading">
                        <SectionHeading
                            id="contributions-heading"
                            icon={<GitCommitHorizontal className="h-4 w-4" />}
                            title="My Contributions"
                        />

                        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-line dark:bg-surface sm:p-6">
                            <ul className="space-y-3.5">
                                {MY_CONTRIBUTIONS.map((contribution) => (
                                    <li key={contribution} className="flex items-start gap-3.5">
                                        <span className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-brand/40 bg-brand/10 dark:border-brand-soft/40 dark:bg-brand/15">
                                            <span className="h-1.5 w-1.5 rounded-full bg-brand dark:bg-brand-soft" />
                                        </span>
                                        <span className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                                            {contribution}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* ── 9. CTA — VIEW SOURCE CODE ────────────────────────────── */}
                    <section aria-label="Tautan sumber kode">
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
                                        View Source Code
                                    </p>
                                    <p className="truncate text-xs text-slate-400 dark:text-mist sm:text-sm">
                                        Explore the repository on GitHub
                                    </p>
                                </div>
                            </div>

                            <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-all duration-200 group-hover:translate-x-1 group-hover:text-brand dark:text-mist dark:group-hover:text-brand-soft" />
                        </a>
                    </section>

                </div>
            </BackgroundFX>
        </>
    );
}
