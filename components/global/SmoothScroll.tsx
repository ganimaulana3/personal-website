"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

// Smooth scroll global via Lenis — dipasang di root Providers supaya
// berlaku untuk semua halaman (publik maupun admin). Dilewati saat user
// mengaktifkan prefers-reduced-motion.
function SmoothScrollInner() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      // Scroll halus juga untuk link anchor (mis. href="#contact")
      anchors: true,
      autoRaf: true,
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lenis mengontrol scroll window sehingga reset scroll-to-top bawaan
  // Next.js saat navigasi bisa tidak sampai — paksa ke atas tiap ganti route.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}

export default function SmoothScroll() {
  // usePathname() adalah runtime value — wajib di dalam Suspense
  // (Cache Components) supaya prerender route dinamis tidak gagal.
  return (
    <Suspense fallback={null}>
      <SmoothScrollInner />
    </Suspense>
  );
}
