/**
 * Seeds Supabase with the local MMART archive:
 *   1. uploads every image to the public storage bucket
 *   2. upserts the catalog rows into mmart_images
 *
 * Usage: node --env-file=.env.local scripts/seed-supabase.mjs
 */
import { createClient } from "@supabase/supabase-js"
import fs from "fs"
import path from "path"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
const bucket = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "images"
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const sb = createClient(url, key, { auth: { persistSession: false } })
const catalog = JSON.parse(fs.readFileSync("data/images.json", "utf-8"))
const root = path.join(process.cwd(), "public", "Images")

const rows = []
let uploaded = 0
for (let i = 0; i < catalog.length; i++) {
  const img = catalog[i]
  const filePath = path.join(root, img.file)
  if (!fs.existsSync(filePath)) {
    console.warn("missing locally:", img.file)
    continue
  }
  const ext = path.extname(img.file).slice(1).toLowerCase()
  const contentType =
    ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg"
  const buf = fs.readFileSync(filePath)
  const { error } = await sb.storage
    .from(bucket)
    .upload(img.file, buf, { contentType, upsert: true })
  if (error) {
    console.error("upload failed:", img.file, error.message)
    continue
  }
  uploaded++
  rows.push({
    id: `mmart/${i}`,
    file: img.file,
    category: img.category,
    caption: "",
    caption_hy: img.caption || "",
    date: img.date || "",
    likes: img.likes || 0,
    w: img.w || 0,
    h: img.h || 0,
  })
  if (uploaded % 50 === 0) console.log(`uploaded ${uploaded}...`)
}

const { error } = await sb.from("mmart_images").upsert(rows, { onConflict: "id" })
if (error) {
  console.error("catalog seed failed:", error.message)
  process.exit(1)
}
console.log(`done: ${uploaded} images in storage, ${rows.length} catalog rows`)
