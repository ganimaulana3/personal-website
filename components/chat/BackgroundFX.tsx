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
                className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ink-950 ${className}`}
            >
                {/* =====================================
          BASE BACKGROUND
      ====================================== */}

                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(
              ellipse at 50% 18%,
              rgba(124,93,250,0.08),
              transparent 38%
            ),
            radial-gradient(
              ellipse at 100% 45%,
              rgba(124,93,250,0.10),
              transparent 38%
            ),
            radial-gradient(
              ellipse at 0% 85%,
              rgba(124,93,250,0.07),
              transparent 35%
            ),
            linear-gradient(
              180deg,
              #0C0B16 0%,
              #0C0B16 65%,
              #12111F 100%
            )
          `,
                    }}
                />

                {/* =====================================
          TOP LEFT - FLOWING PURPLE LAYERS
      ====================================== */}

                {/* Main purple wave */}
                <div className="absolute -left-[180px] -top-[240px] h-[430px] w-[650px] rotate-[-28deg] rounded-[45%] bg-gradient-to-br from-brand via-[#39216F] to-transparent opacity-85 sm:h-[520px] sm:w-[780px] md:-left-[230px] md:-top-[290px] md:h-[650px] md:w-[950px] lg:h-[720px] lg:w-[1100px]" />

                {/* Secondary translucent wave */}
                <div className="absolute -left-[130px] -top-[200px] h-[380px] w-[590px] rotate-[-15deg] rounded-[45%] bg-gradient-to-br from-brand/35 via-[#21194A]/50 to-transparent blur-xl md:-left-[180px] md:-top-[250px] md:h-[520px] md:w-[800px]" />

                {/* Top flowing edge */}
                <div className="absolute -left-[100px] -top-[220px] h-[430px] w-[650px] rotate-[-30deg] rounded-[45%] border-b border-r border-brand-soft/30 md:-left-[170px] md:-top-[270px] md:h-[600px] md:w-[900px]" />

                {/* Top-center curve */}
                <div className="absolute -top-[360px] left-[25%] h-[550px] w-[600px] rotate-[-24deg] rounded-[50%] border-b border-brand/15 bg-gradient-to-br from-brand/10 to-transparent md:-top-[450px] md:h-[700px] md:w-[850px]" />

                {/* =====================================
          UPPER RIGHT - FLOWING ORBIT CURVES
      ====================================== */}

                <div className="absolute -right-[240px] -top-[170px] h-[620px] w-[550px] rotate-[25deg] rounded-[50%] border-l border-brand/30 md:-right-[300px] md:-top-[220px] md:h-[850px] md:w-[750px] lg:-right-[240px] lg:h-[950px] lg:w-[850px]" />

                <div className="absolute -right-[220px] -top-[80px] h-[560px] w-[470px] rotate-[25deg] rounded-[50%] border-l border-brand-soft/15 md:-right-[270px] md:h-[760px] md:w-[650px]" />

                <div className="absolute -right-[280px] top-[3%] h-[530px] w-[500px] rotate-[35deg] rounded-[50%] bg-gradient-to-br from-brand/15 via-[#21194A]/20 to-transparent blur-2xl md:-right-[350px] md:h-[720px] md:w-[700px]" />

                {/* =====================================
          MAIN ORBITAL SYSTEM
      ====================================== */}

                <div className="absolute left-1/2 top-[11%] w-[min(82vw,650px)] -translate-x-1/2 aspect-[1.4] sm:top-[10%] md:top-[9%] md:w-[min(68vw,760px)] lg:top-[8%] lg:w-[min(58vw,850px)]">

                    <svg
                        viewBox="0 0 700 500"
                        className="h-full w-full overflow-visible"
                        fill="none"
                    >
                        <defs>
                            <radialGradient id="aiStarGradient">
                                <stop stopColor="#C4B5FD" />
                                <stop offset="0.4" stopColor="#7C5DFA" />
                                <stop offset="1" stopColor="#4C1D95" />
                            </radialGradient>

                            <filter
                                id="aiOrbitGlow"
                                x="-50%"
                                y="-50%"
                                width="200%"
                                height="200%"
                            >
                                <feGaussianBlur stdDeviation="5" />
                            </filter>

                            <filter
                                id="aiStarGlow"
                                x="-100%"
                                y="-100%"
                                width="300%"
                                height="300%"
                            >
                                <feGaussianBlur stdDeviation="12" />
                            </filter>
                        </defs>

                        {/* Background orbit glow */}
                        <ellipse
                            cx="350"
                            cy="250"
                            rx="220"
                            ry="95"
                            transform="rotate(-18 350 250)"
                            stroke="#7C5DFA"
                            strokeWidth="10"
                            opacity="0.12"
                            filter="url(#aiOrbitGlow)"
                        />

                        {/* Main orbital */}
                        <ellipse
                            cx="350"
                            cy="250"
                            rx="220"
                            ry="95"
                            transform="rotate(-18 350 250)"
                            stroke="#8E75FF"
                            strokeWidth="1.5"
                        />

                        {/* Secondary orbital */}
                        <ellipse
                            cx="350"
                            cy="250"
                            rx="195"
                            ry="120"
                            transform="rotate(-28 350 250)"
                            stroke="#7C5DFA"
                            strokeWidth="1.2"
                            opacity="0.7"
                        />

                        {/* Dark backdrop so the star stays separated from text */}
                        <ellipse
                            cx="350"
                            cy="250"
                            rx="95"
                            ry="70"
                            fill="#0C0B16"
                            opacity="0.6"
                            filter="url(#aiOrbitGlow)"
                        />

                        {/* Central star glow */}
                        <path
                            d="M350 145 L365 225 L445 250 L365 275 L350 355 L335 275 L255 250 L335 225 Z"
                            fill="#8E75FF"
                            opacity="0.4"
                            filter="url(#aiStarGlow)"
                        />

                        {/* Main four-point star */}
                        <path
                            d="M350 170 L365 235 L430 250 L365 265 L350 330 L335 265 L270 250 L335 235 Z"
                            fill="url(#aiStarGradient)"
                            stroke="#C4B5FD"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                        />

                        {/* Small orbit nodes */}
                        <circle cx="130" cy="250" r="5" fill="#8E75FF" />
                        <circle cx="570" cy="250" r="5" fill="#8E75FF" />
                        <circle cx="190" cy="155" r="5" fill="#8E75FF" />
                        <circle cx="510" cy="145" r="5" fill="#8E75FF" />

                        {/* Node glows */}
                        <circle
                            cx="130"
                            cy="250"
                            r="12"
                            fill="#7C5DFA"
                            opacity="0.3"
                            filter="url(#aiOrbitGlow)"
                        />

                        <circle
                            cx="570"
                            cy="250"
                            r="12"
                            fill="#7C5DFA"
                            opacity="0.3"
                            filter="url(#aiOrbitGlow)"
                        />
                    </svg>
                </div>

                {/* =====================================
          FLOATING STARS
      ====================================== */}

                <span className="absolute left-[62%] top-[9%] text-3xl text-brand-soft drop-shadow-[0_0_15px_#7C5DFA] sm:left-[63%] md:top-[8%] md:text-4xl">
                    ✦
                </span>

                <span className="absolute left-[19%] top-[16%] text-2xl text-brand drop-shadow-[0_0_12px_#7C5DFA] md:left-[18%] md:top-[15%] md:text-3xl">
                    ✦
                </span>

                <span className="absolute right-[12%] top-[17%] text-lg text-brand-soft drop-shadow-[0_0_10px_#7C5DFA] md:right-[13%] md:top-[16%] md:text-xl">
                    ✦
                </span>

                <span className="absolute left-[14%] top-[28%] text-2xl text-brand-soft drop-shadow-[0_0_12px_#7C5DFA] md:left-[12%] md:text-3xl">
                    ✦
                </span>

                <span className="absolute right-[25%] top-[27%] text-2xl text-brand drop-shadow-[0_0_12px_#7C5DFA] md:right-[24%] md:top-[26%] md:text-3xl">
                    ✦
                </span>

                <span className="absolute right-[8%] top-[51%] text-3xl text-brand-soft drop-shadow-[0_0_15px_#7C5DFA] md:right-[7%] md:top-[49%]">
                    ✦
                </span>

                {/* =====================================
          RIGHT SIDE - PURPLE FLOWING WAVES
      ====================================== */}

                <div className="absolute -right-[280px] top-[34%] h-[340px] w-[700px] rotate-[-32deg] rounded-[50%] border-t border-brand-soft/60 bg-gradient-to-br from-transparent via-brand/15 to-brand/40 shadow-[0_-10px_40px_rgba(124,93,250,0.12)] md:-right-[390px] md:top-[32%] md:h-[460px] md:w-[1050px] lg:-right-[350px] lg:h-[540px] lg:w-[1200px]" />

                <div className="absolute -right-[320px] top-[39%] h-[300px] w-[850px] rotate-[-30deg] rounded-[50%] border-t border-brand/20 bg-gradient-to-br from-transparent via-[#21194A]/30 to-brand/20 md:-right-[430px] md:top-[39%] md:h-[400px] md:w-[1100px]" />

                {/* Wave ambient glow */}
                <div className="absolute -right-[150px] top-[40%] h-[300px] w-[350px] rounded-full bg-brand/10 blur-[100px] md:h-[450px] md:w-[500px]" />

                {/* =====================================
          BOTTOM LEFT - FLOWING PLANET
      ====================================== */}

                <div className="absolute -bottom-[300px] -left-[200px] h-[540px] w-[650px] rounded-[50%] border-t border-r border-brand/30 bg-gradient-to-tr from-brand/15 via-[#21194A]/30 to-transparent sm:-bottom-[340px] md:-bottom-[410px] md:-left-[270px] md:h-[750px] md:w-[880px]" />

                <div className="absolute -bottom-[230px] -left-[170px] h-[410px] w-[540px] rounded-[50%] border-t border-brand-soft/60 bg-gradient-to-tr from-brand/25 via-[#21194A]/20 to-transparent shadow-[0_-5px_30px_rgba(124,93,250,0.15)] md:-bottom-[300px] md:-left-[220px] md:h-[580px] md:w-[720px]" />

                {/* =====================================
          BOTTOM RIGHT - PLANET CURVES
      ====================================== */}

                <div className="absolute -bottom-[320px] -right-[260px] h-[560px] w-[650px] rotate-[-15deg] rounded-[50%] border-l border-t border-brand/30 md:-bottom-[400px] md:-right-[330px] md:h-[760px] md:w-[900px]" />

                {/* =====================================
          BOTTOM FLOWING WAVES
      ====================================== */}

                <div className="absolute -bottom-[350px] -left-[15%] h-[480px] w-[130%] rotate-[-10deg] rounded-[50%] bg-gradient-to-r from-[#12111F]/90 via-[#21194A]/50 to-brand/20 md:-bottom-[430px] md:h-[650px]" />

                <div className="absolute -bottom-[400px] -left-[10%] h-[500px] w-[125%] rotate-[-13deg] rounded-[50%] border-t border-brand/25 bg-gradient-to-r from-transparent via-[#21194A]/20 to-brand/15 md:-bottom-[480px] md:h-[650px]" />

                {/* Bottom violet glow */}
                <div className="absolute -bottom-[160px] left-1/2 h-[300px] w-[80%] -translate-x-1/2 rounded-full bg-brand/10 blur-[100px]" />

                {/* =====================================
          FINAL VIGNETTE
      ====================================== */}

                <div className="absolute inset-0 bg-gradient-to-b from-ink-950/5 via-transparent to-ink-950/25" />
            </div>
            {children}
        </>
    );
}
