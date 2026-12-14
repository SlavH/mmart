"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { imgSrc } from "@/lib/images"

interface CatalogImage {
  id: string
  file: string
  category: string
  caption?: string
  caption_hy?: string
  date?: string
}

interface ImageListProps {
  lang: "en" | "hy" | "ru"
  onDelete: (id: string) => Promise<void>
  /** Bump to reload the library (e.g. after an upload). */
  refreshKey?: number
}

const SECTION_LABELS: Record<string, Record<string, string>> = {
  en: { murals: "Murals", canvas: "Canvas", clothing: "Clothing", other: "Other" },
  hy: { murals: "Կirchev", canvas: "Կանվաս", clothing: "Հագուստ", other: "Այլ" },
  ru: { murals: "Мюралы", canvas: "Холсты", clothing: "Одежда", other: "Другое" },
}

export function ImageList({ lang, onDelete, refreshKey = 0 }: ImageListProps) {
  const [images, setImages] = React.useState<CatalogImage[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    loadImages()
  }, [refreshKey])

  async function loadImages() {
    try {
      const res = await fetch("/api/images", { cache: "no-store" })
      const data = (await res.json()) as CatalogImage[]
      setImages(data)
    } catch {
      setImages([])
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this image?")) return
    try {
      await onDelete(id)
      await loadImages()
    } catch {
      alert("Delete failed.")
    }
  }

  if (loading) return <p className="text-muted-foreground">Loading…</p>

  if (images.length === 0) {
    return <p className="text-muted-foreground">No images yet.</p>
  }

  const bySection: Record<string, CatalogImage[]> = {}
  images.forEach((img) => {
    if (!bySection[img.category]) bySection[img.category] = []
    bySection[img.category].push(img)
  })

  const sectionOrder = ["murals", "canvas", "clothing", "other"]

  return (
    <div className="p-6 rounded-lg border border-border bg-card">
      <h2 className="text-2xl font-normal tracking-tight uppercase mb-6">
        Image library
      </h2>
      <div className="space-y-8">
        {sectionOrder.map((sec) => {
          const items = bySection[sec] || []
          if (items.length === 0) return null
          const label =
            SECTION_LABELS[lang]?.[sec] ||
            sec.charAt(0).toUpperCase() + sec.slice(1)
          return (
            <div key={sec} className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-accent">
                {label}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {items.map((img) => (
                  <div
                    key={img.id}
                    className="relative group rounded-lg border border-border bg-secondary overflow-hidden"
                  >
                    <img
                      src={imgSrc(img.file)}
                      alt=""
                      className="w-full h-32 object-cover"
                      loading="lazy"
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-background/90 to-transparent">
                      <p className="text-xs text-muted-foreground truncate">
                        {img.file}
                      </p>
                    </div>
                    <Button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleDelete(img.id)
                      }}
                      size="sm"
                      variant="destructive"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
                    >
                      Delete
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-4">
        {images.length} image(s) in library.
      </p>
    </div>
  )
}
