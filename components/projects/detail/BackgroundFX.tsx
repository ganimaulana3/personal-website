"use client";

import React from "react";
import { useTheme } from "../../global/theme-provider";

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
                {/* Main background */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(ellipse at 50% 42%, #060E14 20%, transparent 75%),
            radial-gradient(ellipse at 100% 18%, rgba(6,182,212,0.12), transparent 38%),
            radial-gradient(ellipse at 0% 100%, rgba(22,40,56,0.3), transparent 45%),
            linear-gradient(180deg, #060E14 0%, #060E14 65%, #0A151E 100%)
          `,
                    }}
                />

                {/* ========================================
          TOP LEFT - CYAN WAVES
      ======================================== */}

                <div className="absolute -left-40 -top-36 h-[270px] w-[480px] rotate-[-28deg] rounded-[45%] bg-gradient-to-br from-[#0891B2] via-[#164E63] to-transparent opacity-80 sm:h-[350px] sm:w-[600px] md:-left-48 md:-top-48 md:h-[460px] md:w-[780px] lg:h-[520px] lg:w-[900px]" />

                <div className="absolute -left-28 -top-40 h-[220px] w-[430px] rotate-[-15deg] rounded-[45%] bg-gradient-to-br from-[#22D3EE]/30 via-[#164E63]/20 to-transparent blur-2xl md:-top-52 md:h-[380px] md:w-[650px]" />

                <div className="absolute -left-20 -top-40 h-[200px] w-[400px] rotate-[-40deg] rounded-[45%] border-b border-[#22D3EE]/25 md:h-[340px] md:w-[600px]" />

                {/* ========================================
          TOP RIGHT - TRANSLUCENT PLANET
      ======================================== */}

                <div className="absolute -right-28 top-[8vh] h-[240px] w-[240px] rounded-full border border-[#22D3EE]/20 bg-[radial-gradient(circle_at_35%_35%,rgba(6,182,212,0.45),rgba(6,182,212,0.12)_55%,rgba(6,14,20,0.1)_75%)] shadow-[inset_0_0_70px_rgba(6,182,212,0.2),0_0_45px_rgba(6,182,212,0.08)] sm:-right-20 sm:h-[300px] sm:w-[300px] md:right-[2%] md:top-[8vh] md:h-[390px] md:w-[390px] lg:right-[7%] lg:h-[460px] lg:w-[460px] xl:right-[11%] xl:h-[500px] xl:w-[500px]" />

                {/* Planet inner glow */}
                <div className="absolute -right-20 top-[15vh] h-[180px] w-[260px] rounded-full bg-[#06B6D4]/15 blur-3xl md:right-[2%] md:h-[280px] md:w-[380px]" />

                {/* ========================================
          ORBITAL SYSTEM
      ======================================== */}

                <div className="absolute -right-24 top-[12vh] h-[190px] w-[340px] sm:right-[-30px] sm:h-[230px] sm:w-[390px] md:right-[1%] md:top-[11vh] md:h-[290px] md:w-[480px] lg:right-[7%] lg:h-[330px] lg:w-[540px] xl:right-[11%]">
                    <svg
                        viewBox="0 0 540 330"
                        className="h-full w-full overflow-visible"
                        fill="none"
                    >
                        {/* Main orbit */}
                        <ellipse
                            cx="270"
                            cy="165"
                            rx="235"
                            ry="83"
                            transform="rotate(-22 270 165)"
                            stroke="#22D3EE"
                            strokeWidth="1.4"
                            opacity="0.95"
                        />

                        {/* Secondary orbit */}
                        <ellipse
                            cx="270"
                            cy="165"
                            rx="210"
                            ry="65"
                            transform="rotate(-35 270 165)"
                            stroke="#06B6D4"
                            strokeWidth="1.2"
                            opacity="0.65"
                        />

                        {/* Orbit nodes */}
                        <circle cx="35" cy="190" r="5.5" fill="#22D3EE" />
                        <circle cx="505" cy="75" r="5.5" fill="#22D3EE" />
                        <circle cx="55" cy="205" r="4" fill="#06B6D4" />

                        {/* Node glow */}
                        <circle
                            cx="505"
                            cy="75"
                            r="13"
                            fill="#06B6D4"
                            opacity="0.13"
                        />
                    </svg>
                </div>

                {/* ========================================
          DECORATIVE PLANETS
      ======================================== */}

                <div className="absolute left-[9%] top-[8vh] h-7 w-7 rounded-full bg-gradient-to-br from-[#164E63] to-[#0A151E] opacity-80 md:left-[8%] md:h-9 md:w-9" />

                <div className="absolute right-[9%] top-[4vh] h-9 w-9 rounded-full bg-gradient-to-br from-[#164E63] to-[#0A151E] opacity-80 md:right-[9%] md:h-11 md:w-11" />

                <div className="absolute right-[7%] bottom-[19%] h-7 w-7 rounded-full bg-gradient-to-br from-[#155E75] to-[#0A151E] opacity-70 md:right-[8%] md:h-9 md:w-9" />

                {/* ========================================
          STARS
      ======================================== */}

                <span className="absolute left-[62%] top-[9%] text-3xl text-[#22D3EE] drop-shadow-[0_0_14px_#06B6D4] md:left-[64%] md:top-[9%] md:text-4xl">
                    ✦
                </span>

                <span className="absolute left-[62%] top-[21%] text-xl text-[#06B6D4] drop-shadow-[0_0_10px_#06B6D4] md:left-[63%] md:top-[19%] md:text-2xl">
                    ✦
                </span>

                <span className="absolute left-[64%] top-[28%] text-3xl text-[#22D3EE] drop-shadow-[0_0_14px_#06B6D4] md:left-[64%] md:top-[27%] md:text-4xl">
                    ✦
                </span>

                <span className="absolute right-[8%] top-[34%] text-2xl text-[#22D3EE] drop-shadow-[0_0_12px_#06B6D4] md:right-[9%] md:top-[34%] md:text-3xl">
                    ✦
                </span>

                <span className="absolute bottom-[18%] left-[9%] text-2xl text-[#22D3EE] drop-shadow-[0_0_12px_#06B6D4] md:bottom-[17%] md:left-[7%] md:text-3xl">
                    ✦
                </span>

                {/* ========================================
          RIGHT SIDE - FLOWING CYAN WAVES
      ======================================== */}

                <div className="absolute -right-[240px] top-[29vh] h-[230px] w-[550px] rotate-[-27deg] rounded-[50%] bg-gradient-to-br from-[#06B6D4]/70 via-[#164E63]/35 to-transparent blur-[1px] md:-right-[300px] md:top-[28vh] md:h-[350px] md:w-[780px] lg:top-[30vh] lg:h-[440px] lg:w-[900px]" />

                <div className="absolute -right-[260px] top-[35vh] h-[190px] w-[580px] rotate-[-29deg] rounded-[50%] border border-[#22D3EE]/20 bg-gradient-to-br from-[#06B6D4]/15 to-transparent blur-sm md:top-[36vh] md:h-[280px] md:w-[760px]" />

                {/* Soft cyan light */}
                <div className="absolute right-[-100px] top-[36vh] h-40 w-72 rounded-full bg-[#06B6D4]/20 blur-3xl md:right-[-80px] md:h-56 md:w-96" />

                {/* ========================================
          BOTTOM LEFT - PLANET ARC
      ======================================== */}

                <div className="absolute -bottom-[200px] -left-[120px] h-[320px] w-[390px] rounded-full border border-[#06B6D4]/45 bg-gradient-to-tr from-[#0A151E]/80 to-[#164E63]/10 md:-bottom-[250px] md:-left-[110px] md:h-[440px] md:w-[520px] lg:-bottom-[300px] lg:h-[540px] lg:w-[620px]" />

                {/* ========================================
          BOTTOM - FLOWING WAVES
      ======================================== */}

                <div className="absolute -bottom-[220px] -left-[15%] h-[290px] w-[135%] rotate-[-8deg] rounded-[50%] bg-gradient-to-r from-[#0A151E] via-[#155E75]/80 to-[#06B6D4]/65 opacity-70 md:-bottom-[280px] md:h-[400px] lg:-bottom-[340px] lg:h-[500px]" />

                <div className="absolute -bottom-[240px] -right-[200px] h-[280px] w-[520px] rotate-[-22deg] rounded-[50%] bg-gradient-to-br from-[#155E75] via-[#164E63] to-[#06B6D4] opacity-50 md:-bottom-[290px] md:-right-[250px] md:h-[410px] md:w-[720px]" />

                {/* Bottom cyan ambient light */}
                <div className="absolute -bottom-20 left-1/2 h-52 w-[70%] -translate-x-1/2 rounded-full bg-[#06B6D4]/[0.05] blur-3xl" />

                {/* Final vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#060E14]/25" />
            </div>

            {children}
        </>
    );
}
