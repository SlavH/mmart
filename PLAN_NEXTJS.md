# Implementation Plan: Next.js + shadcn/ui Migration

**Objective:** Migrate MMART STUDIO portfolio from vanilla HTML/CSS/JS to Next.js App Router + TypeScript + Tailwind + shadcn/ui, with EdgeBlurMarqueeHero (canvas images), React admin panel (EN/HY, WebP 90% uploads), and Vercel Blob/KV storage. Deploy to Vercel from GitHub repo "mmart".

---

## Phase 0: Project Scaffold

### Task 0.1: Initialize Next.js project config
- Files: `package.json`, `next.config.js`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`
- Code: Next.js 14+, React 18+, TypeScript, Tailwind CSS, PostCSS
- Verification: `cat package.json` shows next/react/typescript dependencies; `npx tsc --noEmit` passes (empty project)

### Task 0.2: Install dependencies
- Command: `npm install next react react-dom typescript tailwindcss postcss autoprefixer lucide-react @vercel/blob @vercel/kv clsx tailwind-merge`
- Command: `npm install -D @types/node @types/react @types/react-dom`
- Verification: `npm ls` shows all packages installed without errors

### Task 0.3: shadcn/ui init
- Command: `npx shadcn@latest init` (accept defaults: components/ui, Tailwind, CSS variables)
- Command: `npx shadcn@latest add button input select textarea dialog`
- Verification: `components/ui/button.tsx` exists; `components.json` present

---

## Phase 1: Core Library & i18n

### Task 1.1: Create `lib/utils.ts`
- File: `lib/utils.ts`
- Code: `cn()` helper using `clsx` and `tailwind-merge`
- Verification: `node -e "require('./lib/utils').cn('a','b')"` returns "a b"

### Task 1.2: Create `lib/kv.ts` and `lib/blob.ts`
- Files: `lib/kv.ts`, `lib/blob.ts`
- Code: Vercel KV client (catalog CRUD), Vercel Blob helpers (put/delete)
- Verification: Files exist; TypeScript compiles

### Task 1.3: Move i18n JSON files
- Command: `mkdir -p i18n && cp i18n/en.json i18n/hy.json i18n/ru.json i18n/` (already exist, just verify)
- Verification: `ls i18n/` shows 3 files; `[[HY TODO` count = 0

### Task 1.4: Create `lib/translations.ts`
- File: `lib/translations.ts`
- Code: Load i18n JSON, export `t(key, lang)` function with fallback to English
- Verification: `t('brand', 'en')` = "MMART STUDIO"; `t('brand', 'hy')` = "MMART STUDIO"

---

## Phase 2: App Shell & Layout

### Task 2.1: Create `app/layout.tsx`
- File: `app/layout.tsx`
- Code: Root layout with `<html lang>`, Inter/Cormorant/Noto Sans Armenian fonts, globals.css import, children
- Verification: `npm run build` doesn't crash on layout

### Task 2.2: Create `app/globals.css`
- File: `app/globals.css`
- Code: Tailwind directives, custom CSS variables (--bone, --ink, --acc), body styles, scroll-behavior
- Verification: CSS compiles; no syntax errors

### Task 2.3: Configure fonts in layout
- File: `app/layout.tsx`
- Code: `next/font/google` for Cormorant, Inter, Noto Sans Armenian
- Verification: Build succeeds; fonts load

---

## Phase 3: EdgeBlurMarqueeHero Component

### Task 3.1: Create `components/hero/edge-blur-marquee-hero.tsx`
- File: `components/hero/edge-blur-marquee-hero.tsx` (new)
- Code: The full React component you provided (WebGL marquee, flat fallback, all props)
- Verification: `npx tsc --noEmit` passes; component exports correctly

### Task 3.2: Create canvas image rows for marquee
- File: `components/hero/canvas-rows.ts` (helper)
- Code: Filter canvas category images from catalog, split into 3 rows
- Verification: Returns 3 arrays of image objects with src/alt

---

## Phase 4: Gallery Components

### Task 4.1: Create `components/gallery/mural-gallery.tsx`
- File: `components/gallery/mural-gallery.tsx`
- Code: Hero image + strip track (10 images), click to swap hero, scroll arrows
- Verification: Renders 10 strip figures + 1 hero image; no duplicates

### Task 4.2: Create `components/gallery/canvas-gallery.tsx`
- File: `components/gallery/canvas-gallery.tsx`
- Code: Editorial vertical scroll, alternating left/right, image + caption separated (no double render)
- Verification: 16 items, each image renders once

### Task 4.3: Create `components/gallery/clothing-gallery.tsx`
- File: `components/gallery/clothing-gallery.tsx`
- Code: Swipe slider / lookbook, dots navigation, arrow buttons
- Verification: Renders clothing images; swipe works on touch

### Task 4.4: Create `components/gallery/masonry-gallery.tsx`
- File: `components/gallery/masonry-gallery.tsx`
- Code: CSS column-count masonry collage, 30 images
- Verification: Renders all images in masonry layout

---

## Phase 5: Home Page

### Task 5.1: Create `app/page.tsx`
- File: `app/page.tsx`
- Code: Server component, fetches `/api/images`, renders EdgeBlurMarqueeHero (canvas images) + 4 gallery sections
- Verification: Page loads; marquee shows canvas images; all 4 galleries render

---

## Phase 6: API Routes

### Task 6.1: Create `app/api/images/route.ts`
- File: `app/api/images/route.ts`
- Code: GET handler, reads catalog from Vercel KV, returns JSON array
- Verification: `curl /api/images` returns JSON array with image objects

### Task 6.2: Create `app/api/upload/route.ts`
- File: `app/api/upload/route.ts`
- Code: POST (login validation + image upload: WebP → Blob + KV metadata), DELETE (remove from Blob + KV)
- Verification: Upload returns `{ok: true, entry}`; delete returns `{ok: true}`

---

## Phase 7: Admin Panel

### Task 7.1: Create `components/admin/password-gate.tsx`
- File: `components/admin/password-gate.tsx`
- Code: Password input, submit button, error state, calls `/api/upload?action=login`
- Verification: Correct password → dashboard shows; wrong password → error

### Task 7.2: Create `components/admin/upload-form.tsx`
- File: `components/admin/upload-form.tsx`
- Code: Section dropdown, file input (canvas WebP 90%), caption_en + caption_hy textareas, upload button
- Verification: File selected → preview shows; form submits; image converted to WebP 90%

### Task 7.3: Create `components/admin/image-list.tsx`
- File: `components/admin/image-list.tsx`
- Code: Fetches `/api/images`, groups by section, renders thumbnails + delete buttons
- Verification: Thumbnails display; delete removes image from list

### Task 7.4: Create `app/admin/page.tsx`
- File: `app/admin/page.tsx`
- Code: Password gate (redirects to dashboard when logged in), EN/HY toggle, upload form + image list
- Verification: `/admin` loads; password gate works; dashboard shows upload form + list

---

## Phase 8: KV Seed & Verification

### Task 8.1: Create KV seed script
- File: `scripts/seed-kv.ts` (or one-off node script)
- Code: Read `data/images.json`, write all 362 entries to Vercel KV under key `mmart:catalog`
- Verification: `npx tsx scripts/seed-kv.ts` completes; KV has 362 entries

### Task 8.2: Final end-to-end verification
- Verification:
  - `npm run build` succeeds
  - Home page: marquee + 4 galleries render
  - Canvas gallery: 16 items, 0 duplicates
  - Mobile (375px): no horizontal scroll
  - Admin: password gate, upload WebP 90%, two caption fields, delete works
  - `/api/images` returns catalog JSON

---

## Phase 9: Git & Deploy

### Task 9.1: Initialize git & commit
- Command: `git init && git add -A && git commit -m "Next.js migration: shadcn, admin panel, marquee hero, Vercel API"`
- Verification: `git log` shows commit; `git status` clean

### Task 9.2: Create GitHub repo & push (manual)
- Output: User creates repo "mmart" on GitHub, then runs:
  `git remote add origin https://github.com/YOUR_USERNAME/mmart.git`
  `git branch -M main`
  `git push -u origin main`
- Verification: Repo exists at github.com/<user>/mmart

### Task 9.3: Deploy to Vercel (manual)
- Output: User imports "mmart" repo in Vercel, adds Blob + KV, sets `ADMIN_PASSWORD`, deploys
- Verification: Site live at vercel.app URL; admin panel functional

---

## Dependencies (order matters)

Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7 → Phase 8 → Phase 9

API routes (Phase 6) must exist before admin panel (Phase 7) can upload/list images.
Gallery components (Phase 4) must exist before home page (Phase 5) can render them.

---

## Final Verification Checklist

- [ ] `npm run build` passes with no errors
- [ ] Home page loads with EdgeBlurMarqueeHero showing canvas images
- [ ] All 4 galleries render with correct image counts
- [ ] Canvas gallery: 16 items, 0 duplicate images
- [ ] Mobile width 375px: no horizontal scroll, galleries stack
- [ ] Admin at `/admin`: password gate, upload form, image list with delete
- [ ] Upload converts image to WebP 90% and saves to Vercel Blob
- [ ] Captions saved in both EN and HY fields
- [ ] `/api/images` returns JSON catalog from Vercel KV
- [ ] Git repo "mmart" created and pushed
- [ ] Vercel deployment live with Blob + KV configured
