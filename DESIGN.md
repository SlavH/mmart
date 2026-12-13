# MMART STUDIO — Design Doc: Mobile Responsive + Admin Panel (EN/HY) + Animations

**Project:** MMART STUDIO portfolio — trilingual (EN/HY/RU), 4 gallery categories, 362 images  
**Location:** `/home/user/Desktop/mmart_site/`  
**Deploy target:** Vercel  
**Status:** Draft — awaiting approval

---

## 1. Intent & Why

Extend the existing static portfolio site with three capabilities:

1. **Mobile-responsive polish** — galleries that work well on phones (touch, swipe, readable tap targets).
2. **Admin panel (English + Armenian)** — log in, pick a gallery section, upload an image (converted to WebP at 90% quality), add optional captions in **two** fields (Armenian + English), and have it appear on the live site immediately.
3. **Impressive animations** — scroll-triggered reveals and polished entrance motion throughout the site.

Everything must deploy to **Vercel** (serverless), so there is no persistent Python server. Storage uses **Vercel Blob** for images and **Vercel KV** for the catalog metadata.

---

## 2. Goals, Non-Goals, Anti-Goals

### Goals
- All 362 existing images still render correctly (no data loss).
- Admin can upload new images to any of the 4 sections; images stored as WebP 90%.
- Admin captions in Armenian and English both saved and displayed in the correct language.
- Uploaded images appear on the live Vercel site without a git push/redeploy.
- Mobile: galleries usable with touch, swipeable where appropriate, no horizontal scroll.
- Animations: scroll reveals, staggered entrances, smooth hover states, no layout shift.

### Non-Goals
- User accounts / passwords beyond a simple admin gate (basic auth or token).
- Russian admin UI (admin is EN/HY only per request).
- Image cropping/resizing in admin beyond WebP conversion.
- Backend image processing on Vercel (conversion happens in browser via canvas before upload).

### Anti-Goals (failure even if it technically works)
- Uploaded images disappear after a Vercel function cold start.
- Admin panel only works in English.
- Captions missing or mismatched between EN and HY.
- Site breaks on iPhone Safari or Android Chrome.

---

## 3. Constraints

| Constraint | Implication |
|------------|-------------|
| Vercel is serverless | No persistent server; uploads go to a Serverless Function → Vercel Blob; catalog metadata → Vercel KV |
| No build step today | Frontend remains vanilla HTML/CSS/JS; add `<script type="module">` for new admin + animation code |
| Existing `data/images.json` is the source of truth | Admin writes new entries to KV; live site reads from KV via a Vercel API route; `images.json` kept as fallback/seed |
| WebP 90% required | Browser converts to WebP 90% before upload (canvas `toBlob('image/webp', 0.9)`) |
| Trilingual: EN/HY/RU | Admin is EN/HY; public site stays EN/HY/RU (RU already complete) |

---

## 4. Approaches Considered

| Approach | Storage | Why not picked |
|----------|---------|----------------|
| B. Client-side upload to Blob, manual JSON redeploy | Blob + git push | New images don't appear until redeploy; not a real admin panel |
| C. External storage (Cloudinary/Imgur) + static JSON | Third-party | Third-party dependency; still needs redeploy |
| **A. Vercel Blob + Vercel KV (CHOSEN)** | Blob + KV | Native Vercel, instant live updates, no third-party accounts, persists across deploys |

---

## 5. Architecture (Approach A)

### Data flow — Admin upload
```
Browser
  ├── canvas toBlob(image/webp, 0.9)  →  POST /api/upload  →  Vercel Serverless Function
  │                                              │
  │                                              ├── save image to Vercel Blob (unique key)
  │                                              └── save metadata {id, section, file, caption_en, caption_hy, date, likes} to Vercel KV
  │
  └── (poll /api/images) → GET /api/images → reads KV → renders galleries
```

### Data flow — Public site
```
Browser
  └── GET /api/images → Vercel Serverless Function → reads Vercel KV → JSON catalog → gallery.js renders
```

### Files to create / modify

**New:**
- `api/upload.js` — Vercel Serverless Function: receives multipart form (image file + section + caption_en + caption_hy), converts if needed, stores blob in Vercel Blob, writes metadata to KV.
- `api/images.js` — Vercel Serverless Function: reads catalog from KV, returns JSON.
- `public/admin.html` — Admin panel UI (EN/HY toggle, section dropdown, file input, two caption fields, upload button, image list).
- `public/admin.css` — Admin panel styles.
- `public/admin.js` — Admin panel logic: canvas WebP conversion, upload, KV read/list, delete.
- `js/animations.js` — Intersection Observer scroll reveals, staggered entrances, hover effects.
- `vercel.json` — Vercel routing config (API routes, static asset headers, SPA fallback if needed).

**Modified:**
- `index.html` — load `js/animations.js`; add admin link (hidden or behind toggle); ensure language switcher includes HY.
- `js/gallery.js` — read catalog from `/api/images` instead of static `data/images.json`; keep `data/images.json` as offline fallback.
- `css/styles.css` — add mobile-first breakpoints, touch-friendly gallery controls, animation keyframes.
- `i18n/hy.json` — fill in Armenian translations (currently placeholders).
- `i18n/en.json`, `i18n/ru.json` — add any new strings (admin, section labels).

---

## 6. Admin Panel Spec (EN/HY)

### Sections
murals, canvas, clothing, other (dropdown)

### Form fields
| Field | Type | Notes |
|-------|------|-------|
| Section | select | 4 gallery categories |
| Image file | file input | image/*; converted to WebP 90% in browser |
| Caption (English) | textarea | optional |
| Caption (Հայերեն) | textarea | optional |
| Upload | button | POST to /api/upload |

### Image list
- Fetch `/api/images`, group by section, show thumbnail + captions (EN/HY) + delete button.

### Language toggle
- EN / HY switch at top of admin panel; all labels/captions swap.

---

## 7. Mobile Responsive Spec

| Element | Desktop | Mobile (< 600px) |
|---------|---------|------------------|
| Murals strip | horizontal scroll, 10 figures | vertical or smaller horizontal, larger tap targets |
| Canvas editorial | alternating left/right, desktop width | single column, full-width images |
| Clothing slider | 2 visible on desktop | 1 visible, swipe gesture |
| Other masonry | multi-column grid | single column |
| Nav | horizontal | hamburger or stacked |
| Images | lazy load, native sizes | lazy load, capped max-width |

Breakpoints: 1440 / 900 / 600 / 375 (add 600 for tablet).

---

## 8. Animations Spec

- **Scroll reveals:** `Intersection Observer`; elements fade in + slide up when they enter viewport; staggered delay for grid items.
- **Entrance:** hero text and images fade/scale in on load.
- **Hover:** gallery items lift slightly; captions slide up.
- **Loading state:** skeleton placeholders while images load.
- **Prefers-reduced-motion:** respect `prefers-reduced-motion: reduce` by disabling motion.

Implementation: CSS keyframes + JS toggle of `.reveal` class via Intersection Observer; zero dependencies.

---

## 9. Vercel Config (`vercel.json`)

- Route `/api/upload` → `api/upload.js` (POST)
- Route `/api/images` → `api/images.js` (GET)
- Static assets served from root (`index.html`, `css/`, `js/`, `Images/`, `i18n/`, `public/`)
- Blob store binding for uploads
- KV binding for catalog

---

## 10. What's Left to the Builder

- Pillow/WebP conversion: **done in browser**, not server (Vercel functions have limited image libs).
- Vercel Blob + KV provisioning: user must enable in Vercel dashboard.
- Admin auth: simple token/password (to be specified).
- `data/images.json` seed: existing 362 entries migrated into KV on first deploy.
- Fill `i18n/hy.json` placeholders.

---

## Approved Decisions

1. ✅ Vercel Blob + KV approach
2. ✅ Admin auth: simple password gate
3. ✅ Admin image list: show thumbnails + delete button
4. ✅ `data/images.json`: fully replaced with KV (no fallback needed)
5. ✅ GitHub repo named "mmart" — user will add it to Vercel themselves

Once you approve, I'll write the implementation plan and start building.
