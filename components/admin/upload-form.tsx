"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import {
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface UploadFormProps {
  lang: "en" | "hy" | "ru"
  onUpload: (
    file: File,
    thumb: File | null,
    section: string,
    captionEn: string,
    captionHy: string
  ) => Promise<void>
}

const SECTIONS = [
  { value: "murals", label: "Murals" },
  { value: "canvas", label: "Canvas" },
  { value: "clothing", label: "Clothing" },
  { value: "other", label: "Other" },
]

/** Re-encodes an image as WebP, scaled down to maxWidth. */
async function toWebp(file: File, maxWidth: number, quality: number): Promise<File | null> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => resolve(null)
      i.src = url
    })
    if (!img) return null
    const scale = Math.min(1, maxWidth / img.naturalWidth)
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality))
    if (!blob) return null
    return new File([blob], "image.webp", { type: "image/webp" })
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function UploadForm({ lang, onUpload }: UploadFormProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [section, setSection] = React.useState("murals")
  const [captionEn, setCaptionEn] = React.useState("")
  const [captionHy, setCaptionHy] = React.useState("")
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null
    setFile(f)
    if (f) {
      setPreviewUrl(URL.createObjectURL(f))
    } else {
      setPreviewUrl(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setStatus("Please select an image.")
      return
    }
    setSubmitting(true)
    setStatus("Preparing…")
    try {
      // WebP at 90% for the gallery, plus a 640px copy the small collages use.
      const main = (await toWebp(file, 2000, 0.9)) ?? file
      const thumb = await toWebp(file, 640, 0.82)
      setStatus("Uploading…")
      await onUpload(main, thumb, section, captionEn, captionHy)
      setStatus("Uploaded successfully.")
      setFile(null)
      setPreviewUrl(null)
      setCaptionEn("")
      setCaptionHy("")
      // Revoke preview URL
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    } catch {
      setStatus("Upload failed.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 rounded-lg border border-border bg-card">
      <h2 className="text-2xl font-normal tracking-tight uppercase">
        Upload new work
      </h2>

      <div className="space-y-2">
        <label className="text-sm font-medium">Section</label>
        <Select
          value={section}
          onValueChange={setSection}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SECTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Image (WebP, JPG, PNG)</label>
        <input
          type="file"
          accept="image/*"
          required
          onChange={handleFileChange}
          className="block w-full text-sm text-muted-foreground"
        />
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Preview"
            className="mt-4 max-w-[200px] max-h-[200px] rounded-lg border border-border"
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">Caption (English)</label>
          <Textarea
            value={captionEn}
            onChange={(e) => setCaptionEn(e.target.value)}
            placeholder="e.g. 60x45 oil canvas — $200"
            rows={2}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Caption (Հայերեն)</label>
          <Textarea
            value={captionHy}
            onChange={(e) => setCaptionHy(e.target.value)}
            placeholder="Որոշակի հայերեն նկարագրություն"
            rows={2}
          />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? "Uploading…" : "Upload to section"}
      </Button>

      {status && <p className="text-sm">{status}</p>}
    </form>
  )
}
