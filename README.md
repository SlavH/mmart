# MMART STUDIO

Trilingual (EN / HY / RU) portfolio for MMART STUDIO, a painter's studio in Yerevan.
Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui, deployed on Vercel with
Vercel Blob (image storage) and Vercel KV (catalog).

## What's inside

- **Home page** (`app/page.tsx` → `components/portfolio.tsx`)
  - Murals: featured hero + clickable strip
  - Canvas: `WindowGrid` collage whose pictures open like windows on scroll (GSAP + ScrollTrigger)
  - Clothing: swipe slider / lookbook
  - Other works: masonry collage
  - Quote, process, about, commission section with the `EdgeBlurMarqueeHero` image marquee, footer
  - Scroll reveals on every section, EN/HY/RU language switcher
- **Admin panel** (`/admin`)
  - Password gate (`ADMIN_PASSWORD` env var)
  - Upload images to any section, converted to **WebP at 90% quality** in the browser
  - Two caption fields per image: **English + Armenian**
  - Image library grouped by section with delete
- **API**
  - `GET /api/images` – catalog (Vercel KV, falls back to `data/images.json` locally)
  - `POST /api/upload` – login / upload · `DELETE /api/upload?id=…` – delete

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

Without Vercel KV credentials, `/api/images` reads `data/images.json` instead, so the
whole site works locally out of the box.

## Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Password for the admin panel |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (image storage) |
| `KV_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_URL` | Vercel KV (catalog) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL |

## Deploy to Vercel

1. Push this repo to GitHub (repo name: `mmart`).
2. Import it at [vercel.com](https://vercel.com/new) — the Next.js preset is detected.
3. In the project, add **Vercel Blob** and **Vercel KV** (Storage tab).
4. Set `ADMIN_PASSWORD` and `NEXT_PUBLIC_SITE_URL` (Blob/KV tokens are added automatically).
5. Deploy, then seed the catalog once:

```bash
npx tsx scripts/seed-kv.ts    # with KV_URL / KV_REST_API_TOKEN / KV_REST_API_URL set
```

6. Open `/admin`, log in, and manage the galleries.

## Structure

```
app/            layout, home page, admin page, API routes, global styles
components/     portfolio, hero marquee, window grid, shadcn/ui, admin
lib/            translations, KV helpers, utils
i18n/           en.json, hy.json, ru.json
data/           images.json (catalog seed / local fallback)
scripts/        seed-kv.ts
public/Images/  artwork (symlink)
```
