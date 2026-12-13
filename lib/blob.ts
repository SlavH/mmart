import { put, del } from "@vercel/blob"

export async function uploadBlob(
  filepath: string,
  body: Blob | Buffer,
  options?: { contentType?: string }
) {
  return put(filepath, body, {
    access: "public",
    contentType: options?.contentType || "image/webp",
  })
}

export async function deleteBlob(url: string) {
  return del(url)
}
