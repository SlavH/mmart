"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { t } from "@/lib/translations"

interface CanvasImage {
  file: string
  caption?: string
  date?: string
  likes?: number
  w?: number
  h?: number
  category?: string
}

interface CanvasGalleryProps {
  images: CanvasImage[]
  lang: "en" | "hy" | "ru"
}

export function CanvasGallery({ images, lang }: CanvasGalleryProps) {
  const port = images
    .filter((i) => (i.w || 0) / (i.h || 1) < 0.86)
    .sort((a, b) => (b.likes || 0) - (a.likes || 0))
    .slice(0, 16)

  // Deduplicate by file path
  const seen = new Set<string>()
  const uniquePort = port.filter((img) => {
    if (seen.has(img.file)) return false
    seen.add(img.file)
    return true
  })

  return (
    <section id="canvas" className="relative">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 min-w-0">
          <h2 className="text-5xl md:text-7xl font-normal tracking-tight uppercase mb-4">
            {t("canvas.head", lang)}
          </h2>
          <p className="text-muted-foreground mb-6 text-sm">
            {t("canvas.more", lang).replace("{count}", String(port.length))}
          </p>
        </div>

        <div className="w-full space-y-12">
          {uniquePort.map((img, i) => {
            const align = i % 2 === 0 ? "left" : "right"
            return (
              <div
                key={img.file}
                className={cn(
                  "grid grid-cols-12 gap-8 items-center",
                  align === "left"
                    ? "lg:grid-cols-12 lg:items-start"
                    : "lg:grid-cols-12 lg:items-start"
                )}
              >
                <div
                  className={cn(
                    "col-span-12 lg:col-span-5",
                    align === "left" ? "lg:order-1 lg:pr-4" : "lg:order-2 lg:pl-4"
                  )}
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
                <div
                  className={cn(
                    "col-span-12 lg:col-span-7 flex flex-col justify-center",
                    align === "left" ? "lg:order-2 lg:pl-4" : "lg:order-1 lg:pr-4"
                  )}
                >
                  <h3 className="text-xl font-normal uppercase mb-2 tracking-tight">
                    {img.caption || img.file}
                  </h3>
                  {img.date && (
                    <p className="text-xs text-muted-foreground">{img.date}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
