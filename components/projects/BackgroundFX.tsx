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
                className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060E14] ${className}`}
            >
                {/* Background atmosphere */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(ellipse at 50% 35%, #060E14 20%, transparent 75%),
            radial-gradient(ellipse at 100% 25%, rgba(6,182,212,0.12), transparent 38%),
            radial-gradient(ellipse at 0% 100%, rgba(22,40,56,0.3), transparent 45%),
            linear-gradient(180deg, #060E14 0%, #060E14 60%, #0A151E 100%)
          `,
                    }}
                />

                {/* Top-left cyan waves */}
                <div className="absolute -left-36 -top-36 h-[260px] w-[480px] rotate-[-28deg] rounded-[45%] bg-gradient-to-br from-[#0891B2] via-[#164E63] to-transparent opacity-80 sm:h-[340px] sm:w-[600px] md:-left-44 md:-top-48 md:h-[450px] md:w-[760px] lg:h-[520px] lg:w-[900px]" />

                <div className="absolute -left-24 -top-44 h-[220px] w-[430px] rotate-[-15deg] rounded-[45%] bg-gradient-to-br from-[#22D3EE]/25 via-[#164E63]/20 to-transparent blur-2xl md:-top-52 md:h-[380px] md:w-[650px]" />

                <div className="absolute -left-20 -top-40 h-[200px] w-[400px] rotate-[-40deg] rounded-[45%] border-b border-[#22D3EE]/20 md:h-[340px] md:w-[600px]" />

                {/* Upper-right planet */}
                <div className="absolute -right-28 top-[115px] h-[230px] w-[230px] rounded-full border border-[#22D3EE]/15 bg-[radial-gradient(circle_at_35%_35%,rgba(6,182,212,0.4),rgba(6,182,212,0.12)_55%,transparent_75%)] shadow-[inset_0_0_70px_rgba(6,182,212,0.15)] sm:-right-24 sm:h-[280px] sm:w-[280px] md:right-[2%] md:top-[100px] md:h-[380px] md:w-[380px] lg:right-[7%] lg:h-[440px] lg:w-[440px] xl:right-[11%] xl:h-[480px] xl:w-[480px]" />

                {/* Laptop and orbital illustration */}
                <div className="absolute -right-[65px] top-[155px] h-[215px] w-[320px] sm:right-[-25px] sm:top-[145px] sm:h-[250px] sm:w-[370px] md:right-[2%] md:top-[130px] md:h-[290px] md:w-[430px] lg:right-[6%] lg:top-[115px] lg:h-[340px] lg:w-[500px] xl:right-[9%]">

                    {/* Back Orbit Rings (Bagian belakang orbit) */}
                    <svg
                        viewBox="0 0 500 320"
                        className="absolute inset-0 z-0 h-full w-full overflow-visible"
                        fill="none"
                    >
                        <defs>
                            <linearGradient id="orbitGrad1" x1="25" y1="160" x2="475" y2="160" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#22D3EE" stopOpacity="0.2" />
                                <stop offset="0.5" stopColor="#67E8F9" stopOpacity="0.9" />
                                <stop offset="1" stopColor="#06B6D4" stopOpacity="0.3" />
                            </linearGradient>
                            <linearGradient id="orbitGrad2" x1="45" y1="170" x2="455" y2="170" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#06B6D4" stopOpacity="0.8" />
                                <stop offset="0.5" stopColor="#A5F3FC" stopOpacity="0.2" />
                                <stop offset="1" stopColor="#22D3EE" stopOpacity="0.8" />
                            </linearGradient>
                        </defs>

                        {/* Orbit 1 + Titik satelit yang menempel presisi */}
                        <g transform="rotate(-14 250 160)">
                            <ellipse
                                cx="250"
                                cy="160"
                                rx="225"
                                ry="76"
                                stroke="url(#orbitGrad1)"
                                strokeWidth="1.5"
                            />
                            {/* Titik tepat di ujung kiri & kanan sumbu elips */}
                            <circle cx="25" cy="160" r="5" fill="#67E8F9" />
                            <circle cx="25" cy="160" r="9" fill="#22D3EE" opacity="0.25" />
                            <circle cx="475" cy="160" r="5.5" fill="#A5F3FC" />
                        </g>

                        {/* Orbit 2 + Titik satelit yang menempel presisi */}
                        <g transform="rotate(8 250 165)">
                            <ellipse
                                cx="250"
                                cy="165"
                                rx="205"
                                ry="66"
                                stroke="url(#orbitGrad2)"
                                strokeWidth="1.2"
                                strokeDasharray="6 4"
                            />
                            <circle cx="45" cy="165" r="4" fill="#06B6D4" />
                            <circle cx="455" cy="165" r="4.5" fill="#22D3EE" />
                        </g>
                    </svg>

                    {/* Laptop illustration */}
                    <div className="absolute left-[22%] top-[13%] z-10 h-[70%] w-[60%] rotate-[9deg]">
                        {/* Lid / Screen Bezel */}
                        <div className="relative z-10 flex h-[86%] w-full flex-col overflow-hidden rounded-t-xl border-[1.5px] border-[#A5F3FC]/80 bg-gradient-to-br from-[#162838] via-[#0F1D29] to-[#060E14] shadow-[0_0_40px_rgba(6,182,212,0.4)] sm:rounded-t-2xl">
                            {/* Top Camera Notch / Dot */}
                            <div className="flex h-3 w-full items-center justify-center pt-1">
                                <div className="h-1 w-1 rounded-full bg-[#67E8F9]/60" />
                            </div>

                            {/* Inner Screen Display */}
                            <div className="relative flex flex-1 items-center justify-center">
                                {/* Diagonal Glass Reflection */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.06] to-white/[0.14]" />

                                {/* Code Symbol */}
                                <span className="relative z-10 font-mono text-3xl font-bold tracking-tighter text-[#67E8F9] drop-shadow-[0_0_16px_rgba(34,211,238,0.9)] sm:text-4xl md:text-5xl">
                                    {"</>"}
                                </span>

                                {/* Screen Bottom Ambient Glow */}
                                <div className="absolute -bottom-8 left-1/2 h-20 w-28 -translate-x-1/2 rounded-full bg-[#06B6D4]/30 blur-xl" />
                            </div>
                        </div>

                        {/* Keyboard Base / Deck (Tanpa clip-path agar border & rounded mulus) */}
                        <div className="relative z-20 -ml-[11%] h-[11%] w-[122%] rounded-t-[2px] rounded-b-xl border-x border-b border-t border-[#A5F3FC]/70 bg-gradient-to-b from-[#22D3EE] via-[#155E75] to-[#164E63] shadow-[0_12px_28px_rgba(6,182,212,0.5)]">
                            {/* Thumb Notch (Lekukan pembuka laptop di tengah) */}
                            <div className="mx-auto h-[32%] w-[22%] rounded-b-md border-x border-b border-[#ECFEFF]/40 bg-[#162838]/80" />
                            {/* Metallic Edge Highlight */}
                            <div className="absolute inset-x-2 top-0 h-[1px] bg-white/50" />
                        </div>
                    </div>

                    {/* Front Orbit Arc (Bagian depan orbit yang melintas di depan bodi laptop untuk efek 3D) */}
                    <svg
                        viewBox="0 0 500 320"
                        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
                        fill="none"
                    >
                        <g transform="rotate(-14 250 160)">
                            {/* Busur depan bagian bawah elips */}
                            <path
                                d="M 25 160 A 225 76 0 0 0 475 160"
                                stroke="#67E8F9"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                opacity="0.85"
                            />
                        </g>
                    </svg>

                    {/* Laptop ambient glow */}
                    <div className="absolute bottom-[4%] left-[18%] z-0 h-12 w-[68%] rounded-full bg-[#06B6D4]/35 blur-2xl" />
                </div>

                {/* Right-side cyan wave */}
                <div className="absolute -right-[240px] top-[400px] h-[230px] w-[550px] rotate-[-28deg] rounded-[50%] bg-gradient-to-br from-[#06B6D4]/70 via-[#164E63]/40 to-transparent md:-right-[280px] md:top-[380px] md:h-[320px] md:w-[700px] lg:top-[350px] lg:h-[430px] lg:w-[850px]" />

                <div className="absolute -right-[260px] top-[465px] h-[180px] w-[600px] rotate-[-27deg] rounded-[50%] border border-[#22D3EE]/15 bg-gradient-to-br from-[#06B6D4]/15 to-transparent blur-sm md:top-[470px] md:h-[260px] md:w-[750px]" />

                {/* Small planets */}
                <div className="absolute left-[9%] top-[180px] h-7 w-7 rounded-full bg-gradient-to-br from-[#164E63] to-[#0A151E] opacity-80 md:left-[10%] md:top-[200px] md:h-9 md:w-9" />

                <div className="absolute right-[9%] bottom-[13%] h-7 w-7 rounded-full bg-gradient-to-br from-[#155E75] to-[#0A151E] opacity-70 md:right-[8%] md:h-9 md:w-9" />

                {/* Stars */}
                <span className="absolute left-[62%] top-[120px] text-3xl text-[#22D3EE] drop-shadow-[0_0_15px_#06B6D4] md:left-[63%] md:top-[125px] md:text-4xl">
                    ✦
                </span>

                <span className="absolute left-[55%] top-[380px] text-xl text-[#06B6D4] drop-shadow-[0_0_12px_#06B6D4] md:left-[56%] md:top-[390px] md:text-2xl">
                    ✦
                </span>

                <span className="absolute right-[9%] top-[440px] text-2xl text-[#22D3EE] drop-shadow-[0_0_12px_#06B6D4] md:right-[10%] md:top-[440px] md:text-3xl">
                    ✦
                </span>

                <span className="absolute bottom-[220px] left-[8%] text-2xl text-[#22D3EE] drop-shadow-[0_0_12px_#06B6D4] md:bottom-[180px] md:left-[7%] md:text-3xl">
                    ✦
                </span>

                {/* Bottom-left planet arc */}
                <div className="absolute -bottom-[210px] -left-[120px] h-[320px] w-[390px] rounded-full border border-[#06B6D4]/40 bg-gradient-to-tr from-[#0A151E]/80 to-[#164E63]/10 md:-bottom-[260px] md:-left-[100px] md:h-[460px] md:w-[550px] lg:-bottom-[300px] lg:h-[540px] lg:w-[620px]" />

                {/* Bottom flowing waves */}
                <div className="absolute -bottom-[230px] -left-[15%] h-[290px] w-[135%] rotate-[-8deg] rounded-[50%] bg-gradient-to-r from-[#0A151E] via-[#155E75]/80 to-[#06B6D4]/65 opacity-65 md:-bottom-[280px] md:h-[400px] lg:-bottom-[340px] lg:h-[500px]" />

                <div className="absolute -bottom-[230px] -right-[200px] h-[280px] w-[500px] rotate-[-22deg] rounded-[50%] bg-gradient-to-br from-[#155E75] via-[#164E63] to-[#06B6D4] opacity-50 md:-bottom-[280px] md:-right-[250px] md:h-[400px] md:w-[700px]" />

                {/* Ambient bottom glow */}
                <div className="absolute -bottom-20 left-1/2 h-52 w-[70%] -translate-x-1/2 rounded-full bg-[#06B6D4]/[0.05] blur-3xl" />

                {/* Final vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#060E14]/25" />
            </div>

            {children}
        </>
    );
}
