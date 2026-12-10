"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "./I18nProvider";

const STORAGE_KEY = "chat-fab-position";
const EDGE_MARGIN = 8;
const DRAG_THRESHOLD = 5;
const FLICK_THRESHOLD = 0.5; // px/ms (~500 px/s)
const VELOCITY_WINDOW_MS = 100; // rentang sampel kecepatan saat pointer dilepas
const MOBILE_BREAKPOINT = 768;
// Tinggi bottom navbar mobile + offset bawahnya, supaya FAB tidak ketutup
const MOBILE_BOTTOM_CLEARANCE = 88;

function ChatSparkleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      {...props}
    >
      <path
        fill="currentColor"
        d="M9.055 2.672a.3.3 0 0 1 0-.349a.3.3 0 0 1 .146-.111l.172-.055h.002l.595-.193a1.57 1.57 0 0 0 .984-.998l.249-.765A.3.3 0 0 1 11.488 0h.015a.3.3 0 0 1 .27.201l.249.765a1.58 1.58 0 0 0 .999.998l.765.249l.015.004q.09.031.146.109a.3.3 0 0 1 0 .35a.3.3 0 0 1-.146.11l-.765.249a1.57 1.57 0 0 0-.999.998l-.249.765a.3.3 0 0 1-.111.146a.3.3 0 0 1-.171.056h-.004a.3.3 0 0 1-.286-.202l-.249-.765l-.029-.081a1.55 1.55 0 0 0-.352-.539a1.6 1.6 0 0 0-.528-.349l-.007-.003l-.083-.03l-.767-.249a.3.3 0 0 1-.146-.11m6.903 3.19a.25.25 0 0 0-.117-.088l-.012-.003l-.612-.199v.002a1.26 1.26 0 0 1-.799-.799l-.199-.612a.24.24 0 0 0-.228-.161a.24.24 0 0 0-.228.161l-.199.612a1.27 1.27 0 0 1-.787.798l-.612.199a.23.23 0 0 0-.117.088a.242.242 0 0 0 .117.368l.583.189v.003l.024.008a1.26 1.26 0 0 1 .8.8l.2.612a.24.24 0 0 0 .224.161h.007a.24.24 0 0 0 .228-.161l.199-.612a1.26 1.26 0 0 1 .799-.799l.612-.199a.23.23 0 0 0 .117-.088a.24.24 0 0 0 0-.28M13 9.5a1.5 1.5 0 0 1-1.5 1.5H7.312L4 13.898V11H2.5A1.5 1.5 0 0 1 1 9.5v-5A1.5 1.5 0 0 1 2.5 3H8V2H2.5A2.5 2.5 0 0 0 0 4.5v5A2.5 2.5 0 0 0 2.5 12H3v1.942c0 .842.992 1.292 1.625.737l3.063-2.68H11.5a2.5 2.5 0 0 0 2.5-2.5v-.5h-1z"
      />
    </svg>
  );
}

type Position = { x: number; y: number };
type Velocity = { x: number; y: number };

function isMobileViewport() {
  return window.innerWidth < MOBILE_BREAKPOINT;
}

// Sama dengan kondisi hide di Navbar — FAB hanya butuh clearance ekstra
// saat bottom navbar benar-benar tampil.
function isBottomNavVisible(pathname: string) {
  return !(
    pathname === "/menu" ||
    pathname === "/links" ||
    pathname === "/assets" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname.startsWith("/chat") ||
    pathname.split("/").filter(Boolean).length > 1
  );
}

function bottomMargin(pathname: string) {
  return isMobileViewport() && isBottomNavVisible(pathname)
    ? MOBILE_BOTTOM_CLEARANCE
    : EDGE_MARGIN;
}

function clampPosition(
  pos: Position,
  width: number,
  height: number,
  pathname: string
): Position {
  return {
    x: Math.min(Math.max(pos.x, EDGE_MARGIN), window.innerWidth - width - EDGE_MARGIN),
    y: Math.min(Math.max(pos.y, EDGE_MARGIN), window.innerHeight - height - bottomMargin(pathname)),
  };
}

type HSide = "left" | "right";
type VSide = "top" | "bottom";
type Anchor = { x: HSide | null; y: VSide | null };

// Flick kuat menentukan sisi sesuai arah gerakan; lemah/diam pakai posisi terdekat.
function pickSide(center: number, mid: number, velocity: number): "min" | "max" {
  if (velocity < -FLICK_THRESHOLD) return "min";
  if (velocity > FLICK_THRESHOLD) return "max";
  return center < mid ? "min" : "max";
}

function snapToCorner(
  pos: Position,
  width: number,
  height: number,
  velocity: Velocity,
  pathname: string
): { position: Position; anchor: Anchor } {
  const sx = pickSide(pos.x + width / 2, window.innerWidth / 2, velocity.x);
  const sy = pickSide(pos.y + height / 2, window.innerHeight / 2, velocity.y);

  return {
    position: {
      x: sx === "min" ? EDGE_MARGIN : window.innerWidth - width - EDGE_MARGIN,
      y:
        sy === "min"
          ? EDGE_MARGIN
          : window.innerHeight - height - bottomMargin(pathname),
    },
    anchor: {
      x: sx === "min" ? "left" : "right",
      y: sy === "min" ? "top" : "bottom",
    },
  };
}

function computeVelocity(
  samples: { x: number; y: number; t: number }[]
): Velocity {
  const now = performance.now();
  const recent = samples.filter((s) => now - s.t <= VELOCITY_WINDOW_MS);
  if (recent.length < 2) return { x: 0, y: 0 };

  const first = recent[0];
  const last = recent[recent.length - 1];
  const dt = last.t - first.t;
  if (dt <= 0) return { x: 0, y: 0 };

  return {
    x: (last.x - first.x) / dt,
    y: (last.y - first.y) / dt,
  };
}

export default function ChatFab() {
  const pathname = usePathname();
  const router = useRouter();
  const { dict } = useI18n();

  const [position, setPosition] = useState<Position | null>(null);
  const [anchor, setAnchor] = useState<Anchor>({ x: null, y: null });
  const [isDragging, setIsDragging] = useState(false);
  const fabRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<Anchor>({ x: null, y: null });
  anchorRef.current = anchor;
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
    prevAnchor: Anchor;
    samples: { x: number; y: number; t: number }[];
  } | null>(null);

  // Blokir scroll halaman saat gesture dimulai di atas FAB (mobile).
  // Harus native listener non-passive — listener React bersifat passive.
  useEffect(() => {
    const el = fabRef.current;
    if (!el) return;
    const preventScroll = (e: TouchEvent) => e.preventDefault();
    el.addEventListener("touchmove", preventScroll, { passive: false });
    return () => el.removeEventListener("touchmove", preventScroll);
  }, []);

  // Restore posisi tersimpan
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Position & {
            ax?: HSide | null;
            ay?: VSide | null;
          };
          if (typeof parsed.x === "number" && typeof parsed.y === "number") {
            setPosition({ x: parsed.x, y: parsed.y });
            setAnchor({
              x:
                parsed.ax === "left" || parsed.ax === "right"
                  ? parsed.ax
                  : null,
              y:
                parsed.ay === "top" || parsed.ay === "bottom"
                  ? parsed.ay
                  : null,
            });
          }
        }
      } catch {
        // abaikan data rusak
      }
    });
  }, []);

  // Pastikan posisi tersimpan tetap di dalam viewport saat resize.
  // visualViewport ikut dipantau karena toolbar browser mobile mengubah
  // tinggi viewport saat scroll tanpa selalu memicu window resize.
  useEffect(() => {
    const revalidate = () => {
      setPosition((prev) => {
        if (!prev || !fabRef.current) return prev;
        const { width, height } = fabRef.current.getBoundingClientRect();
        const minX = EDGE_MARGIN;
        const maxX = window.innerWidth - width - EDGE_MARGIN;
        const minY = EDGE_MARGIN;
        const maxY = window.innerHeight - height - bottomMargin(pathname);

        // Sumbu yang menempel ke tepi mengikuti tepi walau viewport berubah;
        // sumbu bebas hanya di-clamp.
        const x =
          anchor.x === "left"
            ? minX
            : anchor.x === "right"
              ? maxX
              : Math.min(Math.max(prev.x, minX), maxX);
        const y =
          anchor.y === "top"
            ? minY
            : anchor.y === "bottom"
              ? maxY
              : Math.min(Math.max(prev.y, minY), maxY);

        if (x === prev.x && y === prev.y) return prev;
        const next = { x, y };
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...next, ax: anchor.x, ay: anchor.y })
          );
        } catch {
          // storage penuh / tidak tersedia
        }
        return next;
      });
    };

    queueMicrotask(revalidate);
    window.addEventListener("resize", revalidate);
    window.visualViewport?.addEventListener("resize", revalidate);
    return () => {
      window.removeEventListener("resize", revalidate);
      window.visualViewport?.removeEventListener("resize", revalidate);
    };
  }, [anchor, pathname]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
      prevAnchor: anchorRef.current,
      samples: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setAnchor({ x: null, y: null });
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !fabRef.current) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
      drag.moved = true;
    }
    if (!drag.moved) return;

    drag.samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (drag.samples.length > 30) drag.samples.shift();

    const { width, height } = fabRef.current.getBoundingClientRect();
    setPosition(
      clampPosition(
        { x: drag.originX + dx, y: drag.originY + dy },
        width,
        height,
        pathname
      )
    );
  }, [pathname]);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      dragRef.current = null;
      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);

      if (!drag.moved) {
        // Bukan drag — kembalikan anchor yang sempat dilepas saat pointerdown
        // supaya posisi pojok tidak "lupa" clearance navbar-nya.
        setAnchor(drag.prevAnchor);
        try {
          sessionStorage.setItem("chat-fab-origin", pathname);
        } catch {
          // storage tidak tersedia
        }
        router.push("/chat");
      } else if (fabRef.current) {
        const rect = fabRef.current.getBoundingClientRect();
        const { position: snapped, anchor: snappedAnchor } = snapToCorner(
          { x: rect.left, y: rect.top },
          rect.width,
          rect.height,
          computeVelocity(drag.samples),
          pathname
        );
        setPosition(snapped);
        setAnchor(snappedAnchor);
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              ...snapped,
              ax: snappedAnchor.x,
              ay: snappedAnchor.y,
            })
          );
        } catch {
          // storage penuh / tidak tersedia
        }
      }
    },
    [router, pathname]
  );

  if (
    pathname === "/menu" ||
    pathname === "/links" ||
    pathname.startsWith("/chat") ||
    (pathname !== "/about/journey" &&
      pathname.split("/").filter(Boolean).length > 1)
  )
    return null;

  const positioned = position !== null;

  return (
    <button
      ref={fabRef}
      type="button"
      aria-label={dict.common.chatAssistant}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={
        positioned
          ? { touchAction: "none", left: position.x, top: position.y }
          : { touchAction: "none" }
      }
      className={`z-40 flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 active:scale-95 hover:shadow-xl hover:shadow-brand/40 ${
        isDragging
          ? "cursor-grabbing shadow-xl transition-none"
          : "cursor-grab transition-[left,top,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      } ${
        positioned
          ? "fixed"
          : `fixed right-4 md:right-8 ${
              isBottomNavVisible(pathname) ? "bottom-24 md:bottom-8" : "bottom-4 md:bottom-8"
            }`
      } touch-none select-none`}
    >
      <ChatSparkleIcon className="h-5 w-5 pointer-events-none" />
      <span className="pointer-events-none hidden sm:inline">
        {dict.common.chatAssistant}
      </span>
    </button>
  );
}
