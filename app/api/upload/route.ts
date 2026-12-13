import { NextResponse } from "next/server"
import { put, del as blobDel } from "@vercel/blob"
import { appendCatalogEntry, removeCatalogEntry, getCatalog } from "@/lib/kv"

export const dynamic = "force-dynamic"

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status })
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

      const formData = await req.formData()
      const action = formData.get("action")
      const section = formData.get("section") as string
      const caption_en = (formData.get("caption_en") as string) || ""
      const caption_hy = (formData.get("caption_hy") as string) || ""
      const file = formData.get("image") as File | null

      if (action !== "upload" || !section || !file) {
        return json(
          { ok: false, error: "Missing section or image" },
          400
        )
      }

      // Store image in Vercel Blob (already WebP 90% from browser)
      const blob = await put(
        `mmart/${Date.now()}.webp`,
        file.stream(),
        {
          access: "public",
          contentType: "image/webp",
        }
      )

      const entry = {
        id: blob.pathname,
        file: blob.url,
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
    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")
    if (!id) {
      return json({ ok: false, error: "Missing id" }, 400)
    }

    // Delete blob from storage
    try {
      await blobDel(id)
    } catch {
      // Blob may already be gone; continue to clean KV
    }

    // Remove from catalog in KV
    await removeCatalogEntry(id)

    return json({ ok: true })
  } catch (e) {
    return json(
      { ok: false, error: e instanceof Error ? e.message : "Delete failed" },
      500
    )
  }
}
