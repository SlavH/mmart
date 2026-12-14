/**
 * Where gallery images are served from.
 *
 * Production (Supabase Storage): the public bucket URL, built from the
 * NEXT_PUBLIC_* vars so it also works in client components.
 * Local development: the archive symlinked into public/Images.
 */
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "images"

export const DATA_ROOT = SUPABASE_URL
  ? `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`
  : "/Images/"

/**
 * Resolves a catalog `file` value to a displayable URL.
 * Catalog entries may hold a bucket-relative path ("murals/x.jpg"), an
 * absolute URL (old Vercel Blob uploads) or a site-absolute path.
 */
export function imgSrc(file: string): string {
  if (!file) return ""
  if (/^https?:\/\//i.test(file) || file.startsWith("/")) return file
  return DATA_ROOT + file.replace(/^\.?\//, "")
}
