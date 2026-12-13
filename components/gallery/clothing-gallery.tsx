"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { t } from "@/lib/translations"

interface ClothingImage {
  file: string
  caption?: string
  date?: string
  likes?: number
  w?: number
  h?: number
  category?: string
}

interface ClothingGalleryProps {
  images: ClothingImage[]
  lang: "en" | "hy" | "ru"
}

export function ClothingGallery({ images, lang }: ClothingGalleryProps) {
  const [currentIdx, setCurrentIdx] = React.useState(0)
  const trackRef = React.useRef<HTMLDivElement>(null)

  const visibleDesktop = 2
  const visibleMobile = 1

  const next = () => {
    setCurrentIdx((prev) => Math.min(prev + 1, images.length - visibleDesktop))
  }
  const prev = () => {
    setCurrentIdx((prev) => Math.max(prev - 1, 0))
  }

  const maxIdx = Math.max(0, images.length - visibleDesktop)

  return (
    <section id="clothing" className="relative py-20 md:py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 min-w-0">
          <h2 className="text-5xl md:text-7xl font-normal tracking-tight uppercase mb-4">
            {t("clothing.head", lang)}
          </h2>
          <p className="text-muted-foreground mb-6 text-sm">
            {t("clothing.more", lang).replace("{count}", String(images.length))}
          </p>
        </div>

        <div className="w-full">
          <div className="relative">
            <div
              ref={trackRef}
              className="flex gap-4 overflow-x-hidden"
              style={{ transform: `translateX(-${currentIdx * 50}%)` }}
            >
              {images.map((img, idx) => (
                <div
                  key={img.file}
                  className="shrink-0 w-full lg:w-1/2"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-secondary">
                    <img
                      src={`/Images/${img.file}`}
                      alt={img.caption || ""}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={prev}
              disabled={currentIdx === 0}
              className="absolute left-0 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center disabled:opacity-0 disabled:pointer-events-none hover:bg-accent transition-colors z-10"
              aria-label="Previous"
            >
              ‹
            </button>
            <button
              onClick={next}
              disabled={currentIdx >= maxIdx}
              className="absolute right-0 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center disabled:opacity-0 disabled:pointer-events-none hover:bg-accent transition-colors z-10"
              aria-label="Next"
            >
              ›
            </button>
          </div>
          <div className="flex justify-center gap-2 mt-4">
            {images.length > 0 &&
              Array.from({ length: Math.ceil(images.length / visibleDesktop) }).map(
                (_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentIdx(i * visibleDesktop)}
                    className={cn(
                      "h-2 w-6 rounded-full transition-colors",
                      currentIdx === i * visibleDesktop
                        ? "bg-accent"
                        : "bg-border/50 hover:bg-border"
                    )}
                  />
                )
              )}
          </div>
        </div>
      </div>
    </div>
    </section>
  )
}
