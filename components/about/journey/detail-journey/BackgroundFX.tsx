"use client";

import React from "react";
import { useTheme } from "@/components/global/theme-provider";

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
                {/* Base atmospheric gradients */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(ellipse at 50% 40%, #0C0B16 25%, transparent 75%),
            radial-gradient(ellipse at 100% 15%, rgba(124,93,250,0.12), transparent 35%),
            radial-gradient(ellipse at 0% 100%, rgba(30,25,60,0.3), transparent 45%),
            linear-gradient(180deg, #0C0B16 0%, #0D0B19 55%, #12111F 100%)
          `,
                    }}
                />

                {/* Top-left flowing layers */}
                <div className="absolute -left-36 -top-32 h-[260px] w-[480px] rotate-[-28deg] rounded-[45%] bg-gradient-to-br from-[#522BC4] via-[#302064] to-transparent opacity-80 blur-[1px] sm:h-[340px] sm:w-[600px] md:-left-40 md:-top-44 md:h-[460px] md:w-[760px] lg:-left-48 lg:h-[520px] lg:w-[900px]" />

                <div className="absolute -left-28 -top-40 h-[220px] w-[430px] rotate-[-18deg] rounded-[45%] bg-gradient-to-br from-[#7C5DFA]/30 via-[#39256F]/20 to-transparent blur-xl sm:h-[300px] md:-top-56 md:h-[420px] md:w-[650px]" />

                <div className="absolute -left-20 -top-44 h-[200px] w-[390px] rotate-[-42deg] rounded-[45%] border-b border-[#8E75FF]/20 md:-top-52 md:h-[360px] md:w-[600px]" />

                {/* Upper-right planet */}
                <div className="absolute -right-28 top-[9vh] h-[250px] w-[250px] rounded-full border border-[#8E75FF]/15 bg-[radial-gradient(circle_at_35%_35%,rgba(124,93,250,0.4),rgba(124,93,250,0.12)_55%,rgba(12,11,22,0.1)_75%)] shadow-[inset_0_0_70px_rgba(124,93,250,0.16),0_0_50px_rgba(124,93,250,0.08)] sm:-right-24 sm:h-[300px] sm:w-[300px] md:right-[3%] md:top-[8vh] md:h-[390px] md:w-[390px] lg:right-[8%] lg:h-[460px] lg:w-[460px] xl:right-[12%] xl:h-[500px] xl:w-[500px]" />

                {/* Planet shadow */}
                <div className="absolute -right-24 top-[25vh] h-[180px] w-[280px] rotate-[-25deg] rounded-full bg-gradient-to-br from-[#7C5DFA]/15 to-transparent blur-2xl md:right-[0%] md:top-[27vh] md:h-[240px] md:w-[400px]" />

                {/* Orbital system */}
                <div className="absolute -right-20 top-[12vh] h-[190px] w-[310px] sm:right-[-35px] sm:h-[220px] sm:w-[360px] md:right-[1%] md:top-[11vh] md:h-[290px] md:w-[460px] lg:right-[8%] lg:h-[320px] lg:w-[510px] xl:right-[12%]">
                    <svg
                        viewBox="0 0 510 320"
                        className="h-full w-full overflow-visible"
                        fill="none"
                    >
                        <ellipse
                            cx="255"
                            cy="160"
                            rx="225"
                            ry="85"
                            transform="rotate(-22 255 160)"
                            stroke="#8E75FF"
                            strokeWidth="1.3"
                            opacity="0.95"
                        />

                        <ellipse
                            cx="260"
                            cy="160"
                            rx="205"
                            ry="65"
                            transform="rotate(-38 260 160)"
                            stroke="#7C5DFA"
                            strokeWidth="1.1"
                            opacity="0.65"
                        />

                        <circle cx="30" cy="177" r="5" fill="#8E75FF" />
                        <circle cx="470" cy="75" r="5" fill="#8E75FF" />
                        <circle cx="48" cy="190" r="4" fill="#7C5DFA" />

                        <circle
                            cx="470"
                            cy="75"
                            r="12"
                            fill="#7C5DFA"
                            opacity="0.13"
                        />
                    </svg>
                </div>

                {/* Small celestial objects */}
                <div className="absolute right-[9%] top-[6%] h-8 w-8 rounded-full bg-gradient-to-br from-[#372475] to-[#171427] md:right-[15%] md:h-11 md:w-11" />

                <div className="absolute left-[9%] top-[15%] h-5 w-5 rounded-full bg-gradient-to-br from-[#38236F] to-[#171427] opacity-70 md:left-[8%] md:h-7 md:w-7" />

                {/* Stars */}
                <span className="absolute left-[62%] top-[8%] text-3xl text-[#8E75FF] drop-shadow-[0_0_14px_#7C5DFA] md:left-[64%] md:top-[7%] md:text-4xl">
                    ✦
                </span>

                <span className="absolute left-[57%] top-[17%] text-lg text-[#7C5DFA] drop-shadow-[0_0_10px_#7C5DFA] md:left-[58%] md:top-[16%] md:text-2xl">
                    ✦
                </span>

                <span className="absolute right-[7%] top-[34%] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:right-[10%] md:top-[34%] md:text-3xl">
                    ✦
                </span>

                <span className="absolute bottom-[17%] left-[8%] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:bottom-[15%] md:left-[5%] md:text-3xl">
                    ✦
                </span>

                {/* Right flowing wave */}
                <div className="absolute -right-[230px] top-[28vh] h-[240px] w-[500px] rotate-[-28deg] rounded-[50%] bg-gradient-to-br from-[#7C5DFA]/65 via-[#39256F]/30 to-transparent blur-[1px] sm:-right-[240px] sm:top-[30vh] sm:h-[300px] sm:w-[600px] md:-right-[310px] md:top-[30vh] md:h-[370px] md:w-[800px] lg:-right-[280px] lg:h-[460px] lg:w-[900px]" />

                <div className="absolute -right-[250px] top-[34vh] h-[190px] w-[550px] rotate-[-30deg] rounded-[50%] border border-[#8E75FF]/20 bg-gradient-to-br from-[#7C5DFA]/10 to-transparent blur-sm md:-right-[300px] md:top-[36vh] md:h-[280px] md:w-[750px]" />

                {/* Bottom-left planet outline */}
                <div className="absolute -bottom-[200px] -left-[120px] h-[320px] w-[390px] rounded-full border border-[#7C5DFA]/45 bg-gradient-to-tr from-[#12111F]/80 to-[#39256F]/10 md:-bottom-[260px] md:-left-[100px] md:h-[480px] md:w-[550px] lg:-bottom-[300px] lg:h-[540px] lg:w-[620px]" />

                {/* Bottom flowing wave */}
                <div className="absolute -bottom-[230px] -left-[15%] h-[300px] w-[130%] rotate-[-9deg] rounded-[50%] bg-gradient-to-r from-[#12111F] via-[#21194A]/80 to-[#7C5DFA]/50 opacity-70 md:-bottom-[290px] md:h-[420px] lg:-bottom-[330px] lg:h-[500px]" />

                <div className="absolute -bottom-[240px] -right-[220px] h-[300px] w-[520px] rotate-[-25deg] rounded-[50%] bg-gradient-to-br from-[#21194A] via-[#39256F] to-[#7C5DFA] opacity-50 blur-[1px] md:-bottom-[300px] md:-right-[250px] md:h-[420px] md:w-[750px]" />

                {/* Subtle bottom glow */}
                <div className="absolute -bottom-20 left-1/2 h-52 w-[70%] -translate-x-1/2 rounded-full bg-[#7C5DFA]/[0.04] blur-3xl" />

                {/* Final vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0C0B16]/25" />
            </div>

            {children}
        </>
    );
}
