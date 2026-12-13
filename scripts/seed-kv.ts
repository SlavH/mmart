import { kv } from "@vercel/kv"
import fs from "fs"
import path from "path"

const CATALOG_KEY = "mmart:catalog"

async function main() {
  const imagesPath = path.join(process.cwd(), "data", "images.json")
  const images = JSON.parse(fs.readFileSync(imagesPath, "utf-8"))

  const catalog = images.map((img: any, idx: number) => ({
    id: `mmart/${idx}`,
    file: `/Images/${img.file}`,
    category: img.category,
    caption: "", // English caption (to be filled by admin)
    caption_hy: img.caption || "", // Existing captions are in Armenian
    date: img.date || "",
    likes: img.likes || 0,
    w: img.w || 0,
    h: img.h || 0,
  }))

  await kv.set(CATALOG_KEY, JSON.stringify(catalog))
  console.log(`Seeded ${catalog.length} images to Vercel KV (key: ${CATALOG_KEY})`)
}

main().catch((e) => {
  console.error("Seed failed:", e)
  process.exit(1)
})
