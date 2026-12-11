"use client"

import { useEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

// Animasi fade+slide+blur diimplementasikan sebagai CSS @keyframes
// (keyframes `bf-fade-in` di globals.css), bukan framer-motion. Alasannya:
// elemen langsung punya animation style di HTML hasil SSR sehingga animasi
// mulai saat first paint — tidak menunggu bundle JS hydrate. Untuk elemen
// LCP (mis. hero) ini memangkas waktu LCP secara signifikan di mobile, dan
// framer-motion bisa hilang dari bundle halaman publik.
interface BlurFadeProps extends HTMLAttributes<HTMLDivElement> {
  delay?: number
  duration?: number
  offset?: number
  direction?: "up" | "down" | "left" | "right"
  blur?: string
  inView?: boolean
  inViewMargin?: string
}

export function BlurFade({
  children,
  className,
  delay = 0,
  duration = 0.4,
  offset = 6,
  direction = "down",
  inView = false,
  inViewMargin = "-50px",
  blur = "6px",
  style,
  ...props
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(!inView)

  useEffect(() => {
    if (!inView || visible) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: inViewMargin, threshold: 0 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [inView, visible, inViewMargin])

  const horizontal = direction === "left" || direction === "right"
  const sign = direction === "right" || direction === "down" ? -1 : 1
  const tx = horizontal ? sign * offset : 0
  const ty = horizontal ? 0 : sign * offset

  const animatedStyle = {
    animation: `bf-fade-in ${duration}s ease-out ${0.04 + delay}s both`,
    "--bf-tx": `${tx}px`,
    "--bf-ty": `${ty}px`,
    "--bf-blur": blur,
    ...style,
  } as CSSProperties

  // State tersembunyi untuk mode inView — sama dengan keyframe "from"
  // supaya transisi ke animasi mulus saat elemen masuk viewport.
  const hiddenStyle = {
    opacity: 0,
    transform: `translate(${tx}px, ${ty}px)`,
    filter: `blur(${blur})`,
    ...style,
  } as CSSProperties

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={visible ? animatedStyle : hiddenStyle}
      {...props}
    >
      {children}
    </div>
  )
}
