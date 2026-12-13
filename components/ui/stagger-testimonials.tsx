"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

const SQRT_5000 = Math.sqrt(5000)

export interface StaggerTestimonialItem {
  /** The body text shown as the card quote (optional when an image is given). */
  testimonial?: string
  /** The attribution line under the quote. */
  by?: string
  /** Optional artwork image filling the card (no people portraits). */
  image?: string
}

interface StaggerTestimonialsProps {
  items: StaggerTestimonialItem[]
  /** Autoplay interval in ms (default 7000). */
  autoplayMs?: number
  className?: string
}

const TestimonialCard: React.FC<{
  item: StaggerTestimonialItem
  isActive: boolean
  onClick: () => void
  cardRef: (el: HTMLDivElement | null) => void
}> = ({ item, isActive, onClick, cardRef }) => {
  return (
    <div
      ref={cardRef}
      onClick={onClick}
      className={cn(
        "relative shrink-0 cursor-pointer snap-center overflow-hidden border-2 transition-all duration-500 ease-in-out",
        "h-[290px] w-[290px] sm:h-[330px] sm:w-[330px] lg:h-[365px] lg:w-[365px]",
        item.image ? "p-0" : "p-8",
        isActive
          ? "z-10 bg-primary text-primary-foreground border-primary"
          : "z-0 bg-card text-card-foreground border-border hover:border-primary/50 opacity-90 scale-[0.94] hover:scale-[0.96]"
      )}
      style={{
        clipPath: `polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)`,
        boxShadow: isActive ? "8px 8px 0px 4px hsl(var(--border))" : "0px 0px 0px 0px transparent",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute z-20 block origin-top-right rotate-45 bg-border"
        style={{ right: -2, top: 48, width: SQRT_5000, height: 2 }}
      />

      {item.image ? (
        <>
          <img
            src={item.image}
            alt={item.by || item.testimonial || "artwork"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-opacity duration-500",
              isActive ? "opacity-100" : "opacity-80"
            )}
            loading="lazy"
          />
          {(item.by || item.testimonial) && (
            <p
              className={cn(
                "absolute bottom-8 left-8 right-8 z-10 m-0 line-clamp-2 text-sm italic",
                isActive ? "text-primary-foreground" : "text-muted-foreground"
              )}
              style={{ textShadow: "0 1px 6px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)" }}
            >
              {item.by || item.testimonial}
            </p>
          )}
        </>
      ) : (
        <>
          <h3
            className={cn(
              "text-base sm:text-xl font-medium",
              isActive ? "text-primary-foreground" : "text-foreground"
            )}
          >
            &ldquo;{item.testimonial}&rdquo;
          </h3>
          <p
            className={cn(
              "absolute bottom-8 left-8 right-8 mt-2 text-sm italic",
              isActive ? "text-primary-foreground/80" : "text-muted-foreground"
            )}
          >
            - {item.by}
          </p>
        </>
      )}
    </div>
  )
}

/**
 * A horizontally scrollable row of staggered cards with no controls: the
 * active card is highlighted, clicking any other card makes it active, and
 * the active card advances automatically every `autoplayMs` (7s by default).
 * Cards can be text-only or show an artwork image.
 */
export const StaggerTestimonials: React.FC<StaggerTestimonialsProps> = ({
  items,
  autoplayMs = 7000,
  className,
}) => {
  const [active, setActive] = useState(0)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Bring the active card to the middle of the scroller.
  const scrollToCard = useCallback((index: number) => {
    const el = cardRefs.current[index]
    const scroller = scrollerRef.current
    if (!el || !scroller) return
    const target = el.offsetLeft - (scroller.clientWidth - el.clientWidth) / 2
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    scroller.scrollTo({ left: target, behavior: reduced ? "auto" : "smooth" })
  }, [])

  const startAutoplay = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (items.length < 2) return
    timerRef.current = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length)
    }, autoplayMs)
  }, [autoplayMs, items.length])

  // Autoplay every 7 seconds.
  useEffect(() => {
    startAutoplay()
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [startAutoplay])

  // Keep the active card centered, including on autoplay.
  useEffect(() => {
    scrollToCard(active)
  }, [active, scrollToCard])

  // Clicking a non-active card makes it active (and restarts the timer).
  const handleCardClick = (index: number) => {
    if (index === active) return
    setActive(index)
    startAutoplay()
  }

  return (
    <div className={cn("relative w-full overflow-hidden bg-muted/30 py-8", className)}>
      <div
        ref={scrollerRef}
        className="flex snap-x snap-mandatory items-center gap-6 overflow-x-auto px-[12vw] pb-6 pt-4 sm:px-[30vw] lg:px-[36vw]"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item, index) => (
          <TestimonialCard
            key={index}
            item={item}
            isActive={index === active}
            onClick={() => handleCardClick(index)}
            cardRef={(el) => {
              cardRefs.current[index] = el
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default StaggerTestimonials
