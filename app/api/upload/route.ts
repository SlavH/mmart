import { NextResponse } from "next/server"
import { createHash } from "crypto"
import {
  appendCatalogEntry,
  deleteImage,
  getCatalog,
  moveCatalogEntry,
  removeCatalogEntries,
  reorderCatalog,
  uploadImage,
  updateCatalogEntry,
} from "@/lib/store"
import { variantPath } from "@/lib/images"

export const dynamic = "force-dynamic"

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
const COOKIE = "mmart_admin"

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status })
}

/** Opaque session value derived from the admin password (invalidates if it changes). */
function sessionToken(): string | null {
  if (!ADMIN_PASSWORD) return null
  return createHash("sha256").update("mmart:" + ADMIN_PASSWORD).digest("hex")
}

/** Admin key from the x-admin-key header, the query string, or the session cookie. */
function authorized(req: Request): boolean {
  if (!ADMIN_PASSWORD) return false
  const header = req.headers.get("x-admin-key")
  if (header === ADMIN_PASSWORD) return true
  const { searchParams } = new URL(req.url)
  if (searchParams.get("key") === ADMIN_PASSWORD) return true
  const cookie = req.headers.get("cookie") || ""
  const match = cookie.match(new RegExp("(?:^|; )" + COOKIE + "=([^;]+)"))
  return Boolean(match && match[1] === sessionToken())
}

/** Is the current visitor logged in? The admin page asks this on mount. */
export async function GET(req: Request) {
  return json({ ok: true, authed: authorized(req) })
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || ""

    // ---- Login / logout (JSON) ----
    if (contentType.includes("application/json")) {
      const body = (await req.json()) as { action?: string; password?: string }
      if (body.action === "login") {
        if (!ADMIN_PASSWORD) {
          return json({ ok: false, error: "Admin password not configured" }, 500)
        }
        if (body.password === ADMIN_PASSWORD) {
          const res = json({ ok: true })
          res.cookies.set(COOKIE, sessionToken() as string, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 30,
          })
          return res
        }
        return json({ ok: false, error: "Incorrect password" }, 401)
      }
      if (body.action === "logout") {
        const res = json({ ok: true })
        res.cookies.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 })
        return res
      }
      return json({ ok: false, error: "Unknown action" }, 400)
    }

    // ---- Upload (multipart form) ----
    if (contentType.includes("multipart/form-data")) {
      if (!ADMIN_PASSWORD) {
        return json({ ok: false, error: "Admin password not configured" }, 500)
      }
      if (!authorized(req)) {
        return json({ ok: false, error: "Unauthorized" }, 401)
      }

      const formData = await req.formData()
      const action = formData.get("action")
      const section = formData.get("section") as string
      const caption_en = (formData.get("caption_en") as string) || ""
      const caption_hy = (formData.get("caption_hy") as string) || ""
      const caption_ru = (formData.get("caption_ru") as string) || ""
      const file = formData.get("image") as File | null
      const thumb = formData.get("thumb") as File | null
      const thumb960 = formData.get("thumb960") as File | null

      if (action !== "upload" || !section || !file) {
        return json({ ok: false, error: "Missing section or image" }, 400)
      }

      // Store the image (already WebP 90% from the browser) under uploads/.
      const objectPath = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`
      const stored = await uploadImage(file, objectPath)
      // Small variants used by the collages, cards and the murals slider;
      // a failure here is not fatal.
      for (const [variant, width] of [
        [thumb, 640],
        [thumb960, 960],
      ] as const) {
        if (!variant) continue
        try {
          await uploadImage(variant, variantPath(objectPath, width))
        } catch {
          // variants are an optimisation only
        }
      }

      const entry = {
        id: stored,
        file: stored,
        category: section,
        caption: caption_en,
        caption_hy: caption_hy,
        caption_ru: caption_ru,
        date: new Date().toISOString().slice(0, 10),
        likes: 0,
        w: 0,
        h: 0,
      }

      await appendCatalogEntry(entry)

      return json({ ok: true, entry })
    }

    return json({ ok: false, error: "Unsupported content type" }, 400)
  } catch (e) {
    return json(
      { ok: false, error: e instanceof Error ? e.message : "Upload failed" },
      500
    )
  }
}

/** Edit a work's captions/section, or move it up/down in its section. */
export async function PATCH(req: Request) {
  try {
    if (!ADMIN_PASSWORD) {
      return json({ ok: false, error: "Admin password not configured" }, 500)
    }
    if (!authorized(req)) {
      return json({ ok: false, error: "Unauthorized" }, 401)
    }
    const body = (await req.json()) as {
      id?: string
      caption?: string
      caption_hy?: string
      caption_ru?: string
      category?: string
      reorder?: "up" | "down"
      ids?: string[]
    }

    // Staged reorder from the admin: the full id order of one section.
    if (body.category && Array.isArray(body.ids)) {
      await reorderCatalog(body.category, body.ids)
      return json({ ok: true })
    }

    if (!body.id) return json({ ok: false, error: "Missing id" }, 400)

    if (body.reorder) {
      await moveCatalogEntry(body.id, body.reorder)
      return json({ ok: true })
    }

    const patch: { caption?: string; caption_hy?: string; caption_ru?: string; category?: string } = {}
    if (typeof body.caption === "string") patch.caption = body.caption
    if (typeof body.caption_hy === "string") patch.caption_hy = body.caption_hy
    if (typeof body.caption_ru === "string") patch.caption_ru = body.caption_ru
    if (typeof body.category === "string") patch.category = body.category
    if (!Object.keys(patch).length) return json({ ok: false, error: "Nothing to update" }, 400)

    await updateCatalogEntry(body.id, patch)
    return json({ ok: true })
  } catch (e) {
    return json({ ok: false, error: e instanceof Error ? e.message : "Update failed" }, 500)
  }
}

export async function DELETE(req: Request) {
  try {
    if (!ADMIN_PASSWORD) {
      return json({ ok: false, error: "Admin password not configured" }, 500)
    }
    if (!authorized(req)) {
      return json({ ok: false, error: "Unauthorized" }, 401)
    }

    const { searchParams } = new URL(req.url)
    const single = searchParams.get("id")
    const many = searchParams.get("ids")
    const ids = many ? many.split(",").filter(Boolean) : single ? [single] : []
    if (!ids.length) {
      return json({ ok: false, error: "Missing id" }, 400)
    }

    // Remove the storage objects behind these catalog ids first.
    const catalog = await getCatalog()
    for (const id of ids) {
      const entry = catalog.find((e) => e.id === id)
      if (!entry) continue
      for (const path of [entry.file, variantPath(entry.file, 640), variantPath(entry.file, 960)]) {
        try {
          await deleteImage(path)
        } catch {
          // Object may already be gone; still clean the catalog.
        }
      }
    }

    await removeCatalogEntries(ids)

    return json({ ok: true, deleted: ids.length })
  } catch (e) {
    return json(
      { ok: false, error: e instanceof Error ? e.message : "Delete failed" },
      500
    )
  }
}
