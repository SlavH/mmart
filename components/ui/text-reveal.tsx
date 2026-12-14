"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"

/**
 * Text reveal animations ported from solennefragrance.com
 *
 * - "roll": the SOLENNE wordmark effect. Every character sits in an
 *   overflow-hidden mask with a duplicate parked below it; on activation both
 *   copies slide up by -110% with a springy ease, so each letter rolls out of
 *   the mask while a fresh one rolls in. Staggered 40ms per character in a
 *   scattered order.
 * - "fade": the "Made in Florida" effect. Characters fade in while rising
 *   90% of their height, on a damped-spring curve, staggered per character.
 *
 * Both trigger once when scrolled into view (or after the site preloader for
 * the hero), and fall back to plain text with prefers-reduced-motion.
 */

export type TextRevealLine = string | { text: string; className?: string }

export interface TextRevealProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Single line of text (ignored when `lines` is set). */
  text?: string
  /** Multiple lines; each renders as its own block. */
  lines?: TextRevealLine[]
  /** Element to render, e.g. "h2", "p", "blockquote". */
  as?: React.ElementType
  /** "roll" (SOLENNE mask roll) or "fade" (spring fade-up). */
  mode?: "roll" | "fade"
  /** Override the animation duration in ms. */
  duration?: number
  /** Override the per-character stagger in ms. */
  stagger?: number
  /** Wait for the splash preloader to finish (hero texts). */
  afterPreloader?: boolean
}

/** Deterministic scattered stagger order, like SOLENNE's shuffled --order. */
function scatter(n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i)
  let seed = 987654321
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = idx[i]
    idx[i] = idx[j]
    idx[j] = tmp
  }
  const rank = new Array<number>(n)
  idx.forEach((original, r) => (rank[original] = r))
  return rank
}

export function TextReveal({
  text,
  lines,
  as = "span",
  mode = "fade",
  duration,
  stagger,
  afterPreloader = false,
  className,
  style,
  ...rest
}: TextRevealProps) {
  const ref = useRef<HTMLElement | null>(null)
  const [active, setActive] = useState(false)

  const lineList: TextRevealLine[] = lines ?? [text ?? ""]
  const plain = lineList.map((l) => (typeof l === "string" ? l : l.text)).join(" ")
  const charCount = Array.from(plain.replace(/\s/g, "")).length
  const orders = useMemo(() => scatter(charCount), [charCount])

  const stag = stagger ?? (mode === "roll" ? 40 : Math.min(44, 1400 / Math.max(1, charCount)))
  const dur = duration ?? (mode === "roll" ? 900 : 333)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let io: IntersectionObserver | null = null
    const start = () => {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActive(true)
              io?.disconnect()
            }
          })
        },
        { threshold: 0.15 }
      )
      io.observe(el)
    }
    if (afterPreloader && document.documentElement.dataset.siteReady !== "true") {
      const onReady = () => start()
      window.addEventListener("mmart:ready", onReady, { once: true })
      return () => {
        window.removeEventListener("mmart:ready", onReady)
        io?.disconnect()
      }
    }
    start()
    return () => io?.disconnect()
  }, [afterPreloader])

  let gi = 0
  const renderLine = (line: TextRevealLine, li: number) => {
    const lineText = typeof line === "string" ? line : line.text
    const lineClass = typeof line === "string" ? undefined : line.className
    const parts = lineText.split(/(\s+)/)
    return (
      <span key={li} className={"tr-line" + (lineClass ? " " + lineClass : "")}>
        {parts.map((part, pi) => {
          if (!part) return null
          if (/^\s+$/.test(part)) return " "
          return (
            <span key={pi} className="tr-word">
              {Array.from(part).map((ch, ci) => {
                const o = orders[gi++] ?? gi
                return mode === "roll" ? (
                  <span key={ci} className="tr-char" style={{ ["--o" as string]: o } as React.CSSProperties}>
                    <span className="tr-item">{ch}</span>
                    <span className="tr-item tr-below" aria-hidden="true">
                      {ch}
                    </span>
                  </span>
                ) : (
                  <span key={ci} className="tr-char-fade" style={{ ["--o" as string]: o } as React.CSSProperties}>
                    {ch}
                  </span>
                )
              })}
            </span>
          )
        })}
      </span>
    )
  }

  return React.createElement(
    as,
    {
      ref,
      className: ["tr-root", mode === "roll" ? "tr-roll" : "tr-fade", className].filter(Boolean).join(" "),
      "data-active": active ? "true" : "false",
      "aria-label": plain,
      style: {
        ["--tr-dur" as string]: `${dur}ms`,
        ["--tr-stag" as string]: `${stag}ms`,
        ...style,
      },
      ...rest,
    },
    <span className="tr-inner" aria-hidden="true">
      {lineList.map(renderLine)}
    </span>
  )
}

export default TextReveal
