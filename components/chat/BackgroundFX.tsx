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
              ellipse at 5% 5%,
              rgba(124,93,250,0.12),
              transparent 35%
            ),
            radial-gradient(
              ellipse at 100% 45%,
              rgba(124,93,250,0.09),
              transparent 38%
            ),
            radial-gradient(
              ellipse at 0% 90%,
              rgba(124,93,250,0.06),
              transparent 35%
            ),
            linear-gradient(
              180deg,
              var(--color-ink-950),
              var(--color-ink-950) 70%,
              var(--color-ink-900)
            )
          `,
                    }}
                />

                {/* =====================================
          TOP LEFT - PURPLE FLOW LAYERS
      ====================================== */}

                {/* Main purple layer */}
                <div className="absolute -left-[220px] -top-[250px] h-[480px] w-[700px] rotate-[-26deg] rounded-[45%] bg-gradient-to-br from-brand via-[#39256F] to-transparent opacity-80 sm:h-[560px] sm:w-[850px] md:-left-[260px] md:-top-[300px] md:h-[650px] md:w-[1000px] lg:h-[760px] lg:w-[1150px]" />

                {/* Secondary layer */}
                <div className="absolute -left-[180px] -top-[200px] h-[420px] w-[620px] rotate-[-15deg] rounded-[45%] bg-gradient-to-br from-brand/40 via-[#21194A]/60 to-transparent blur-xl md:-left-[240px] md:-top-[260px] md:h-[550px] md:w-[850px]" />

                {/* Flowing edge */}
                <div className="absolute -left-[160px] -top-[230px] h-[480px] w-[660px] rotate-[-28deg] rounded-[45%] border-b border-r border-brand-soft/30 md:-left-[230px] md:-top-[280px] md:h-[630px] md:w-[950px]" />

                {/* Top center subtle curve */}
                <div className="absolute -top-[390px] left-[20%] h-[600px] w-[650px] rotate-[-25deg] rounded-[50%] border-b border-brand/10 bg-gradient-to-br from-brand/10 to-transparent blur-sm md:left-[24%] md:h-[750px] md:w-[850px]" />

                {/* =====================================
          RIGHT SIDE - LARGE ABSTRACT ORBITS
      ====================================== */}

                {/* Outer ellipse */}
                <div className="absolute -right-[38%] top-[10%] h-[750px] w-[650px] rotate-[25deg] rounded-[50%] border-l border-brand/20 md:-right-[30%] md:top-[8%] md:h-[950px] md:w-[850px] lg:-right-[22%] lg:h-[1100px] lg:w-[950px]" />

                {/* Inner ellipse */}
                <div className="absolute -right-[35%] top-[16%] h-[620px] w-[540px] rotate-[25deg] rounded-[50%] border-l border-brand-soft/15 md:-right-[27%] md:top-[15%] md:h-[800px] md:w-[720px] lg:-right-[20%] lg:h-[950px] lg:w-[820px]" />

                {/* Right flowing purple wave */}
                <div className="absolute -right-[350px] top-[34%] h-[360px] w-[850px] rotate-[-34deg] rounded-[50%] border-t border-brand-soft/50 bg-gradient-to-br from-transparent via-brand/15 to-brand/40 shadow-[0_-12px_45px_rgba(124,93,250,0.12)] md:-right-[420px] md:top-[32%] md:h-[480px] md:w-[1100px] lg:-right-[380px] lg:h-[550px] lg:w-[1250px]" />

                {/* Second wave layer */}
                <div className="absolute -right-[380px] top-[39%] h-[300px] w-[900px] rotate-[-34deg] rounded-[50%] border-t border-brand/20 bg-gradient-to-br from-transparent via-[#21194A]/30 to-brand/20 blur-[1px] md:-right-[460px] md:top-[39%] md:h-[420px] md:w-[1150px]" />

                {/* Soft wave glow */}
                <div className="absolute -right-[180px] top-[40%] h-[350px] w-[350px] rounded-full bg-brand/10 blur-[100px] md:h-[500px] md:w-[500px]" />

                {/* =====================================
          LEFT CENTER - SUBTLE DARK CURVES
      ====================================== */}

                <div className="absolute -left-[420px] top-[25%] h-[850px] w-[650px] rotate-[25deg] rounded-[50%] border-r border-brand/10 md:-left-[500px] md:h-[1050px] md:w-[800px]" />

                <div className="absolute -left-[380px] top-[31%] h-[700px] w-[550px] rotate-[25deg] rounded-[50%] bg-gradient-to-r from-brand/5 to-transparent blur-2xl" />

                {/* =====================================
          BOTTOM LEFT - PLANET CURVES
      ====================================== */}

                {/* Outer arc */}
                <div className="absolute -bottom-[340px] -left-[280px] h-[620px] w-[760px] rounded-[50%] border-t border-r border-brand/35 bg-gradient-to-tr from-[#21194A]/50 via-transparent to-brand/10 sm:-bottom-[380px] md:-bottom-[430px] md:-left-[350px] md:h-[800px] md:w-[950px]" />

                {/* Inner arc */}
                <div className="absolute -bottom-[290px] -left-[230px] h-[490px] w-[610px] rounded-[50%] border-t border-brand-soft/70 bg-gradient-to-tr from-brand/25 via-[#21194A]/20 to-transparent shadow-[0_-5px_30px_rgba(124,93,250,0.16)] md:-bottom-[350px] md:-left-[290px] md:h-[650px] md:w-[800px]" />

                {/* Left bottom glow */}
                <div className="absolute -bottom-[150px] -left-[150px] h-[350px] w-[450px] rounded-full bg-brand/20 blur-[100px] md:h-[450px] md:w-[550px]" />

                {/* =====================================
          BOTTOM RIGHT - PLANET CURVES
      ====================================== */}

                {/* Outer arc */}
                <div className="absolute -bottom-[380px] -right-[320px] h-[650px] w-[750px] rotate-[-15deg] rounded-[50%] border-l border-t border-brand/25 md:-bottom-[450px] md:-right-[380px] md:h-[850px] md:w-[1000px]" />

                {/* Inner arc */}
                <div className="absolute -bottom-[300px] -right-[280px] h-[530px] w-[650px] rotate-[-15deg] rounded-[50%] border-l border-t border-brand-soft/30 bg-gradient-to-bl from-brand/15 via-transparent to-transparent md:-bottom-[370px] md:-right-[340px] md:h-[700px] md:w-[850px]" />

                {/* =====================================
          BOTTOM FLOWING LAYERS
      ====================================== */}

                <div className="absolute -bottom-[430px] -left-[10%] h-[650px] w-[125%] rotate-[-12deg] rounded-[50%] bg-gradient-to-br from-[#12111F]/90 via-[#21194A]/50 to-brand/20 md:-bottom-[500px] md:h-[800px]" />

                <div className="absolute -bottom-[500px] -left-[15%] h-[600px] w-[130%] rotate-[-15deg] rounded-[50%] border-t border-brand/20 bg-gradient-to-r from-[#12111F]/70 via-[#21194A]/20 to-brand/20 md:-bottom-[580px] md:h-[750px]" />

                {/* Bottom ambient light */}
                <div className="absolute -bottom-[180px] left-1/2 h-[350px] w-[80%] -translate-x-1/2 rounded-full bg-brand/10 blur-[110px]" />

                {/* =====================================
          FINAL VIGNETTE
      ====================================== */}

                <div className="absolute inset-0 bg-gradient-to-b from-ink-950/5 via-transparent to-ink-950/20" />
            </div>
            {children}
        </>
    );
}
