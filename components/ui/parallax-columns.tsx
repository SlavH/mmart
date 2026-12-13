"use client"

import React, { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

export interface ParallaxImage {
  src: string
  alt?: string
  /** width / height, used to reserve space while loading */
  aspect?: number
  caption?: string
}

interface ParallaxColumnsProps {
  images: ParallaxImage[]
  /**
   * Per-column speed multipliers. Positive moves the column up faster than
   * the page, negative moves it down against the scroll. Cycled if there are
   * more columns than speeds.
   */
  speeds?: number[]
  /** Max travel in px at the extremes (before the per-column speed). */
  amplitude?: number
  className?: string
}

const COLUMN_COUNTS = { mobile: 2, tablet: 3, desktop: 4 }

/**
 * A column collage where each column drifts vertically at its own speed and
 * direction as the section scrolls through the viewport. Always renders at
 * least two columns (two on phones). Honors prefers-reduced-motion.
 */
export function ParallaxColumns({
  images,
  speeds = [0.85, -0.55, 0.65, -0.8],
  amplitude = 170,
  className,
}: ParallaxColumnsProps) {
  const [count, setCount] = useState(COLUMN_COUNTS.mobile)
  const wrapRef = useRef<HTMLDivElement>(null)
  const colRefs = useRef<(HTMLDivElement | null)[]>([])
  const speedsRef = useRef(speeds)
  speedsRef.current = speeds

  // Responsive column count: never fewer than two.
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      setCount(w >= 1024 ? COLUMN_COUNTS.desktop : w >= 640 ? COLUMN_COUNTS.tablet : COLUMN_COUNTS.mobile)
    }
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  // Scroll-driven parallax with rAF throttling.
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    if (reduced) {
      colRefs.current.forEach((el) => {
        if (el) el.style.transform = "none"
      })
      return
    }
    let raf = 0
    const update = () => {
      const wrap = wrapRef.current
      if (!wrap) return
      const rect = wrap.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 when the section top is at the viewport bottom, 1 when its bottom
      // has passed the viewport top.
      const progress = (vh - rect.top) / (vh + rect.height)
      const clamped = Math.min(1, Math.max(0, progress))
      colRefs.current.forEach((el, i) => {
        if (!el) return
        const speed = speedsRef.current[i % speedsRef.current.length]
        // Centered: 0 in the middle of the viewport, so columns meet at the
        // center and spread apart symmetrically.
        const translate = (clamped - 0.5) * 2 * amplitude * speed
        el.style.transform = `translate3d(0, ${translate.toFixed(1)}px, 0)`
      })
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    update()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(raf)
    }
  }, [amplitude, count])

  // Round-robin so neighboring columns get a mix of sizes.
  const columns: ParallaxImage[][] = Array.from({ length: count }, () => [])
  images.forEach((img, i) => columns[i % count].push(img))

  return (
    <div
      ref={wrapRef}
      className={cn("grid gap-3 sm:gap-4", className)}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      {columns.map((column, ci) => (
        <div
          key={ci}
          ref={(el) => {
            colRefs.current[ci] = el
          }}
          className="flex flex-col gap-3 sm:gap-4 will-change-transform"
        >
          {column.map((img) => (
            <figure key={img.src} className="relative overflow-hidden rounded-[2px] bg-[var(--slot)]">
              <img
                src={img.src}
                alt={img.alt || ""}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full object-cover"
                style={img.aspect ? { aspectRatio: String(img.aspect) } : undefined}
              />
            </figure>
          ))}
        </div>
      ))}
    </div>
  )
}

export default ParallaxColumns
