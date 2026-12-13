"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { t } from "@/lib/translations"

interface OtherImage {
  file: string
  caption?: string
  date?: string
  likes?: number
  w?: number
  h?: number
  category?: string
}

interface MasonryGalleryProps {
  images: OtherImage[]
  lang: "en" | "hy" | "ru"
}

const cells = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-2",
]

export function MasonryGallery({ images, lang }: MasonryGalleryProps) {
  const others = images
    .sort((a, b) => (b.likes || 0) - (a.likes || 0))
    .slice(0, 30)

  return (
    <section id="other" className="relative py-20 md:py-32 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="flex-1 min-w-0">
            <h2 className="text-5xl md:text-7xl font-normal tracking-tight uppercase mb-4">
              {t("other.head", lang)}
          </h2>
        </div>

        <div className="w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {others.map((img, i) => {
              const cell = cells[i % cells.length]
              return (
                <div
                  key={img.file}
                  className={cn(
                    "relative overflow-hidden rounded-lg border border-border bg-secondary",
                    cell
                  )}
                >
                  <img
                    src={`/Images/${img.file}`}
                    alt={img.caption || ""}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {img.caption && (
                    <div className="absolute bottom-2 left-2 right-2 p-2 bg-background/80 backdrop-blur text-sm">
                      {img.caption}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
    </section>
  )
}
