"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { t } from "@/lib/translations"

interface MuralImage {
  file: string
  caption?: string
  date?: string
  likes?: number
  w?: number
  h?: number
  category?: string
}

interface MuralGalleryProps {
  images: MuralImage[]
  lang: "en" | "hy" | "ru"
}

export function MuralGallery({ images, lang }: MuralGalleryProps) {
  const [heroIdx, setHeroIdx] = React.useState(0)
  const trackRef = React.useRef<HTMLDivElement>(null)

  const port = images.filter((i) => (i.w || 0) / (i.h || 1) < 0.86)
  const featured = port[0]
  const strip = port.slice(1, 11)

  const scrollStrip = (dir: "prev" | "next") => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({
      left: dir === "next" ? el.clientWidth * 0.85 : -el.clientWidth * 0.85,
      behavior: "smooth",
    })
  }

  return (
    <section id="murals" className="relative py-20 md:py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 min-w-0">
            <h2 className="text-5xl md:text-7xl font-normal tracking-tight uppercase mb-4">
              {t("murals.head", lang)}
            </h2>
            <p className="text-muted-foreground mb-6 text-sm">
              {t("murals.more", lang).replace("{count}", String(port.length))}
            </p>
            {featured && (
              <div className="relative aspect-[2/3] overflow-hidden rounded-lg border border-border bg-secondary">
                <img
                  src={`/Images/${featured.file}`}
                  alt={featured.caption || ""}
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
            )}
          </div>

          <div className="w-full lg:w-80">
            <div className="relative">
              <div
                ref={trackRef}
                className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide"
              >
                {strip.map((img, idx) => (
                  <div
                    key={img.file}
                    className={cn(
                      "shrink-0 cursor-pointer rounded-lg border border-transparent p-1 transition-all",
                      heroIdx === idx + 1
                        ? "border-accent bg-accent/20"
                        : "border-transparent hover:border-border/50"
                    )}
                    onClick={() => setHeroIdx(idx + 1)}
                  >
                    <img
                      src={`/Images/${img.file}`}
                      alt={img.caption || ""}
                      className="w-20 h-28 object-cover rounded-md"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={() => scrollStrip("prev")}
                className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-background border border-border flex items-center justify-center hover:bg-accent transition-colors z-10"
                aria-label="Previous"
              >
                ‹
              </button>
              <button
                onClick={() => scrollStrip("next")}
                className="absolute right-0 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-background border border-border flex items-center justify-center hover:bg-accent transition-colors z-10"
                aria-label="Next"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
