import { kv } from "@vercel/kv"

const CATALOG_KEY = "mmart:catalog"

export async function getCatalog() {
  const raw = await kv.get(CATALOG_KEY)
  if (!raw) return []
  return JSON.parse(String(raw))
}

export async function setCatalog(entries: unknown[]) {
  await kv.set(CATALOG_KEY, JSON.stringify(entries))
}

export async function appendCatalogEntry(entry: unknown) {
  const existing = (await getCatalog()) as unknown[]
  existing.push(entry)
  await kv.set(CATALOG_KEY, JSON.stringify(existing))
}

export async function removeCatalogEntry(id: string) {
  const existing = (await getCatalog()) as unknown[]
  const filtered = existing.filter(
    (e: unknown) => (e as Record<string, unknown>).id !== id
  )
  await kv.set(CATALOG_KEY, JSON.stringify(filtered))
}
