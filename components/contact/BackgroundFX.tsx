"use client";

import React from "react";
import { useTheme } from "../global/theme-provider";

export default function BackgroundFX({
    children,
    className = "",
}: {
    children: React.ReactNode;
    className?: string;
}) {
    const { theme } = useTheme();

    if (theme !== "dark") {
        return <>{children}</>;
    }

    return (
        <>
            <div
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0C0B16] ${className}`}
            >
                {/* =====================================
          BASE BACKGROUND
      ===================================== */}

                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(
              ellipse at 85% 15%,
              rgba(124,93,250,0.12),
              transparent 32%
            ),
            radial-gradient(
              ellipse at 0% 60%,
              rgba(124,93,250,0.07),
              transparent 35%
            ),
            linear-gradient(
              180deg,
              #0C0B16 0%,
              #0C0B16 65%,
              #100D20 100%
            )
          `,
                    }}
                />

                {/* Dotted pattern */}
                <div
                    className="absolute inset-0 opacity-30"
                    style={{
                        backgroundImage:
                            "radial-gradient(circle, rgba(142,117,255,0.24) 1px, transparent 1.5px)",
                        backgroundSize: "24px 24px",
                        maskImage:
                            "linear-gradient(to bottom, transparent 0%, black 10%, black 88%, transparent 100%)",
                        WebkitMaskImage:
                            "linear-gradient(to bottom, transparent 0%, black 10%, black 88%, transparent 100%)",
                    }}
                />

                {/* =====================================
          TOP LEFT - PURPLE LAYERS
      ===================================== */}

                <div className="absolute -left-40 -top-40 h-[280px] w-[500px] rotate-[-29deg] rounded-[45%] bg-gradient-to-br from-[#6739EC] via-[#39216F] to-transparent opacity-85 sm:-left-36 sm:-top-48 sm:h-[350px] sm:w-[620px] md:-left-48 md:-top-52 md:h-[450px] md:w-[780px] lg:h-[520px] lg:w-[900px]" />

                <div className="absolute -left-24 -top-36 h-[250px] w-[430px] rotate-[-16deg] rounded-[45%] bg-gradient-to-br from-[#7C5DFA]/25 via-[#39256F]/20 to-transparent blur-2xl md:-top-52 md:h-[380px] md:w-[650px]" />

                <div className="absolute -left-20 -top-44 h-[240px] w-[430px] rotate-[-42deg] rounded-[45%] border-b border-[#8E75FF]/30 md:h-[360px] md:w-[650px]" />

                {/* =====================================
          TOP RIGHT - ENVELOPE ORBIT
      ===================================== */}

                <div className="absolute -right-[100px] top-[65px] h-[290px] w-[350px] sm:-right-[80px] sm:top-[65px] sm:h-[340px] sm:w-[410px] md:right-[1%] md:top-[45px] md:h-[390px] md:w-[470px] lg:right-[5%] lg:top-[20px] lg:h-[440px] lg:w-[520px] xl:right-[9%]">

                    {/* Planet glow */}
                    <div className="absolute right-[5%] top-[5%] h-[85%] w-[75%] rounded-full bg-[radial-gradient(circle,rgba(124,93,250,0.23),rgba(124,93,250,0.08)_55%,transparent_75%)] blur-xl" />

                    {/* Orbit rings */}
                    <svg
                        viewBox="0 0 520 420"
                        className="absolute inset-0 h-full w-full overflow-visible"
                        fill="none"
                    >
                        <ellipse
                            cx="270"
                            cy="200"
                            rx="190"
                            ry="75"
                            transform="rotate(-18 270 200)"
                            stroke="#8E75FF"
                            strokeWidth="1.4"
                            opacity="0.9"
                        />

                        <ellipse
                            cx="275"
                            cy="200"
                            rx="220"
                            ry="95"
                            transform="rotate(-30 275 200)"
                            stroke="#7C5DFA"
                            strokeWidth="1.1"
                            strokeDasharray="5 7"
                            opacity="0.6"
                        />

                        <circle cx="80" cy="220" r="4" fill="#8E75FF" />
                        <circle cx="105" cy="190" r="4" fill="#8E75FF" />
                        <circle cx="450" cy="125" r="4" fill="#8E75FF" />
                        <circle cx="405" cy="290" r="4" fill="#7C5DFA" />
                    </svg>

                    {/* Envelope illustration */}
                    <svg
                        viewBox="0 0 520 420"
                        className="absolute inset-0 h-full w-full overflow-visible"
                        fill="none"
                    >
                        <defs>
                            <linearGradient
                                id="contactEnvelopeBody"
                                x1="100"
                                y1="220"
                                x2="310"
                                y2="340"
                                gradientUnits="userSpaceOnUse"
                            >
                                <stop stopColor="#A78BFA" />
                                <stop offset="0.45" stopColor="#7045E8" />
                                <stop offset="1" stopColor="#352078" />
                            </linearGradient>

                            <linearGradient
                                id="contactEnvelopeFlap"
                                x1="140"
                                y1="100"
                                x2="280"
                                y2="230"
                                gradientUnits="userSpaceOnUse"
                            >
                                <stop stopColor="#E1D5FF" />
                                <stop offset="0.55" stopColor="#A78BFA" />
                                <stop offset="1" stopColor="#7747F3" />
                            </linearGradient>

                            <linearGradient
                                id="contactEnvelopeLeft"
                                x1="90"
                                y1="170"
                                x2="210"
                                y2="280"
                                gradientUnits="userSpaceOnUse"
                            >
                                <stop stopColor="#9D75FF" />
                                <stop offset="1" stopColor="#5B32C7" />
                            </linearGradient>

                            <linearGradient
                                id="contactEnvelopeRight"
                                x1="315"
                                y1="200"
                                x2="195"
                                y2="310"
                                gradientUnits="userSpaceOnUse"
                            >
                                <stop stopColor="#7C4DFF" />
                                <stop offset="1" stopColor="#45219E" />
                            </linearGradient>

                            <linearGradient
                                id="contactPlaneGradient"
                                x1="370"
                                y1="70"
                                x2="455"
                                y2="155"
                                gradientUnits="userSpaceOnUse"
                            >
                                <stop stopColor="#E0D2FF" />
                                <stop offset="0.5" stopColor="#A78BFA" />
                                <stop offset="1" stopColor="#673AB7" />
                            </linearGradient>

                            <filter
                                id="contactEnvelopeGlow"
                                x="30"
                                y="60"
                                width="360"
                                height="340"
                                filterUnits="userSpaceOnUse"
                            >
                                <feGaussianBlur stdDeviation="20" />
                            </filter>
                        </defs>

                        {/* Envelope ambient glow */}
                        <path
                            d="M100 175 L315 215 L295 345 L80 305 Z"
                            fill="#7C5DFA"
                            opacity="0.35"
                            filter="url(#contactEnvelopeGlow)"
                        />

                        {/* Envelope interior back (bagian dalam amplop) */}
                        <path
                            d="M100 175 L315 215 L295 345 L80 305 Z"
                            fill="#2A1758"
                            stroke="#8E75FF"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        />

                        {/* Envelope top flap (tutup atas segitiga terbuka ke atas) */}
                        <path
                            d="M100 175 L218 105 L315 215 Z"
                            fill="url(#contactEnvelopeFlap)"
                            stroke="#D8CAFF"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        />

                        {/* Highlight garis lipatan atas */}
                        <path
                            d="M100 175 L218 105 L315 215"
                            stroke="white"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity="0.7"
                        />

                        {/* Envelope left flap (lipatan samping kiri) */}
                        <path
                            d="M100 175 L198 265 L80 305 Z"
                            fill="url(#contactEnvelopeLeft)"
                            stroke="#A78BFA"
                            strokeWidth="0.8"
                            strokeLinejoin="round"
                        />

                        {/* Envelope right flap (lipatan samping kanan) */}
                        <path
                            d="M315 215 L198 265 L295 345 Z"
                            fill="url(#contactEnvelopeRight)"
                            stroke="#8B5CF6"
                            strokeWidth="0.8"
                            strokeLinejoin="round"
                        />

                        {/* Envelope bottom flap (lipatan penutup bawah di layer paling depan) */}
                        <path
                            d="M80 305 L198 255 L295 345 Z"
                            fill="url(#contactEnvelopeBody)"
                            stroke="#C4B5FD"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                        />

                        {/* Garis tepi luar amplop agar terlihat tegas dan presisi */}
                        <path
                            d="M100 175 L80 305 L295 345 L315 215"
                            stroke="#BFA9FF"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity="0.6"
                        />

                        {/* Paper plane */}
                        <path
                            d="M375 70 L470 42 L435 125 L411 105 L390 113 Z"
                            fill="url(#contactPlaneGradient)"
                            stroke="#BFA9FF"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        />

                        <path
                            d="M375 70 L411 105 L470 42"
                            stroke="#E9DFFF"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            opacity="0.7"
                        />

                        <path
                            d="M411 105 L435 125"
                            stroke="#6D43D8"
                            strokeWidth="1.5"
                        />
                    </svg>

                </div>

                {/* =====================================
          FLOATING STARS
      ===================================== */}

                <span className="absolute left-[65%] top-[55px] text-4xl text-[#8E75FF] drop-shadow-[0_0_15px_#7C5DFA] md:left-[67%] md:top-[55px] md:text-5xl">
                    ✦
                </span>

                <span className="absolute left-[58%] top-[112px] text-2xl text-[#7C5DFA] drop-shadow-[0_0_12px_#7C5DFA] md:left-[59%] md:top-[110px]">
                    ✦
                </span>

                <span className="absolute left-[57%] top-[295px] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:left-[58%] md:top-[295px] md:text-3xl">
                    ✦
                </span>

                <span className="absolute right-[7%] top-[260px] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:right-[8%] md:top-[275px] md:text-3xl">
                    ✦
                </span>

                <span className="absolute right-[7%] bottom-[30%] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:right-[7%] md:bottom-[29%] md:text-3xl">
                    ✦
                </span>

                {/* =====================================
          SMALL PLANETS
      ===================================== */}

                <div className="absolute left-[37%] top-[5%] h-8 w-8 rounded-full bg-gradient-to-br from-[#39256F] to-[#171427] opacity-75 md:left-[38%] md:h-10 md:w-10" />

                <div className="absolute -left-7 top-[18%] h-20 w-20 rounded-full bg-gradient-to-br from-[#5427C5] to-[#171427] opacity-70 blur-[1px] md:-left-12 md:h-28 md:w-28" />

                <div className="absolute right-[7%] top-[24%] h-5 w-5 rounded-full bg-gradient-to-br from-[#4825A5] to-[#171427] opacity-70" />

                {/* =====================================
          BOTTOM LEFT - PLANET ORBIT
      ===================================== */}

                <div className="absolute -bottom-[180px] -left-[170px] h-[350px] w-[480px] rounded-full border border-[#8E75FF]/50 bg-gradient-to-tr from-[#12111F] via-[#21194A]/30 to-[#7C5DFA]/20 md:-bottom-[240px] md:-left-[170px] md:h-[500px] md:w-[650px] lg:-bottom-[280px] lg:h-[580px] lg:w-[750px]" />

                {/* Bottom orbital line */}
                <div className="absolute -bottom-[170px] -left-[100px] h-[350px] w-[430px] rounded-full border-t border-r border-[#7C5DFA]/35 md:-bottom-[220px] md:-left-[140px] md:h-[480px] md:w-[580px]" />

                {/* Orbital node */}
                <div className="absolute bottom-[24%] left-[20%] h-4 w-4 rounded-full border border-[#C4B5FD]/40 bg-[#8E75FF] shadow-[0_0_15px_#7C5DFA] md:bottom-[23%] md:left-[21%]" />

                {/* =====================================
          BOTTOM RIGHT - PLANET
      ===================================== */}

                <div className="absolute -bottom-[190px] -right-[180px] h-[350px] w-[420px] rounded-full border border-[#7C5DFA]/30 bg-gradient-to-tl from-[#39216F]/80 via-[#21194A]/20 to-transparent md:-bottom-[260px] md:-right-[200px] md:h-[500px] md:w-[600px] lg:-bottom-[300px] lg:h-[580px] lg:w-[700px]" />

                {/* =====================================
          BOTTOM PURPLE GLOW
      ===================================== */}

                <div className="absolute -bottom-32 left-[-10%] h-[260px] w-[80%] rounded-full bg-[#7C5DFA]/10 blur-3xl" />

                <div className="absolute -bottom-36 right-[-10%] h-[260px] w-[70%] rounded-full bg-[#7C5DFA]/15 blur-3xl" />

                {/* Final vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0C0B16]/25" />
            </div>
            {children}
        </>
    );
}
