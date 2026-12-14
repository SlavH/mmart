import { NextResponse } from "next/server"
import {
  appendCatalogEntry,
  deleteImage,
  getCatalog,
  removeCatalogEntry,
  uploadImage,
} from "@/lib/store"
import { variantPath } from "@/lib/images"

export const dynamic = "force-dynamic"

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status })
}

/** Admin key from the x-admin-key header, falling back to the query string. */
function providedKey(req: Request): string | null {
  const header = req.headers.get("x-admin-key")
  if (header) return header
  const { searchParams } = new URL(req.url)
  return searchParams.get("key")
}

function authorized(req: Request): boolean {
  if (!ADMIN_PASSWORD) return false
  return providedKey(req) === ADMIN_PASSWORD
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || ""

    // ---- Login (JSON) ----
    if (contentType.includes("application/json")) {
      const body = (await req.json()) as { action?: string; password?: string }
      if (body.action === "login") {
        if (!ADMIN_PASSWORD) {
          return json({ ok: false, error: "Admin password not configured" }, 500)
        }
        if (body.password === ADMIN_PASSWORD) {
          return json({ ok: true })
        }
        return json({ ok: false, error: "Incorrect password" }, 401)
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
      const file = formData.get("image") as File | null
      const thumb = formData.get("thumb") as File | null

      if (action !== "upload" || !section || !file) {
        return json({ ok: false, error: "Missing section or image" }, 400)
      }

      // Store the image (already WebP 90% from the browser) under uploads/.
      const objectPath = `uploads/${Date.now()}.webp`
      const stored = await uploadImage(file, objectPath)
      // Small variant used by the collages and cards; a failure here is not fatal.
      if (thumb) {
        try {
          await uploadImage(thumb, variantPath(objectPath, 640))
        } catch {
          // variant is an optimisation only
        }
      }

      const entry = {
        id: stored,
        file: stored,
        category: section,
        caption: caption_en,
        caption_hy: caption_hy,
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

export async function DELETE(req: Request) {
  try {
    if (!ADMIN_PASSWORD) {
      return json({ ok: false, error: "Admin password not configured" }, 500)
    }
    if (!authorized(req)) {
      return json({ ok: false, error: "Unauthorized" }, 401)
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")
    if (!id) {
      return json({ ok: false, error: "Missing id" }, 400)
    }

    // Find the storage object behind this catalog id before removing it.
    const catalog = await getCatalog()
    const entry = catalog.find((e) => e.id === id)

    if (entry) {
      // Remove the original and its small variants.
      for (const path of [entry.file, variantPath(entry.file, 640), variantPath(entry.file, 960)]) {
        try {
          await deleteImage(path)
        } catch {
          // Object may already be gone; still clean the catalog.
        }
      }
    }

    await removeCatalogEntry(id)

    return json({ ok: true })
  } catch (e) {
    return json(
      { ok: false, error: e instanceof Error ? e.message : "Delete failed" },
      500
    )
  }
}
