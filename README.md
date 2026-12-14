# MMART STUDIO

Trilingual (EN / HY / RU) portfolio for MMART STUDIO, a painter's studio in Yerevan.
Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui, deployed on Vercel with
**Supabase** (Postgres catalog + Storage for images). Vercel Blob / KV remain supported
as legacy fallbacks.

## What's inside

- **Home page** (`app/page.tsx` → `components/portfolio.tsx`)
  - Murals: pinned rotate slider
  - Canvas: `WindowGrid` collage whose pictures open like windows on scroll (GSAP + ScrollTrigger)
  - Clothing: horizontally scrollable artwork cards
  - Other works: parallax collage
  - Quote, about (editorial artboard), commission section with the `EdgeBlurMarqueeHero`
    image marquee and painted buttons, footer
  - Scroll reveals and SOLENNE-style text reveal animations, EN/HY/RU language switcher
- **Admin panel** (`/admin`)
  - Password gate (`ADMIN_PASSWORD` env var); every write is also checked server-side
  - Upload images to any section, converted to **WebP at 90% quality** in the browser
  - Two caption fields per image: **English + Armenian**
  - Image library grouped by section with thumbnails and delete
- **API**
  - `GET /api/images` – catalog (Supabase → Vercel KV → `data/images.json`)
  - `POST /api/upload` – login / upload · `DELETE /api/upload?id=…` – delete
    (writes require the `x-admin-key` header)

## Local development

```bash
npm install
npm run dev          # http://localhost:3000
```

Images are served from `public/Images/`, a symlink to the cleaned archive
(`../../mmart/Images`). If you clone this elsewhere, recreate it:

```bash
ln -s /path/to/Images public/Images
```

With no Supabase/KV credentials, `/api/images` reads `data/images.json`, so the site
works locally out of the box. When `NEXT_PUBLIC_SUPABASE_URL` is set, image URLs are
served from the public Supabase Storage bucket instead.

## Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (browser safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `NEXT_PUBLIC_SUPABASE_BUCKET` | Storage bucket for artwork (default `images`) |
| `ADMIN_PASSWORD` | Password for the admin panel |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |
| `BLOB_READ_WRITE_TOKEN`, `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Optional legacy Vercel Blob/KV fallbacks |

## Supabase setup

1. Create a project, then in **Storage** create a **public** bucket named `images`.
2. In the **SQL editor** run `scripts/supabase-schema.sql` (creates `mmart_images`,
   enables RLS with a public read policy).
3. Copy the project URL, anon key and service role key into `.env.local`.
4. Seed the archive (uploads all images and fills the catalog):

```bash
node --env-file=.env.local scripts/seed-supabase.mjs
```

## Deploy to Vercel

1. Push this repo to GitHub (repo: `SlavH/mmart`).
2. Import it at [vercel.com/new](https://vercel.com/new) — the Next.js preset is detected.
3. Add the environment variables from the table above (at minimum `ADMIN_PASSWORD`,
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_BUCKET`).
4. Deploy. The Supabase data is already seeded, so the galleries render immediately.
5. Open `/admin`, log in, and manage the galleries.

## Structure

```
app/            layout, home page, admin page, API routes, global styles
components/     portfolio, header, hero marquee, window grid, shadcn/ui, text reveal, admin
lib/            translations, Supabase/KV store, image URL helper, paint-mask hook, utils
i18n/           en.json, hy.json, ru.json
data/           images.json (catalog seed / local fallback)
scripts/        seed-supabase.mjs, supabase-schema.sql, seed-kv.ts (legacy)
public/Images/  artwork (symlink)
```
