"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { imgVariant } from "@/lib/images"
import { adminT, SECTION_KEYS } from "@/components/admin/admin-i18n"
import type { Language } from "@/lib/translations"

interface CatalogImage {
  id: string
  file: string
  category: string
  caption?: string
  caption_hy?: string
  date?: string
}

interface ImageListProps {
  lang: Language
  /** Bump to reload the library (e.g. after an upload). */
  refreshKey?: number
}

const SECTIONS = ["murals", "canvas", "clothing", "other"]

export function ImageList({ lang, refreshKey = 0 }: ImageListProps) {
  const [images, setImages] = React.useState<CatalogImage[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [section, setSection] = React.useState("all")
  const [newest, setNewest] = React.useState(false)
  const [visible, setVisible] = React.useState(60)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [editing, setEditing] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState({ caption: "", caption_hy: "", category: "murals" })
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/images", { cache: "no-store" })
      setImages((await res.json()) as CatalogImage[])
    } catch {
      setImages([])
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load, refreshKey])

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    let out = images.filter(
      (i) =>
        (section === "all" || i.category === section) &&
        (!q ||
          i.file.toLowerCase().includes(q) ||
          (i.caption || "").toLowerCase().includes(q) ||
          (i.caption_hy || "").toLowerCase().includes(q))
    )
    if (newest) out = [...out].sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    return out
  }, [images, search, section, newest])

  const shown = filtered.slice(0, visible)
  const groups: Record<string, CatalogImage[]> = {}
  shown.forEach((img) => {
    if (!groups[img.category]) groups[img.category] = []
    groups[img.category].push(img)
  })

  const mutate = async (fn: () => Promise<Response>) => {
    setBusy(true)
    try {
      const res = await fn()
      const data = await res.json().catch(() => ({}))
      if (!data.ok) alert(data.error || adminT(lang, "nothingHappened"))
    } catch {
      alert(adminT(lang, "nothingHappened"))
    } finally {
      setBusy(false)
      await load()
    }
  }

  const remove = (ids: string[]) => {
    if (!ids.length) return
    const msg =
      ids.length > 1
        ? adminT(lang, "confirmMany", { n: ids.length })
        : adminT(lang, "confirmOne")
    if (!confirm(msg)) return
    setSelected(new Set())
    mutate(() => fetch(`/api/upload?ids=${encodeURIComponent(ids.join(","))}`, { method: "DELETE" }))
  }

  const move = (id: string, reorder: "up" | "down") =>
    mutate(() =>
      fetch("/api/upload", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, reorder }),
      })
    )

  const startEdit = (img: CatalogImage) => {
    setEditing(img.id)
    setDraft({ caption: img.caption || "", caption_hy: img.caption_hy || "", category: img.category })
  }

  const save = () => {
    if (!editing) return
    mutate(() =>
      fetch("/api/upload", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing, ...draft }),
      })
    )
    setEditing(null)
  }

  const toggleSelected = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="mb-4 text-2xl font-normal uppercase tracking-tight">{adminT(lang, "libraryHead")}</h2>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Input
          placeholder={adminT(lang, "search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-[220px]"
        />
        <div className="flex flex-wrap gap-1">
          {["all", ...SECTIONS].map((s) => (
            <button
              key={s}
              onClick={() => setSection(s)}
              className={
                "rounded-full px-3 py-1 text-xs uppercase tracking-wide transition-colors " +
                (section === s
                  ? "bg-[var(--acc)] text-black"
                  : "border border-border text-muted-foreground hover:text-foreground")
              }
            >
              {s === "all" ? adminT(lang, "all") : adminT(lang, SECTION_KEYS[s])}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={newest} onChange={(e) => setNewest(e.target.checked)} />
          {adminT(lang, "newestFirst")}
        </label>
        {selected.size > 0 && (
          <Button variant="destructive" size="sm" onClick={() => remove(Array.from(selected))} disabled={busy}>
            {adminT(lang, "remove")} ({selected.size})
          </Button>
        )}
      </div>

      {loading ? (
        <p className="text-muted-foreground">{adminT(lang, "loading")}</p>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground">{adminT(lang, "noMatches")}</p>
      ) : (
        <div className="space-y-8">
          {SECTIONS.filter((s) => groups[s]?.length).map((sec) => (
            <div key={sec} className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--acc)]">
                {adminT(lang, SECTION_KEYS[sec])}
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {groups[sec].map((img) => (
                  <div key={img.id} className="relative rounded-lg border border-border bg-secondary">
                    <label className="absolute left-2 top-2 z-10 flex size-6 items-center justify-center rounded bg-background/80">
                      <input
                        type="checkbox"
                        aria-label={adminT(lang, "selectImage", { f: img.file })}
                        checked={selected.has(img.id)}
                        onChange={() => toggleSelected(img.id)}
                      />
                    </label>
                    <img
                      src={imgVariant(img.file, 640)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-32 w-full rounded-t-lg object-cover"
                    />
                    <div className="space-y-1 p-2">
                      <p className="truncate text-[11px] text-muted-foreground" title={img.file}>
                        {img.file}
                      </p>
                      {img.caption && <p className="truncate text-xs">EN · {img.caption}</p>}
                      {img.caption_hy && <p className="truncate text-xs">HY · {img.caption_hy}</p>}
                      <div className="flex flex-wrap gap-1 pt-1">
                        <Button size="sm" variant="outline" onClick={() => startEdit(img)} disabled={busy}>
                          {adminT(lang, "edit")}
                        </Button>
                        <Button size="sm" variant="outline" aria-label={adminT(lang, "moveUp")} onClick={() => move(img.id, "up")} disabled={busy}>
                          ↑
                        </Button>
                        <Button size="sm" variant="outline" aria-label={adminT(lang, "moveDown")} onClick={() => move(img.id, "down")} disabled={busy}>
                          ↓
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => remove([img.id])} disabled={busy}>
                          {adminT(lang, "remove")}
                        </Button>
                      </div>
                      {editing === img.id && (
                        <div className="space-y-2 pt-2">
                          <Textarea
                            rows={2}
                            placeholder={adminT(lang, "captionEn")}
                            value={draft.caption}
                            onChange={(e) => setDraft((d) => ({ ...d, caption: e.target.value }))}
                          />
                          <Textarea
                            rows={2}
                            placeholder={adminT(lang, "captionHy")}
                            value={draft.caption_hy}
                            onChange={(e) => setDraft((d) => ({ ...d, caption_hy: e.target.value }))}
                          />
                          <select
                            value={draft.category}
                            onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                            className="w-full rounded-md border border-border bg-background px-2 py-1.5 text-sm"
                          >
                            {SECTIONS.map((s) => (
                              <option key={s} value={s}>
                                {adminT(lang, SECTION_KEYS[s])}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={save} disabled={busy}>
                              {adminT(lang, "save")}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                              {adminT(lang, "cancel")}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {filtered.length > shown.length && (
            <Button variant="outline" onClick={() => setVisible((v) => v + 60)}>
              {adminT(lang, "showMore", { n: filtered.length - shown.length })}
            </Button>
          )}
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        {filtered.length} / {images.length}
      </p>
    </div>
  )
}
