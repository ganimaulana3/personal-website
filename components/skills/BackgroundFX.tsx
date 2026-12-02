"use client";

import React from 'react';
import { useTheme } from '../global/theme-provider';

export default function BackgroundFX({ children, className = "" }: { children: React.ReactNode; className?: string }) {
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
      ====================================== */}

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
            radial-gradient(ellipse at 80% 18%, rgba(124,93,250,0.13), transparent 35%),
            radial-gradient(ellipse at 0% 65%, rgba(124,93,250,0.07), transparent 38%),
            radial-gradient(ellipse at 50% 100%, rgba(30,25,60,0.32), transparent 55%),
            linear-gradient(180deg, #0C0B16 0%, #0C0B16 65%, #12111F 100%)
          `,
          }}
        />

        {/* Dotted texture */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(142,117,255,0.24) 1px, transparent 1.5px)",
            backgroundSize: "24px 24px",
            maskImage:
              "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 85%, transparent 100%)",
          }}
        />

        {/* =====================================
          TOP LEFT - PURPLE WAVES
      ====================================== */}

        <div className="absolute -left-40 -top-36 h-[280px] w-[500px] rotate-[-28deg] rounded-[45%] bg-gradient-to-br from-[#6338E8] via-[#39216F] to-transparent opacity-85 sm:h-[350px] sm:w-[620px] md:-left-48 md:-top-48 md:h-[450px] md:w-[780px] lg:h-[520px] lg:w-[900px]" />

        <div className="absolute -left-24 -top-40 h-[230px] w-[440px] rotate-[-15deg] rounded-[45%] bg-gradient-to-br from-[#8E75FF]/30 via-[#39256F]/20 to-transparent blur-2xl md:-top-52 md:h-[380px] md:w-[650px]" />

        <div className="absolute -left-20 -top-44 h-[240px] w-[430px] rotate-[-42deg] rounded-[45%] border-b border-[#8E75FF]/25 md:h-[360px] md:w-[650px]" />

        {/* =====================================
            TOP RIGHT - TECH ORBIT
        ====================================== */}
        <div className="absolute -right-[105px] top-[55px] h-[350px] w-[390px] sm:-right-[80px] sm:h-[390px] sm:w-[440px] md:right-[0%] md:top-[35px] md:h-[440px] md:w-[510px] lg:right-[4%] lg:top-[25px] lg:h-[480px] lg:w-[560px] xl:right-[8%]">
          {/* Orbit system and laptop */}
          <svg
            viewBox="0 0 600 460"
            className="h-full w-full overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient
                id="skillsScreen"
                x1="280"
                y1="150"
                x2="490"
                y2="380"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#2E234D" />
                <stop offset="1" stopColor="#0C0B16" />
              </linearGradient>

              <linearGradient
                id="skillsScreenBezel"
                x1="275"
                y1="145"
                x2="505"
                y2="385"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#C4B5FD" />
                <stop offset="0.5" stopColor="#7C5DFA" />
                <stop offset="1" stopColor="#3B2573" />
              </linearGradient>

              <linearGradient
                id="skillsLaptopBase"
                x1="260"
                y1="340"
                x2="540"
                y2="425"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#DDD6FE" />
                <stop offset="0.4" stopColor="#8E75FF" />
                <stop offset="1" stopColor="#39256F" />
              </linearGradient>

              <linearGradient
                id="skillsLaptopEdge"
                x1="330"
                y1="395"
                x2="565"
                y2="415"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#6D4AFF" />
                <stop offset="1" stopColor="#2A1954" />
              </linearGradient>

              <linearGradient
                id="skillsTechIcon"
                x1="340"
                y1="70"
                x2="420"
                y2="160"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#A78BFA" />
                <stop offset="1" stopColor="#4C279F" />
              </linearGradient>

              <filter id="skillsGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>

            {/* Planet ambient glow */}
            <ellipse
              cx="350"
              cy="240"
              rx="200"
              ry="150"
              fill="#7C5DFA"
              opacity="0.14"
              filter="url(#skillsGlow)"
            />

            {/* ==================================
        ORBITAL RINGS
    ================================== */}
            <ellipse
              cx="330"
              cy="230"
              rx="240"
              ry="85"
              transform="rotate(-18 330 230)"
              stroke="#8E75FF"
              strokeWidth="1.4"
              opacity="0.85"
            />

            <ellipse
              cx="330"
              cy="230"
              rx="210"
              ry="118"
              transform="rotate(-35 330 230)"
              stroke="#7C5DFA"
              strokeWidth="1"
              strokeDasharray="6 6"
              opacity="0.55"
            />

            {/* Orbit nodes */}
            <circle cx="96" cy="285" r="4.5" fill="#A78BFA" />
            <circle cx="556" cy="162" r="4.5" fill="#8E75FF" />
            <circle cx="172" cy="152" r="4" fill="#7C5DFA" />
            <circle cx="524" cy="308" r="4" fill="#C4B5FD" />

            {/* ==================================
        GEAR ICON (Hexagon Badge + Gear)
    ================================== */}
            <g transform="translate(150, 132)">
              {/* Outer Glow */}
              <circle r="38" fill="#7C5DFA" opacity="0.18" filter="url(#skillsGlow)" />

              {/* Hexagon Frame */}
              <polygon
                points="0,-50 43.3,-25 43.3,25 0,50 -43.3,25 -43.3,-25"
                fill="#1E163B"
                fillOpacity="0.8"
                stroke="#8E75FF"
                strokeWidth="1.5"
              />

              {/* Gear Teeth (8 symmetrical teeth) */}
              <circle
                r="21"
                stroke="#A78BFA"
                strokeWidth="7"
                strokeDasharray="9.5 7"
              />

              {/* Gear Inner Ring */}
              <circle
                r="14"
                fill="#0C0B16"
                stroke="#C4B5FD"
                strokeWidth="2"
              />
              <circle r="5" fill="#8E75FF" />
            </g>

            {/* ==================================
        ISOMETRIC CUBE ICON
    ================================== */}
            <g transform="translate(380, 112)">
              {/* Top Face */}
              <polygon
                points="0,-42 38,-21 0,0 -38,-21"
                fill="#C4B5FD"
                fillOpacity="0.85"
                stroke="#E9D5FF"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Left Face */}
              <polygon
                points="-38,-21 0,0 0,44 -38,23"
                fill="#7C5DFA"
                fillOpacity="0.85"
                stroke="#A78BFA"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Right Face */}
              <polygon
                points="0,0 38,-21 38,23 0,44"
                fill="#4C279F"
                fillOpacity="0.9"
                stroke="#8E75FF"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>

            {/* ==================================
        TERMINAL ICON
    ================================== */}
            <g transform="translate(65, 225)">
              <rect
                width="76"
                height="64"
                rx="12"
                fill="#1B1336"
                stroke="#8E75FF"
                strokeWidth="1.5"
              />
              {/* Window Dots */}
              <circle cx="14" cy="13" r="2.2" fill="#7C5DFA" />
              <circle cx="22" cy="13" r="2.2" fill="#A78BFA" />
              <circle cx="30" cy="13" r="2.2" fill="#C4B5FD" />

              {/* Prompt >_ */}
              <path
                d="M18 29 L30 39 L18 49 M36 49 H54"
                stroke="#C4B5FD"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* ==================================
        LAPTOP (ISOMETRIC PERSPECTIVE)
    ================================== */}
            {/* Laptop bottom ambient shadow */}
            <ellipse
              cx="400"
              cy="405"
              rx="165"
              ry="24"
              fill="#7C5DFA"
              opacity="0.25"
              filter="url(#skillsGlow)"
            />

            {/* Laptop Screen Back/Glow */}
            <polygon
              points="285,155 505,195 480,365 260,325"
              fill="#7C5DFA"
              opacity="0.28"
              filter="url(#skillsGlow)"
            />

            {/* Laptop Screen Outer Frame (Bezel) */}
            <polygon
              points="285,155 505,195 480,365 260,325"
              fill="url(#skillsScreen)"
              stroke="url(#skillsScreenBezel)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Inner Screen Area */}
            <polygon
              points="293,165 495,202 473,354 270,317"
              fill="#110D22"
              stroke="#7C5DFA"
              strokeWidth="1"
              strokeOpacity="0.5"
            />

            {/* Screen Glass Reflection */}
            <polygon
              points="293,165 415,187 345,331 270,317"
              fill="#FFFFFF"
              opacity="0.04"
            />

            {/* Coding Symbol </> centered on screen */}
            <g transform="translate(382, 260) rotate(10)">
              <path
                d="M-32 -16 L-50 0 L-32 16 M32 -16 L50 0 L32 16 M10 -24 L-10 24"
                stroke="#A78BFA"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Laptop Base (Top Deck) */}
            <polygon
              points="260,325 480,365 565,392 345,352"
              fill="url(#skillsLaptopBase)"
              stroke="#D8CCFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Laptop Base Front/Side Thickness (3D Depth) */}
            <polygon
              points="260,325 345,352 565,392 565,400 345,360 260,333"
              fill="url(#skillsLaptopEdge)"
              stroke="#8E75FF"
              strokeWidth="1"
              strokeLinejoin="round"
            />

            {/* Keyboard Well */}
            <polygon
              points="292,334 468,366 516,381 340,349"
              fill="#181130"
              stroke="#8E75FF"
              strokeWidth="1"
              strokeLinejoin="round"
            />

            {/* Keyboard Grid Lines (Aligned with isometric angle) */}
            <g stroke="#8E75FF" strokeWidth="1" opacity="0.5">
              {/* Horizontal rows */}
              <line x1="304" y1="338" x2="480" y2="370" />
              <line x1="316" y1="342" x2="492" y2="374" />
              <line x1="328" y1="346" x2="504" y2="378" />
              {/* Vertical key columns */}
              <line x1="325" y1="340" x2="365" y2="353" />
              <line x1="355" y1="345" x2="395" y2="358" />
              <line x1="385" y1="351" x2="425" y2="364" />
              <line x1="415" y1="356" x2="455" y2="369" />
              <line x1="445" y1="362" x2="485" y2="375" />
            </g>

            {/* Trackpad */}
            <polygon
              points="395,363 455,374 475,380 415,369"
              fill="#A78BFA"
              fillOpacity="0.25"
              stroke="#C4B5FD"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* =====================================
          FLOATING STARS
      ====================================== */}

        <span className="absolute left-[66%] top-[55px] text-4xl text-[#8E75FF] drop-shadow-[0_0_15px_#7C5DFA] md:left-[67%] md:top-[65px] md:text-5xl">
          ✦
        </span>

        <span className="absolute left-[7%] top-[35%] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:top-[33%] md:text-3xl">
          ✦
        </span>

        <span className="absolute right-[10%] top-[44%] text-2xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:right-[9%] md:top-[43%] md:text-3xl">
          ✦
        </span>

        <span className="absolute bottom-[17%] left-[8%] text-3xl text-[#8E75FF] drop-shadow-[0_0_12px_#7C5DFA] md:bottom-[16%] md:left-[7%]">
          ✦
        </span>

        <span className="absolute right-[10%] bottom-[52%] text-xl text-[#7C5DFA] drop-shadow-[0_0_12px_#7C5DFA] md:right-[10%] md:text-2xl">
          ✦
        </span>

        {/* =====================================
          FLOATING PLANETS
      ====================================== */}

        <div className="absolute left-[8%] top-[9%] h-8 w-8 rounded-full bg-gradient-to-br from-[#4826A5] to-[#171427] md:left-[7%] md:h-10 md:w-10" />

        <div className="absolute right-[8%] top-[31%] h-16 w-16 rounded-full border border-[#7C5DFA]/20 bg-gradient-to-br from-[#39256F]/70 to-[#171427]/40 md:right-[8%] md:h-20 md:w-20" />

        <div className="absolute right-[9%] bottom-[19%] h-8 w-8 rounded-full bg-gradient-to-br from-[#4826A5] to-[#171427] md:h-10 md:w-10" />

        {/* =====================================
          RIGHT PURPLE FLOWING WAVE
      ====================================== */}

        <div className="absolute -right-[230px] top-[37vh] h-[260px] w-[550px] rotate-[-25deg] rounded-[50%] bg-gradient-to-br from-[#7C5DFA]/70 via-[#39216F]/35 to-transparent md:-right-[280px] md:top-[36vh] md:h-[360px] md:w-[760px] lg:-right-[300px] lg:h-[450px] lg:w-[900px]" />

        <div className="absolute -right-[260px] top-[42vh] h-[200px] w-[580px] rotate-[-28deg] rounded-[50%] border border-[#8E75FF]/20 bg-gradient-to-br from-[#7C5DFA]/10 to-transparent blur-sm md:top-[43vh] md:h-[290px] md:w-[760px]" />

        {/* Soft right glow */}
        <div className="absolute right-[-100px] top-[45vh] h-48 w-72 rounded-full bg-[#7C5DFA]/15 blur-3xl md:h-64 md:w-96" />

        {/* =====================================
          BOTTOM LEFT PLANET ARC
      ====================================== */}

        <div className="absolute -bottom-[200px] -left-[130px] h-[330px] w-[430px] rounded-full border border-[#8E75FF]/45 bg-gradient-to-tr from-[#12111F]/90 via-[#21194A]/30 to-[#7C5DFA]/20 md:-bottom-[250px] md:-left-[150px] md:h-[470px] md:w-[600px] lg:-bottom-[300px] lg:h-[550px] lg:w-[700px]" />

        <div className="absolute -bottom-[170px] -left-[100px] h-[350px] w-[430px] rounded-full border-r border-t border-[#7C5DFA]/30 md:-bottom-[220px] md:-left-[130px] md:h-[480px] md:w-[580px]" />

        {/* =====================================
          BOTTOM RIGHT PLANET ARC
      ====================================== */}

        <div className="absolute -bottom-[220px] -right-[180px] h-[350px] w-[450px] rounded-full border border-[#7C5DFA]/25 bg-gradient-to-tl from-[#39216F]/75 via-[#21194A]/20 to-transparent md:-bottom-[260px] md:-right-[220px] md:h-[480px] md:w-[620px] lg:-bottom-[300px] lg:h-[560px] lg:w-[720px]" />

        {/* =====================================
          BOTTOM PURPLE WAVES
      ====================================== */}

        <div className="absolute -bottom-[240px] -left-[15%] h-[300px] w-[135%] rotate-[-8deg] rounded-[50%] bg-gradient-to-r from-[#12111F] via-[#21194A]/80 to-[#7C5DFA]/65 opacity-70 md:-bottom-[290px] md:h-[420px] lg:-bottom-[340px] lg:h-[500px]" />

        <div className="absolute -bottom-[260px] -right-[200px] h-[300px] w-[520px] rotate-[-22deg] rounded-[50%] bg-gradient-to-br from-[#21194A] via-[#39256F] to-[#7C5DFA] opacity-45 md:-bottom-[310px] md:-right-[240px] md:h-[420px] md:w-[720px]" />

        {/* Bottom ambient glow */}
        <div className="absolute -bottom-32 left-1/2 h-56 w-[75%] -translate-x-1/2 rounded-full bg-[#7C5DFA]/[0.06] blur-3xl" />

        {/* Final vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0C0B16]/30" />
      </div>
      {children}
    </>
  );
}
