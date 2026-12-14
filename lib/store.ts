/**
 * Unified catalog + image storage.
 *
 * Provider priority:
 *   1. Supabase (SUPABASE_SERVICE_ROLE_KEY + NEXT_PUBLIC_SUPABASE_URL)
 *   2. Vercel KV / Blob (legacy deployment)
 *   3. Local data/images.json (read-only, development)
 */

import { createClient, SupabaseClient } from "@supabase/supabase-js"
import fs from "fs"
import path from "path"
import { appendCatalogEntry as kvAppend, getCatalog as kvGet, removeCatalogEntry as kvRemove } from "@/lib/kv"

export interface CatalogEntry {
  id: string
  file: string
  category: string
  caption: string
  caption_hy: string
  caption_ru?: string
  date: string
  likes: number
  w: number
  h: number
  sort?: number
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
export const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "images"
export const supabaseConfigured = Boolean(SUPABASE_URL && SERVICE_KEY)

const TABLE = "mmart_images"

let client: SupabaseClient | null = null
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null
  if (!client) {
    client = createClient(SUPABASE_URL as string, SERVICE_KEY as string, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        // Next patches global fetch; make sure catalog reads are never cached.
        fetch: (input: RequestInfo | URL, init?: RequestInit) =>
          fetch(input, { ...init, cache: "no-store" }),
      },
    })
  }
  return client
}

function localCatalog(): CatalogEntry[] {
  try {
    const imagesPath = path.join(process.cwd(), "data", "images.json")
    const raw = JSON.parse(fs.readFileSync(imagesPath, "utf-8")) as Record<string, unknown>[]
    return raw.map((img, idx) => ({
      id: `mmart/${idx}`,
      file: String(img.file),
      category: String(img.category),
      caption: "",
      caption_hy: String(img.caption || ""),
      date: String(img.date || ""),
      likes: Number(img.likes || 0),
      w: Number(img.w || 0),
      h: Number(img.h || 0),
    }))
  } catch {
    return []
  }
}

export async function getCatalog(): Promise<CatalogEntry[]> {
  const sb = getSupabase()
  if (sb) {
    const { data, error } = await sb
      .from(TABLE)
      .select("id,file,category,caption,caption_hy,caption_ru,date,likes,w,h,sort")
      .order("category", { ascending: true })
      .order("sort", { ascending: true })
      .order("created_at", { ascending: true })
    if (!error && data && data.length > 0) return data as CatalogEntry[]
    if (error) throw new Error(`Supabase catalog read failed: ${error.message}`)
    // Empty table: fall through to local seed data so the site still renders.
  }
  try {
    const kv = (await kvGet()) as CatalogEntry[]
    if (kv && kv.length > 0) return kv
  } catch {
    // KV not configured
  }
  return localCatalog()
}

export async function appendCatalogEntry(entry: CatalogEntry): Promise<void> {
  const sb = getSupabase()
  if (sb) {
    // New works go to the end of their section's hand-ordered list.
    const { data: last } = await sb
      .from(TABLE)
      .select("sort")
      .eq("category", entry.category)
      .order("sort", { ascending: false })
      .limit(1)
    const sort = ((last?.[0]?.sort as number) ?? 0) + 1
    const { error } = await sb.from(TABLE).insert({ ...entry, sort })
    if (error) throw new Error(`Supabase insert failed: ${error.message}`)
    return
  }
  await kvAppend(entry)
}

/** Edits an existing catalog entry (captions, section). */
export async function updateCatalogEntry(
  id: string,
  patch: Partial<Pick<CatalogEntry, "caption" | "caption_hy" | "caption_ru" | "category">>
): Promise<void> {
  const sb = getSupabase()
  if (sb) {
    const { error } = await sb.from(TABLE).update(patch).eq("id", id)
    if (error) throw new Error(`Supabase update failed: ${error.message}`)
    return
  }
  throw new Error("Editing needs the Supabase backend")
}

/** Swaps a work with its neighbour inside its section (manual ordering). */
export async function moveCatalogEntry(id: string, direction: "up" | "down"): Promise<void> {
  const sb = getSupabase()
  if (!sb) throw new Error("Reordering needs the Supabase backend")
  const { data: row, error } = await sb
    .from(TABLE)
    .select("id,category,sort")
    .eq("id", id)
    .single()
  if (error || !row) throw new Error("Work not found")

  // The adjacent work in the same section, in the direction of the move.
  const base = sb.from(TABLE).select("id,sort").eq("category", row.category)
  const query = direction === "up" ? base.lt("sort", row.sort) : base.gt("sort", row.sort)
  const { data: otherRows } = await query
    .order("sort", { ascending: direction !== "up" })
    .limit(1)
  const other = otherRows?.[0]
  if (!other) return // already first/last

  await sb.from(TABLE).update({ sort: other.sort }).eq("id", row.id)
  await sb.from(TABLE).update({ sort: row.sort }).eq("id", other.id)
}

/**
 * Rewrites a section's manual order to match `ids` exactly (staged admin
 * reordering). The section keeps its existing sort values, redistributed in
 * the new order, so global sort uniqueness is preserved.
 */
export async function reorderCatalog(category: string, ids: string[]): Promise<void> {
  const sb = getSupabase()
  if (!sb) throw new Error("Reordering needs the Supabase backend")
  const { data, error } = await sb
    .from(TABLE)
    .select("id,sort")
    .eq("category", category)
    .order("sort", { ascending: true })
  if (error) throw new Error(`Supabase read failed: ${error.message}`)
  const rows = data ?? []
  if (!rows.length) return

  const known = new Set(rows.map((r) => r.id))
  const target = ids.filter((id) => known.has(id))
  for (const r of rows) if (!target.includes(r.id)) target.push(r.id)

  let sorts = rows.map((r) => r.sort as number | null)
  if (sorts.some((s) => s == null)) {
    // Legacy rows without a sort value: number this section after the global max.
    const { data: last } = await sb.from(TABLE).select("sort").order("sort", { ascending: false }).limit(1)
    const start = ((last?.[0]?.sort as number) ?? 0) + 1
    sorts = rows.map((_, i) => start + i)
  }

  const updates = target.map((id, i) => ({ id, sort: sorts[i] as number }))
  // Only rows whose sort actually changes need a write (usually two per swap).
  const currentSort = new Map(rows.map((r) => [r.id, r.sort as number | null]))
  for (const u of updates) {
    if (currentSort.get(u.id) === u.sort) continue
    const { error: upErr } = await sb.from(TABLE).update({ sort: u.sort }).eq("id", u.id)
    if (upErr) throw new Error(`Supabase reorder failed: ${upErr.message}`)
  }
}

export async function removeCatalogEntries(ids: string[]): Promise<void> {
  const sb = getSupabase()
  if (sb) {
    const { error } = await sb.from(TABLE).delete().in("id", ids)
    if (error) throw new Error(`Supabase delete failed: ${error.message}`)
    return
  }
  for (const id of ids) await kvRemove(id)
}

export async function removeCatalogEntry(id: string): Promise<void> {
  const sb = getSupabase()
  if (sb) {
    const { error } = await sb.from(TABLE).delete().eq("id", id)
    if (error) throw new Error(`Supabase delete failed: ${error.message}`)
    return
  }
  await kvRemove(id)
}

/** Uploads a WebP into the public bucket. Returns the bucket-relative path. */
export async function uploadImage(file: Blob, objectPath: string): Promise<string> {
  const sb = getSupabase()
  if (sb) {
    // The multipart File can arrive as application/octet-stream; the bucket
    // only accepts image mime types, so normalize it.
    const body = new Blob([await file.arrayBuffer()], { type: "image/webp" })
    const { error } = await sb.storage.from(BUCKET).upload(objectPath, body, {
      contentType: "image/webp",
      upsert: false,
    })
    if (error) throw new Error(`Supabase upload failed: ${error.message}`)
    return objectPath
  }
  // Legacy fallback: Vercel Blob
  const { put } = await import("@vercel/blob")
  const blob = await put(`mmart/${Date.now()}.webp`, file.stream(), {
    access: "public",
    contentType: "image/webp",
  })
  return blob.url
}

/** Deletes an image. Accepts a bucket-relative path or an absolute URL. */
export async function deleteImage(file: string): Promise<void> {
  const sb = getSupabase()
  if (sb && !/^https?:\/\//i.test(file)) {
    const { error } = await sb.storage.from(BUCKET).remove([file])
    if (error) throw new Error(`Supabase delete failed: ${error.message}`)
    return
  }
  if (/^https?:\/\//i.test(file)) {
    const { del } = await import("@vercel/blob")
    await del(file).catch(() => {})
  }
}
