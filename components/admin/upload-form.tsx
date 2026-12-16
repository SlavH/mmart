"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { adminT, SECTION_KEYS } from "@/components/admin/admin-i18n"
import type { Language } from "@/lib/translations"

interface UploadFormProps {
  lang: Language
  /** Called once at least one file has been uploaded. */
  onUploaded: () => void
}

const SECTIONS = ["murals", "canvas", "clothing", "other"]

type JobStatus = "queued" | "preparing" | "uploading" | "done" | "error"

interface Job {
  id: string
  file: File
  status: JobStatus
  pct: number
  error?: string
}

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

function xhrUpload(form: FormData, onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/upload")
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve()
      try {
        reject(new Error(JSON.parse(xhr.responseText).error || `Upload failed (${xhr.status})`))
      } catch {
        reject(new Error(`Upload failed (${xhr.status})`))
      }
    }
    xhr.onerror = () => reject(new Error("Network error"))
    xhr.send(form)
  })
}

export function UploadForm({ lang, onUploaded }: UploadFormProps) {
  const [jobs, setJobs] = React.useState<Job[]>([])
  const [section, setSection] = React.useState("murals")
  const [captionEn, setCaptionEn] = React.useState("")
  const [captionHy, setCaptionHy] = React.useState("")
  const [captionRu, setCaptionRu] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const addFiles = (list: FileList | File[]) => {
    const files = Array.from(list).filter((f) => f.type.startsWith("image/"))
    if (!files.length) return
    setJobs((prev) => [
      ...prev,
      ...files.map((file, i) => ({ id: `${Date.now()}-${i}-${file.name}`, file, status: "queued" as JobStatus, pct: 0 })),
    ])
  }

  const patch = (id: string, next: Partial<Job>) =>
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...next } : j)))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const queued = jobs.filter((j) => j.status === "queued" || j.status === "error")
    if (!queued.length || busy) return
    setBusy(true)
    let uploaded = 0
    for (const job of queued) {
      try {
        patch(job.id, { status: "preparing", error: undefined, pct: 0 })
        // WebP at 90% for the gallery, plus the 640 and 960 copies the
        // collages, cards and the murals slider use.
        const main = (await toWebp(job.file, 2000, 0.9)) ?? job.file
        const thumb = await toWebp(job.file, 640, 0.82)
        const thumb960 = await toWebp(job.file, 960, 0.85)
        const form = new FormData()
        form.append("action", "upload")
        form.append("section", section)
        form.append("caption_en", captionEn)
        form.append("caption_hy", captionHy)
        form.append("caption_ru", captionRu)
        form.append("image", main)
        if (thumb) form.append("thumb", thumb)
        if (thumb960) form.append("thumb960", thumb960)
        patch(job.id, { status: "uploading" })
        await xhrUpload(form, (pct) => patch(job.id, { pct }))
        patch(job.id, { status: "done", pct: 100 })
        uploaded++
      } catch (err) {
        patch(job.id, { status: "error", error: err instanceof Error ? err.message : adminT(lang, "failed") })
      }
    }
    setBusy(false)
    if (uploaded) onUploaded()
  }

  const pending = jobs.filter((j) => j.status === "queued" || j.status === "error").length
  const jobLabel = (job: Job) =>
    job.status === "done"
      ? "✓"
      : job.status === "error"
        ? "✕"
        : job.status === "uploading"
          ? job.pct + "%"
          : job.status === "preparing"
            ? adminT(lang, "preparing")
            : adminT(lang, "queued")

  return (
    <form
      onSubmit={handleSubmit}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        addFiles(e.dataTransfer.files)
      }}
      className={
        "space-y-6 rounded-xl border bg-card p-6 transition-colors " +
        (dragging ? "border-[var(--acc)]" : "border-border")
      }
    >
      <h2 className="text-2xl font-normal uppercase tracking-tight">{adminT(lang, "uploadHead")}</h2>

      <div className="space-y-2">
        <label className="text-sm font-medium">{adminT(lang, "section")}</label>
        <Select value={section} onValueChange={setSection}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SECTIONS.map((s) => (
              <SelectItem key={s} value={s}>
                {adminT(lang, SECTION_KEYS[s])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">{adminT(lang, "imagesLabel")}</label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-lg border border-dashed border-border px-4 py-8 text-sm text-muted-foreground transition-colors hover:border-[var(--acc)] hover:text-foreground"
        >
          {adminT(lang, "dropHint")}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files)
            e.target.value = ""
          }}
        />
        {jobs.length > 0 && (
          <ul className="mt-3 space-y-2">
            {jobs.map((job) => (
              <li key={job.id} className="rounded-md border border-border px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate">{job.file.name}</span>
                  <span className="shrink-0 text-muted-foreground">{jobLabel(job)}</span>
                </div>
                {job.status === "uploading" && (
                  <div className="mt-1 h-1 w-full overflow-hidden rounded bg-white/10">
                    <div className="h-full bg-[var(--acc)] transition-[width]" style={{ width: job.pct + "%" }} />
                  </div>
                )}
                {job.error && <p className="mt-1 text-destructive">{job.error}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="space-y-2">
          <label className="text-sm font-medium">{adminT(lang, "captionEn")}</label>
          <Textarea
            value={captionEn}
            onChange={(e) => setCaptionEn(e.target.value)}
            placeholder={adminT(lang, "captionEnPlaceholder")}
            rows={2}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{adminT(lang, "captionHy")}</label>
          <Textarea
            value={captionHy}
            onChange={(e) => setCaptionHy(e.target.value)}
            placeholder={adminT(lang, "captionHyPlaceholder")}
            rows={2}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">{adminT(lang, "captionRu")}</label>
          <Textarea
            value={captionRu}
            onChange={(e) => setCaptionRu(e.target.value)}
            placeholder={adminT(lang, "captionRuPlaceholder")}
            rows={2}
          />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={busy || !pending}>
        {busy
          ? adminT(lang, "uploadingEllipsis")
          : pending
            ? adminT(lang, "uploadButton") + ` (${pending})`
            : adminT(lang, "uploadButton")}
      </Button>
    </form>
  )
}
