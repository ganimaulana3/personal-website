"use client";

import { useState, type FormEvent } from "react";
import { BlurFade } from "@/components/magicui/blur-fade";
import BackgroundFX from "@/components/fx/BackgroundFX";

const contactDetails = [
    {
        id: "email",
        label: "Email",
        value: "gani.maulana@gmail.com",
        href: "mailto:gani.maulana@gmail.com",
        icon: (
            <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 text-brand-soft"
            >
                <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
            </svg>
        ),
    },
    {
        id: "location",
        label: "Location",
        value: "Semarang, Indonesia",
        href: null,
        icon: (
            <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 text-brand-soft"
            >
                <path
                    fillRule="evenodd"
                    d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                    clipRule="evenodd"
                />
            </svg>
        ),
    },
    {
        id: "response-time",
        label: "Response Time",
        value: "~ 1x24 Hours",
        href: null,
        icon: (
            <svg
                xmlns="http://w3.org"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 text-brand-soft"
            >
                <path
                    fillRule="evenodd"
                    d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z"
                    clipRule="evenodd"
                />
            </svg>
        ),
    },
];

const socialLinks = [
    {
        name: "GitHub",
        href: "https://github.com",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6">
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                />
            </svg>
        ),
    },
    {
        name: "LinkedIn",
        href: "https://linkedin.com",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
            </svg>
        ),
    },
    {
        name: "Instagram",
        href: "https://instagram.com",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 sm:h-6 sm:w-6"
            >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
        ),
    },
    {
        name: "YouTube",
        href: "https://youtube.com",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
        ),
    },
    {
        name: "TikTok",
        href: "https://tiktok.com",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
            </svg>
        ),
    },
    {
        name: "Discord",
        href: "https://discord.com",
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 sm:h-6 sm:w-6">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
            </svg>
        ),
    },
];

export function ContactContent() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        message: "",
    });

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        console.log("Form submitted:", formData);
    };

    return (
        <BackgroundFX scene="contact">
            {/* Hero Section */}
            <BlurFade delay={0}>
            <section className="relative z-10 mx-auto max-w-6xl space-y-6 md:space-y-8">
                <div className="mx-auto max-w-6xl">
                    <div className="flex max-w-[235px] flex-col space-y-1.5 sm:max-w-md md:max-w-xl md:space-y-2.5">

                        {/* Sub-judul dengan aksen garis miring */}
                        <div className="flex items-center gap-2">
                            <span
                                className="text-brand dark:text-brand-soft font-black text-base select-none tracking-tighter transition-colors duration-300"
                                aria-hidden="true"
                            >{"//"}</span>
                            <h2 className="text-xs font-semibold text-slate-600 tracking-wide transition-colors duration-300 dark:text-mist sm:text-sm">
                                Get in Touch
                            </h2>
                        </div>

                        {/* Judul Utama */}
                        <h1 className="text-2xl font-bold leading-tight text-slate-900 transition-colors dark:text-white md:text-6xl md:font-extrabold md:leading-[1.05] md:tracking-tight">
                            Contact{" "}
                            <span className="bg-gradient-to-r from-brand to-brand-soft bg-clip-text text-transparent">
                                Me
                            </span>
                        </h1>

                        {/* Deskripsi Ajakan */}
                        <p className="max-w-md text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist md:text-base">
                            Have a project in mind, a collaboration opportunity, or just want
                            to say hi? Feel free to reach out!
                        </p>

                    </div>
                </div>
            </section>
            </BlurFade>

            {/* Contact Info Cards Section */}
            <BlurFade delay={0.08}>
            <section className="relative mt-6">
                <div className="mx-auto max-w-6xl">
                    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 shadow-sm transition-colors dark:border-line dark:bg-surface/90 dark:shadow-lg">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/60 to-transparent"
                        />

                        {/* Grid 3 kolom — selalu horizontal, compact untuk mobile */}
                        <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-line">
                            {contactDetails.map((item) => (
                                <div
                                    key={item.id}
                                    className="group flex min-w-0 flex-col items-center justify-center px-2 py-4 text-center transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-surface-2/40 sm:px-4 sm:py-5"
                                >
                                    {/* Ikon */}
                                    <div className="mb-1.5 flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10 ring-1 ring-brand/25 transition-transform duration-200 group-hover:scale-105 [&_svg]:h-3.5 [&_svg]:w-3.5 sm:h-8 sm:w-8 sm:[&_svg]:h-4 sm:[&_svg]:w-4">
                                        {item.icon}
                                    </div>

                                    {/* Label */}
                                    <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase transition-colors dark:text-mist sm:text-xs">
                                        {item.label}
                                    </span>

                                    {/* Nilai — truncate supaya email panjang tidak overflow */}
                                    {item.href ? (
                                        <a
                                            href={item.href}
                                            className="mt-0.5 w-full truncate px-1 text-xs font-medium text-slate-900 transition-colors hover:text-brand dark:text-white dark:hover:text-brand-soft sm:text-sm"
                                        >
                                            {item.value}
                                        </a>
                                    ) : (
                                        <p className="mt-0.5 w-full truncate px-1 text-xs font-medium text-slate-900 dark:text-white sm:text-sm">
                                            {item.value}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            </BlurFade>

            {/* Contact Form Card Section */}
            <BlurFade delay={0.16}>
            <section className="relative mt-6">
                <div className="mx-auto max-w-6xl">
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white/90 p-2.5 shadow-sm transition-colors dark:border-line dark:bg-surface dark:shadow-xl sm:p-6 lg:p-7">
                        {/* Mobile: tetap 2 kolom berdampingan (banner 5 : form 7) */}
                        <div className="grid grid-cols-12 gap-2.5 sm:gap-6 lg:gap-8">

                            {/* Sisi Kiri: Visual Banner portrait */}
                            <div className="relative col-span-5 min-h-[220px] overflow-hidden rounded-2xl border border-white/10 bg-ink-900 sm:min-h-[340px] lg:min-h-full">
                                {/* Gambar penuh, menempel di bawah */}
                                <img
                                    src="/assets/contact-banner-art.png"
                                    alt="Ilustrasi karakter anime"
                                    className="absolute inset-0 h-full w-full object-cover object-bottom"
                                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                                />

                                {/* Overlay gradasi */}
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-b from-ink-950/80 via-ink-950/20 to-ink-950/70"
                                />

                                {/* Judul: kiri atas, sedikit miring */}
                                <div className="relative z-10 p-3 sm:p-7">
                                    <h2 className="-rotate-3 origin-top-left text-base leading-tight font-extrabold italic tracking-tight text-white min-[400px]:text-lg sm:rotate-0 sm:text-2xl sm:leading-snug">
                                        Let&apos;s Build{" "}
                                        <span className="text-brand-soft">Something Great</span>{" "}
                                        Together!
                                    </h2>

                                    {/* Garis lengkung tipis di bawah judul */}
                                    <svg
                                        viewBox="0 0 220 14"
                                        fill="none"
                                        className="mt-1.5 h-3 w-20 -rotate-3 text-brand-soft/80 sm:mt-2 sm:h-3.5 sm:w-44 sm:rotate-0"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M4 10 C 60 2, 160 2, 216 8"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                </div>
                            </div>

                            {/* Sisi Kanan: Form */}
                            <form
                                onSubmit={handleSubmit}
                                className="col-span-7 flex flex-col gap-2.5 sm:gap-4"
                            >
                                {/* Name */}
                                <div className="group relative flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 dark:border-line dark:bg-surface-2 sm:px-4 sm:py-3.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="mr-2.5 h-4 w-4 shrink-0 text-brand dark:text-brand-soft sm:mr-3.5 sm:h-5 sm:w-5">
                                        <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
                                    </svg>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="Your Name *"
                                        aria-label="Your Name"
                                        className="w-full min-w-0 bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-mist/80 sm:text-sm"
                                    />
                                </div>

                                {/* Email */}
                                <div className="group relative flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 dark:border-line dark:bg-surface-2 sm:px-4 sm:py-3.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="mr-2.5 h-4 w-4 shrink-0 text-brand dark:text-brand-soft sm:mr-3.5 sm:h-5 sm:w-5">
                                        <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                                        <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                                    </svg>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="Your Email *"
                                        aria-label="Your Email"
                                        className="w-full min-w-0 bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-mist/80 sm:text-sm"
                                    />
                                </div>

                                {/* Message: tinggi tetap & lebih pendek di mobile */}
                                <div className="group relative flex h-20 items-start rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 dark:border-line dark:bg-surface-2 sm:h-auto sm:flex-1 sm:px-4 sm:py-3.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="mt-0.5 mr-2.5 h-4 w-4 shrink-0 text-brand dark:text-brand-soft sm:mr-3.5 sm:h-5 sm:w-5">
                                        <path fillRule="evenodd" d="M4.848 2.771A49.144 49.144 0 0 1 12 2.25c2.43 0 4.817.178 7.152.52 1.978.292 3.348 2.024 3.348 3.97v6.02c0 1.946-1.37 3.678-3.348 3.97a48.901 48.901 0 0 1-3.476.383.39.39 0 0 0-.297.17l-2.755 4.133a.75.75 0 0 1-1.248 0l-2.755-4.133a.39.39 0 0 0-.297-.17 48.9 48.9 0 0 1-3.476-.384c-1.978-.29-3.348-2.024-3.348-3.97V6.741c0-1.946 1.37-3.68 3.348-3.97ZM6.75 8.25a.75.75 0 0 1 .75-.75h9a.75.75 0 0 1 0 1.5h-9a.75.75 0 0 1-.75-.75Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H7.5Z" clipRule="evenodd" />
                                    </svg>
                                    <textarea
                                        name="message"
                                        rows={2}
                                        required
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        placeholder="Your Message *"
                                        aria-label="Your Message"
                                        className="h-full w-full min-w-0 resize-none bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none dark:text-white dark:placeholder-mist/80 sm:min-h-0 sm:resize-y sm:text-sm"
                                    />
                                </div>

                                {/* Tombol penuh, konten rata tengah */}
                                <button
                                    type="submit"
                                    className="group flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-brand-soft px-3 py-3 text-xs font-semibold text-white shadow-[0_10px_25px_-5px_rgba(124,93,250,0.5)] transition-all duration-300 hover:brightness-110 active:scale-[0.99] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-sm"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 -rotate-12 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-5 sm:w-5">
                                        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                                    </svg>
                                    <span>Send Message</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                                    </svg>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
            </BlurFade>

            {/* Social Media Section */}
            <BlurFade delay={0.24}>
            <section className="relative mt-6 mb-12">
                <div className="mx-auto max-w-6xl">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                            <span aria-hidden="true" className="inline-block h-4 w-1.5 -skew-x-12 rounded-xs bg-brand" />
                            <h2 className="text-base font-semibold tracking-tight text-slate-900 transition-colors dark:text-white sm:text-lg">
                                Find Me On
                            </h2>
                        </div>
                        <p className="text-xs text-slate-500 transition-colors dark:text-mist sm:text-sm">
                            Connect with me on social media:
                        </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 sm:justify-start sm:gap-4">
                        {socialLinks.map((social) => (
                            <a
                                key={social.name}
                                href={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={social.name}
                                title={social.name}
                                className="group flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand/60 hover:bg-brand/10 hover:text-brand dark:border-line dark:bg-surface-2 dark:text-white dark:hover:bg-brand/15 dark:hover:text-brand-soft sm:h-14 sm:w-14"
                            >
                                {social.icon}
                            </a>
                        ))}
                    </div>
                </div>
            </section>
            </BlurFade>
        </BackgroundFX>
    );
}