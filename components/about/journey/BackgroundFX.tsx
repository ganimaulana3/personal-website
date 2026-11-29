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
                {/* Ambient background */}
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `
            radial-gradient(ellipse at 10% 0%, rgba(124,93,250,0.13), transparent 35%),
            radial-gradient(ellipse at 100% 35%, rgba(124,93,250,0.08), transparent 32%),
            radial-gradient(ellipse at 50% 100%, rgba(30,25,60,0.35), transparent 55%)
          `,
                    }}
                />

                {/* Top left gradient shapes */}
                <div className="absolute -left-40 -top-36 h-[360px] w-[540px] rotate-[-25deg] rounded-[45%] bg-gradient-to-br from-[#7C5DFA]/75 via-[#39256F]/40 to-transparent blur-[2px] md:-left-28 md:-top-48 md:h-[480px] md:w-[680px]" />

                <div className="absolute -left-20 -top-36 h-[300px] w-[460px] rotate-[-35deg] rounded-[45%] bg-gradient-to-br from-[#8E75FF]/20 to-transparent blur-2xl md:-left-10 md:-top-52 md:h-[400px] md:w-[600px]" />

                {/* Upper right planet */}
                <div className="absolute -right-28 top-24 h-[260px] w-[260px] rounded-full border border-[#8E75FF]/15 bg-[radial-gradient(circle_at_35%_35%,rgba(124,93,250,0.35),rgba(124,93,250,0.08)_55%,transparent_75%)] shadow-[inset_0_0_70px_rgba(124,93,250,0.12)] md:-right-32 md:top-20 md:h-[420px] md:w-[420px] lg:right-[3%] lg:top-24 lg:h-[480px] lg:w-[480px]" />

                {/* Laptop illustration and orbit */}
                <div className="absolute right-[-65px] top-[145px] h-[210px] w-[310px] md:right-[2%] md:top-[115px] md:h-[270px] md:w-[390px] lg:right-[7%] lg:top-[110px] lg:h-[340px] lg:w-[490px] xl:right-[10%]">
                    {/* Orbital ring */}
                    <div className="absolute left-[3%] top-[12%] h-[65%] w-[94%] rotate-[-12deg] rounded-[50%] border border-[#8E75FF] shadow-[0_0_12px_rgba(124,93,250,0.2)]" />

                    <div className="absolute left-[9%] top-[28%] h-[58%] w-[90%] rotate-[8deg] rounded-[50%] border border-[#7C5DFA]/80" />

                    {/* Orbital dots */}
                    <div className="absolute left-[3%] top-[48%] h-2.5 w-2.5 rounded-full bg-[#8E75FF] shadow-[0_0_15px_#7C5DFA]" />

                    <div className="absolute right-[3%] top-[16%] h-2.5 w-2.5 rounded-full bg-[#8E75FF] shadow-[0_0_15px_#7C5DFA]" />

                    <div className="absolute right-[5%] top-[65%] h-2.5 w-2.5 rounded-full bg-[#8E75FF] shadow-[0_0_15px_#7C5DFA]" />

                    {/* Laptop */}
                    <div className="absolute left-[23%] top-[22%] h-[62%] w-[60%] rotate-[8deg]">
                        {/* Laptop screen */}
                        <div className="relative z-10 flex h-[88%] w-full items-center justify-center rounded-t-xl rounded-b-md border border-[#A18AFF]/70 bg-gradient-to-br from-[#292044] via-[#171527] to-[#0C0B16] shadow-[0_0_35px_rgba(124,93,250,0.3)]">
                            <span className="text-4xl font-bold tracking-tight text-[#7C5DFA] drop-shadow-[0_0_12px_rgba(124,93,250,0.6)] md:text-6xl">
                                {"</>"}
                            </span>

                            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/[0.08] to-transparent" />
                        </div>

                        {/* Laptop base */}
                        <div className="absolute -bottom-[7%] left-[-13%] h-[12%] w-[126%] rounded-b-xl border border-[#8E75FF]/60 bg-gradient-to-b from-[#6150A0] to-[#171525] shadow-[0_8px_25px_rgba(124,93,250,0.3)] [clip-path:polygon(8%_0%,92%_0%,100%_75%,0%_75%)]" />
                    </div>

                    {/* Laptop glow */}
                    <div className="absolute bottom-[4%] left-[15%] h-10 w-[75%] rounded-full bg-[#7C5DFA]/30 blur-2xl" />
                </div>

                {/* Right flowing wave */}
                <div className="absolute -right-[230px] top-[470px] h-[270px] w-[550px] rotate-[-28deg] rounded-[50%] bg-gradient-to-br from-[#7C5DFA]/60 via-[#39256F]/30 to-transparent blur-[1px] md:-right-[280px] md:top-[430px] md:h-[380px] md:w-[750px] lg:-right-[250px] lg:top-[400px] lg:h-[460px] lg:w-[850px]" />

                <div className="absolute -right-[260px] top-[540px] h-[240px] w-[600px] rotate-[-28deg] rounded-[50%] border border-[#8E75FF]/15 bg-gradient-to-br from-[#7C5DFA]/10 to-transparent blur-sm md:top-[530px]" />

                {/* Stars */}
                <span className="absolute left-[66%] top-[105px] text-3xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:left-[63%] md:top-[155px] md:text-4xl">
                    ✦
                </span>

                <span className="absolute left-[55%] top-[430px] text-xl text-[#7C5DFA] drop-shadow-[0_0_10px_#7C5DFA] md:left-[57%] md:top-[440px] md:text-2xl">
                    ✦
                </span>

                <span className="absolute right-[9%] top-[650px] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:right-[12%] md:top-[600px]">
                    ✦
                </span>

                <span className="absolute bottom-[210px] left-[5%] text-2xl text-[#7C5DFA] drop-shadow-[0_0_12px_#7C5DFA]">
                    ✦
                </span>

                {/* Small planet */}
                <div className="absolute right-[9%] top-[100px] h-8 w-8 rounded-full bg-gradient-to-br from-[#30235D] to-[#171427] md:right-[14%] md:top-[90px] md:h-11 md:w-11" />

                {/* Bottom decorations */}
                <div className="absolute -bottom-[210px] -left-[110px] h-[320px] w-[390px] rounded-full border border-[#7C5DFA]/30 bg-gradient-to-tr from-[#12111F] to-[#292044]/20 md:-bottom-[250px] md:-left-[80px] md:h-[430px] md:w-[520px]" />

                <div className="absolute -bottom-[230px] -left-[10%] h-[300px] w-[130%] rotate-[-7deg] rounded-[50%] bg-gradient-to-r from-[#12111F] via-[#21194A] to-[#7C5DFA]/70 opacity-60 md:-bottom-[260px] md:h-[400px]" />

                <div className="absolute -bottom-[240px] -right-[190px] h-[300px] w-[500px] rotate-[-20deg] rounded-[50%] bg-gradient-to-br from-[#21194A] to-[#7C5DFA]/70 opacity-40 md:-bottom-[280px] md:h-[420px] md:w-[700px]" />

                {/* Dark vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0C0B16]/30" />
            </div>

            {children}
        </>
    );
}
