"use client";

import { useEffect } from "react";
import Lenis from "lenis";

// Smooth scroll global via Lenis — dipasang di root Providers supaya
// berlaku untuk semua halaman (publik maupun admin). Dilewati saat user
// mengaktifkan prefers-reduced-motion.
export default function SmoothScroll() {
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

    return () => lenis.destroy();
  }, []);

  return null;
}
