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
                {/* Background atmosphere */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(ellipse at 50% 35%, #0C0B16 20%, transparent 75%),
            radial-gradient(ellipse at 100% 25%, rgba(124,93,250,0.12), transparent 38%),
            radial-gradient(ellipse at 0% 100%, rgba(30,25,60,0.3), transparent 45%),
            linear-gradient(180deg, #0C0B16 0%, #0C0B16 60%, #12111F 100%)
          `,
                    }}
                />

                {/* Top-left purple waves */}
                <div className="absolute -left-36 -top-36 h-[260px] w-[480px] rotate-[-28deg] rounded-[45%] bg-gradient-to-br from-[#6139D5] via-[#39256F] to-transparent opacity-80 sm:h-[340px] sm:w-[600px] md:-left-44 md:-top-48 md:h-[450px] md:w-[760px] lg:h-[520px] lg:w-[900px]" />

                <div className="absolute -left-24 -top-44 h-[220px] w-[430px] rotate-[-15deg] rounded-[45%] bg-gradient-to-br from-[#8E75FF]/25 via-[#39256F]/20 to-transparent blur-2xl md:-top-52 md:h-[380px] md:w-[650px]" />

                <div className="absolute -left-20 -top-40 h-[200px] w-[400px] rotate-[-40deg] rounded-[45%] border-b border-[#8E75FF]/20 md:h-[340px] md:w-[600px]" />

                {/* Upper-right planet */}
                <div className="absolute -right-28 top-[115px] h-[230px] w-[230px] rounded-full border border-[#8E75FF]/15 bg-[radial-gradient(circle_at_35%_35%,rgba(124,93,250,0.4),rgba(124,93,250,0.12)_55%,transparent_75%)] shadow-[inset_0_0_70px_rgba(124,93,250,0.15)] sm:-right-24 sm:h-[280px] sm:w-[280px] md:right-[2%] md:top-[100px] md:h-[380px] md:w-[380px] lg:right-[7%] lg:h-[440px] lg:w-[440px] xl:right-[11%] xl:h-[480px] xl:w-[480px]" />

                {/* Laptop and orbital illustration */}
                <div className="absolute -right-[65px] top-[155px] h-[215px] w-[320px] sm:right-[-25px] sm:top-[145px] sm:h-[250px] sm:w-[370px] md:right-[2%] md:top-[130px] md:h-[290px] md:w-[430px] lg:right-[6%] lg:top-[115px] lg:h-[340px] lg:w-[500px] xl:right-[9%]">
                    {/* Orbit rings */}
                    <svg
                        viewBox="0 0 500 320"
                        className="absolute inset-0 h-full w-full overflow-visible"
                        fill="none"
                    >
                        <ellipse
                            cx="250"
                            cy="160"
                            rx="225"
                            ry="78"
                            transform="rotate(-14 250 160)"
                            stroke="#8E75FF"
                            strokeWidth="1.4"
                        />

                        <ellipse
                            cx="250"
                            cy="170"
                            rx="205"
                            ry="68"
                            transform="rotate(7 250 170)"
                            stroke="#7C5DFA"
                            strokeWidth="1.2"
                            opacity="0.65"
                        />

                        <circle cx="25" cy="165" r="5.5" fill="#8E75FF" />
                        <circle cx="465" cy="85" r="5.5" fill="#8E75FF" />
                        <circle cx="55" cy="205" r="4.5" fill="#7C5DFA" />
                        <circle cx="445" cy="230" r="4.5" fill="#7C5DFA" />
                    </svg>

                    {/* Laptop illustration */}
                    <div className="absolute left-[22%] top-[12%] h-[72%] w-[63%] rotate-[9deg]">
                        {/* Screen */}
                        <div className="relative z-10 flex h-[88%] w-full items-center justify-center overflow-hidden rounded-t-xl rounded-b-md border border-[#A18AFF]/80 bg-gradient-to-br from-[#302252] via-[#171527] to-[#0C0B16] shadow-[0_0_35px_rgba(124,93,250,0.35)] sm:rounded-t-2xl">
                            {/* Screen reflection */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.12] via-transparent to-transparent" />

                            {/* Code symbol */}
                            <span className="relative z-10 text-4xl font-bold tracking-tight text-[#8E75FF] drop-shadow-[0_0_12px_rgba(124,93,250,0.8)] sm:text-5xl md:text-6xl">
                                {"</>"}
                            </span>

                            {/* Screen light */}
                            <div className="absolute -bottom-10 left-1/2 h-24 w-32 -translate-x-1/2 rounded-full bg-[#7C5DFA]/20 blur-2xl" />
                        </div>

                        {/* Keyboard base */}
                        <div className="absolute -bottom-[10%] left-[-13%] h-[15%] w-[126%] rounded-b-xl border border-[#A18AFF]/60 bg-gradient-to-b from-[#8E75FF] via-[#453477] to-[#171525] shadow-[0_8px_25px_rgba(124,93,250,0.4)] [clip-path:polygon(8%_0%,92%_0%,100%_75%,0%_75%)]">
                            <div className="absolute left-[35%] top-[5%] h-[35%] w-[30%] rounded-b-md bg-[#C4B5FD]/30" />
                        </div>
                    </div>

                    {/* Laptop ambient glow */}
                    <div className="absolute bottom-[0%] left-[15%] h-12 w-[75%] rounded-full bg-[#7C5DFA]/30 blur-2xl" />
                </div>

                {/* Right-side purple wave */}
                <div className="absolute -right-[240px] top-[400px] h-[230px] w-[550px] rotate-[-28deg] rounded-[50%] bg-gradient-to-br from-[#7C5DFA]/70 via-[#39256F]/40 to-transparent md:-right-[280px] md:top-[380px] md:h-[320px] md:w-[700px] lg:top-[350px] lg:h-[430px] lg:w-[850px]" />

                <div className="absolute -right-[260px] top-[465px] h-[180px] w-[600px] rotate-[-27deg] rounded-[50%] border border-[#8E75FF]/15 bg-gradient-to-br from-[#7C5DFA]/15 to-transparent blur-sm md:top-[470px] md:h-[260px] md:w-[750px]" />

                {/* Small planets */}
                <div className="absolute left-[9%] top-[180px] h-7 w-7 rounded-full bg-gradient-to-br from-[#39256F] to-[#171427] opacity-80 md:left-[10%] md:top-[200px] md:h-9 md:w-9" />

                <div className="absolute right-[9%] bottom-[13%] h-7 w-7 rounded-full bg-gradient-to-br from-[#30235D] to-[#171427] opacity-70 md:right-[8%] md:h-9 md:w-9" />

                {/* Stars */}
                <span className="absolute left-[62%] top-[120px] text-3xl text-[#8E75FF] drop-shadow-[0_0_15px_#7C5DFA] md:left-[63%] md:top-[125px] md:text-4xl">
                    ✦
                </span>

                <span className="absolute left-[55%] top-[380px] text-xl text-[#7C5DFA] drop-shadow-[0_0_12px_#7C5DFA] md:left-[56%] md:top-[390px] md:text-2xl">
                    ✦
                </span>

                <span className="absolute right-[9%] top-[440px] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:right-[10%] md:top-[440px] md:text-3xl">
                    ✦
                </span>

                <span className="absolute bottom-[220px] left-[8%] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:bottom-[180px] md:left-[7%] md:text-3xl">
                    ✦
                </span>

                {/* Bottom-left planet arc */}
                <div className="absolute -bottom-[210px] -left-[120px] h-[320px] w-[390px] rounded-full border border-[#7C5DFA]/40 bg-gradient-to-tr from-[#12111F]/80 to-[#39256F]/10 md:-bottom-[260px] md:-left-[100px] md:h-[460px] md:w-[550px] lg:-bottom-[300px] lg:h-[540px] lg:w-[620px]" />

                {/* Bottom flowing waves */}
                <div className="absolute -bottom-[230px] -left-[15%] h-[290px] w-[135%] rotate-[-8deg] rounded-[50%] bg-gradient-to-r from-[#12111F] via-[#21194A]/80 to-[#7C5DFA]/65 opacity-65 md:-bottom-[280px] md:h-[400px] lg:-bottom-[340px] lg:h-[500px]" />

                <div className="absolute -bottom-[230px] -right-[200px] h-[280px] w-[500px] rotate-[-22deg] rounded-[50%] bg-gradient-to-br from-[#21194A] via-[#39256F] to-[#7C5DFA] opacity-50 md:-bottom-[280px] md:-right-[250px] md:h-[400px] md:w-[700px]" />

                {/* Ambient bottom glow */}
                <div className="absolute -bottom-20 left-1/2 h-52 w-[70%] -translate-x-1/2 rounded-full bg-[#7C5DFA]/[0.05] blur-3xl" />

                {/* Final vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0C0B16]/25" />
            </div>

            {children}
        </>
    );
}
