"use client"

import * as React from "react"
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"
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
  caption_ru?: string
  date?: string
}

interface ImageListProps {
  lang: Language
  /** Bump to reload the library (e.g. after an upload). */
  refreshKey?: number
}

const SECTIONS = ["murals", "canvas", "clothing", "other"]

/** True on phone-sized screens (the one-column row layout). */
function useIsMobile() {
  const [mobile, setMobile] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)")
    const update = () => setMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  return mobile
}

/**
 * A sortable wrapper: drag & drop on desktop (via the handle), plain
 * container on mobile where the row layout uses the arrow buttons instead.
 */
function SortableCard({
  id,
  disabled,
  children,
}: {
  id: string
  disabled: boolean
  children: (handle: React.ReactNode) => React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
  })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 20 : undefined,
  }
  const handle = disabled ? null : (
    <button
      type="button"
      {...attributes}
      {...listeners}
      className="absolute right-2 top-2 z-10 cursor-grab touch-none rounded bg-background/80 p-1 text-muted-foreground transition-colors hover:text-foreground active:cursor-grabbing"
      aria-label="Drag to reorder"
    >
      <GripVertical className="h-4 w-4" />
    </button>
  )
  return (
    <div ref={setNodeRef} style={style}>
      {children(handle)}
    </div>
  )
}

export function ImageList({ lang, refreshKey = 0 }: ImageListProps) {
  const [images, setImages] = React.useState<CatalogImage[]>([])
  const [loading, setLoading] = React.useState(true)
  const [search, setSearch] = React.useState("")
  const [section, setSection] = React.useState("all")
  const [newest, setNewest] = React.useState(false)
  const [visible, setVisible] = React.useState(60)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [editing, setEditing] = React.useState<string | null>(null)
  const [draft, setDraft] = React.useState({ caption: "", caption_hy: "", caption_ru: "", category: "murals" })
  const [busy, setBusy] = React.useState(false)
  // Staged manual reordering: moves are applied locally and only persisted
  // on Save; Cancel restores this snapshot.
  const [snapshot, setSnapshot] = React.useState<CatalogImage[] | null>(null)
  const [staged, setStaged] = React.useState<Set<string>>(new Set())
  const mobile = useIsMobile()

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
          (i.caption_hy || "").toLowerCase().includes(q) ||
          (i.caption_ru || "").toLowerCase().includes(q))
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

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // FLIP: capture card positions, then let the survivors glide to their new
  // spots after a local reorder/deletion (no full container reload).
  const captureRects = () => {
    const map = new Map<string, DOMRect>()
    document.querySelectorAll<HTMLElement>("[data-card-id]").forEach((el) => {
      if (el.dataset.cardId) map.set(el.dataset.cardId, el.getBoundingClientRect())
    })
    return map
  }
  const playFlip = (before: Map<string, DOMRect>) => {
    requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>("[data-card-id]").forEach((el) => {
        const b = el.dataset.cardId ? before.get(el.dataset.cardId) : undefined
        if (!b) return
        const a = el.getBoundingClientRect()
        const dx = b.left - a.left
        const dy = b.top - a.top
        if (!dx && !dy) return
        el.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
          { duration: 280, easing: "cubic-bezier(.2,.8,.3,1)" }
        )
      })
    })
  }

  /** Moves a card one slot within its section locally; persisted on Save. */
  const move = (id: string, dir: "up" | "down") => {
    if (busy) return
    const before = captureRects()
    setSnapshot((s) => s ?? images)
    setImages((prev) => {
      const idx = prev.findIndex((i) => i.id === id)
      if (idx < 0) return prev
      const cat = prev[idx].category
      let j = idx + (dir === "up" ? -1 : 1)
      while (j >= 0 && j < prev.length && prev[j].category !== cat) j += dir === "up" ? -1 : 1
      if (j < 0 || j >= prev.length) return prev
      const next = [...prev]
      ;[next[idx], next[j]] = [next[j], next[idx]]
      return next
    })
    setStaged((prev) => new Set(prev).add(id))
    playFlip(before)
  }

  /** Drag & drop: reorder the dragged work within its own section. */
  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const cat = images.find((i) => i.id === active.id)?.category
    if (!cat) return
    setSnapshot((s) => s ?? images)
    setImages((prev) => {
      // Positions of this section in the full catalog order.
      const positions = prev
        .map((it, idx) => ({ it, idx }))
        .filter((x) => x.it.category === cat)
        .map((x) => x.idx)
      const ids = positions.map((idx) => prev[idx].id)
      const from = ids.indexOf(String(active.id))
      const to = ids.indexOf(String(over.id))
      if (from < 0 || to < 0) return prev
      const reordered = arrayMove(ids, from, to)
      const byId = new Map(prev.map((i) => [i.id, i]))
      const next = [...prev]
      positions.forEach((pos, k) => {
        next[pos] = byId.get(reordered[k]) as CatalogImage
      })
      return next
    })
    setStaged((prev) => new Set(prev).add(String(active.id)))
  }

  const cancelOrder = () => {
    if (!snapshot) return
    const before = captureRects()
    setImages(snapshot)
    setSnapshot(null)
    setStaged(new Set())
    playFlip(before)
  }

  /** Persists the staged order, one request per affected section. */
  const saveOrder = async () => {
    if (!staged.size) return
    const cats = Array.from(new Set(images.filter((i) => staged.has(i.id)).map((i) => i.category)))
    setBusy(true)
    try {
      for (const cat of cats) {
        const ids = images.filter((i) => i.category === cat).map((i) => i.id)
        const res = await fetch("/api/upload", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: cat, ids }),
        })
        const data = await res.json().catch(() => ({}))
        if (!data.ok) {
          alert(data.error || adminT(lang, "nothingHappened"))
          return
        }
      }
      setSnapshot(null)
      setStaged(new Set())
    } catch {
      alert(adminT(lang, "nothingHappened"))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (ids: string[]) => {
    if (!ids.length) return
    const msg =
      ids.length > 1
        ? adminT(lang, "confirmMany", { n: ids.length })
        : adminT(lang, "confirmOne")
    if (!confirm(msg)) return
    const before = captureRects()
    setSelected(new Set())
    setStaged((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => next.delete(id))
      return next
    })
    setSnapshot((s) => (s ? s.filter((i) => !ids.includes(i.id)) : s))
    setImages((prev) => prev.filter((i) => !ids.includes(i.id)))
    playFlip(before)
    setBusy(true)
    try {
      const res = await fetch(`/api/upload?ids=${encodeURIComponent(ids.join(","))}`, { method: "DELETE" })
      const data = await res.json().catch(() => ({}))
      if (!data.ok) {
        alert(data.error || adminT(lang, "nothingHappened"))
        await load()
      }
    } catch {
      alert(adminT(lang, "nothingHappened"))
      await load()
    } finally {
      setBusy(false)
    }
  }

  const startEdit = (img: CatalogImage) => {
    setEditing(img.id)
    setDraft({ caption: img.caption || "", caption_hy: img.caption_hy || "", caption_ru: img.caption_ru || "", category: img.category })
  }

  const save = async () => {
    if (!editing) return
    const id = editing
    const patch = { ...draft }
    setBusy(true)
    try {
      const res = await fetch("/api/upload", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      })
      const data = await res.json().catch(() => ({}))
      if (!data.ok) {
        alert(data.error || adminT(lang, "nothingHappened"))
        return
      }
      // Update in place instead of reloading the whole library.
      setImages((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)))
      setEditing(null)
    } catch {
      alert(adminT(lang, "nothingHappened"))
    } finally {
      setBusy(false)
    }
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
        {staged.size > 0 && (
          <div className="flex items-center gap-2 rounded-full border border-[var(--acc)] px-3 py-1">
            <span className="text-xs text-muted-foreground">
              {adminT(lang, "moved")} ({staged.size})
            </span>
            <Button size="sm" onClick={saveOrder} disabled={busy}>
              {adminT(lang, "save")}
            </Button>
            <Button size="sm" variant="ghost" onClick={cancelOrder} disabled={busy}>
              {adminT(lang, "cancel")}
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-muted-foreground">{adminT(lang, "loading")}</p>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground">{adminT(lang, "noMatches")}</p>
      ) : (
        <div className="space-y-8">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            {SECTIONS.filter((s) => groups[s]?.length).map((sec) => (
              <div key={sec} className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--acc)]">
                  {adminT(lang, SECTION_KEYS[sec])}
                </h3>
                <SortableContext items={groups[sec].map((i) => i.id)} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                    {groups[sec].map((img) => (
                      <SortableCard key={img.id} id={img.id} disabled={mobile}>
                        {(handle) => (
                          <div
                            data-card-id={img.id}
                            className={
                              "relative flex items-center gap-3 rounded-lg border bg-secondary p-2 sm:block sm:p-0 " +
                              (staged.has(img.id) ? "border-[var(--acc)]" : "border-border")
                            }
                          >
                            <label className="absolute left-2 top-2 z-10 flex size-6 items-center justify-center rounded bg-background/80">
                              <input
                                type="checkbox"
                                aria-label={adminT(lang, "selectImage", { f: img.file })}
                                checked={selected.has(img.id)}
                                onChange={() => toggleSelected(img.id)}
                              />
                            </label>
                            {handle}
                            <img
                              src={imgVariant(img.file, 640)}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="h-20 w-20 shrink-0 rounded object-cover sm:h-32 sm:w-full sm:rounded-b-none sm:rounded-t-lg"
                            />
                            <div className="min-w-0 flex-1 space-y-1 sm:p-2">
                              <p className="truncate text-[11px] text-muted-foreground" title={img.file}>
                                {img.file}
                              </p>
                              {img.caption && <p className="truncate text-xs">EN · {img.caption}</p>}
                              {img.caption_hy && <p className="truncate text-xs">HY · {img.caption_hy}</p>}
                              {img.caption_ru && <p className="truncate text-xs">RU · {img.caption_ru}</p>}
                              <div className="flex flex-wrap gap-1 pt-1">
                                <Button size="sm" variant="outline" onClick={() => startEdit(img)} disabled={busy}>
                                  {adminT(lang, "edit")}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-9 w-9 sm:h-8 sm:w-auto"
                                  aria-label={adminT(lang, "moveUp")}
                                  onClick={() => move(img.id, "up")}
                                  disabled={busy}
                                >
                                  ↑
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-9 w-9 sm:h-8 sm:w-auto"
                                  aria-label={adminT(lang, "moveDown")}
                                  onClick={() => move(img.id, "down")}
                                  disabled={busy}
                                >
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
                                  <Textarea
                                    rows={2}
                                    placeholder={adminT(lang, "captionRu")}
                                    value={draft.caption_ru}
                                    onChange={(e) => setDraft((d) => ({ ...d, caption_ru: e.target.value }))}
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
                        )}
                      </SortableCard>
                    ))}
                  </div>
                </SortableContext>
              </div>
            ))}
          </DndContext>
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
