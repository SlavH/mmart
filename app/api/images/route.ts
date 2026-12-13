import { NextResponse } from "next/server"
import { getCatalog } from "@/lib/kv"
import fs from "fs"
import path from "path"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    // Try Vercel KV first (production)
    try {
      const catalog = await getCatalog()
      if (catalog && catalog.length > 0) {
        return NextResponse.json(catalog)
      }
    } catch {
      // KV not available, fall through to local JSON
    }

    // Local fallback: read data/images.json
    const imagesPath = path.join(process.cwd(), "data", "images.json")
    const raw = JSON.parse(fs.readFileSync(imagesPath, "utf-8"))
    const catalog = raw.map((img: any, idx: number) => ({
      id: `mmart/${idx}`,
      file: img.file,
      category: img.category,
      caption: "",
      caption_hy: img.caption || "",
      date: img.date || "",
      likes: img.likes || 0,
      w: img.w || 0,
      h: img.h || 0,
    }))
    return NextResponse.json(catalog)
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: "Failed to read catalog" },
      { status: 500 }
    )
  }
}
