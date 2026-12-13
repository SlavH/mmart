# Implementation Plan: Mobile Responsive + Admin Panel (EN/HY) + Animations

**Objective:** MMART STUDIO portfolio with mobile-responsive galleries, a password-gated admin panel (EN/HY) that uploads WebP 90% images to Vercel Blob with metadata in Vercel KV, scroll animations, and the catalog fully served from KV — ready to push to GitHub repo "mmart" for Vercel deployment.

---

## Phase 1: Foundation — Animations & Mobile CSS

### Task 1.1: Create `js/animations.js` — Intersection Observer scroll reveals
- File: `js/animations.js` (new)
- Code: `IntersectionObserver` that adds `.reveal` class to elements with `data-reveal` attribute; staggered delay for grid children; respects `prefers-reduced-motion`; fade-in + slide-up keyframes
- Verification: `node -c js/animations.js` passes (syntax check); file exists

### Task 1.2: Add animation keyframes to `css/styles.css`
- File: `css/styles.css`
- Code: `@keyframes fadeInUp`, `.reveal` class, `.revealed` active state, `.stagger` children delays, `prefers-reduced-motion` override
- Verification: CSS parses without errors; keyframes present in file

### Task 1.3: Hook animations into `index.html`
- File: `index.html`
- Code: Add `data-reveal` attributes to section headings, gallery containers, hero text; load `js/animations.js` at bottom of body
- Verification: `grep -c "data-reveal" index.html` > 0; script tag present

### Task 1.4: Mobile-responsive CSS — breakpoints + touch targets
- File: `css/styles.css`
- Code: Add 600px breakpoint; canvas editorial single column on mobile; clothing slider 1 visible + swipe; masonry single column; nav hamburger/stacked; min 44px tap targets; image max-width 100%
- Verification: Resize browser to 375px width; verify no horizontal scroll; gallery items stack vertically

---

## Phase 2: Admin Panel (EN/HY)

### Task 2.1: Create `public/admin.html` — Admin UI
- File: `public/admin.html` (new)
- Code: Password gate (simple input), EN/HY language toggle, section dropdown (murals/canvas/clothing/other), image file input, two caption fields (English + Armenian), upload button, image list container
- Verification: File exists; opens in browser; all form fields present

### Task 2.2: Create `public/admin.css` — Admin styles
- File: `public/admin.css` (new)
- Code: Password form centered, form grid layout, two caption fields side-by-side on desktop stacked on mobile, image thumbnail grid, delete button styling, mobile-responsive
- Verification: CSS parses; admin form looks correct on desktop and mobile widths

### Task 2.3: Create `public/admin.js` — Admin logic
- File: `public/admin.js` (new)
- Code: Password check (simple), canvas WebP 90% conversion before upload, POST to `/api/upload`, fetch `/api/images` to list, render thumbnails grouped by section, delete via `/api/upload?id=`, EN/HY toggle
- Verification: `node -c public/admin.js` passes; canvas conversion produces WebP blob; upload form submits

### Task 2.4: Link admin from `index.html`
- File: `index.html`
- Code: Add admin link (obscure URL like `/admin.html`), password gate entry
- Verification: Link present; clicking navigates to admin.html

---

## Phase 3: Vercel API Routes

### Task 3.1: Create `api/upload.js` — Upload endpoint
- File: `api/upload.js` (new)
- Code: Vercel Serverless Function; receives multipart form (image + section + caption_en + caption_hy); stores image in Vercel Blob as WebP; writes metadata to Vercel KV; supports GET list and DELETE
- Verification: Function deploys without syntax errors; returns JSON on test call

### Task 3.2: Create `api/images.js` — Catalog endpoint
- File: `api/images.js` (new)
- Code: Vercel Serverless Function; reads all catalog entries from Vercel KV; returns JSON array matching `images.json` shape
- Verification: Returns JSON array; matches expected image object shape (file, category, caption, date, likes, w, h)

### Task 3.3: Create `vercel.json` — Routing config
- File: `vercel.json` (new)
- Code: Route `/api/upload` → `api/upload.js`, `/api/images` → `api/images.js`; static assets from root; Blob + KV bindings
- Verification: `vercel dev` or `vercel build` parses config

---

## Phase 4: Gallery — Read from KV API

### Task 4.1: Update `js/gallery.js` — Fetch catalog from API
- File: `js/gallery.js`
- Code: Replace static `data/images.json` import with `fetch("/api/images")`; keep `imgSlot()`/`captionHtml()`/`card()` split (no duplicate rendering); all four renderers use fetched data
- Verification: Canvas gallery shows 16 unique images (0 duplicates); all categories render

### Task 4.2: Remove `data/images.json` dependency
- File: `js/gallery.js`, `index.html`
- Code: Remove static JSON import; gallery loads from `/api/images` on page load
- Verification: Site loads gallery images from API; no 404 on `data/images.json`

---

## Phase 5: Translations

### Task 5.1: Fill `i18n/hy.json` — Complete Armenian translations
- File: `i18n/hy.json`
- Code: Replace all `[[HY TODO: ...]]` placeholders with Armenian translations matching `en.json` structure
- Verification: `[[HY TODO` count = 0 in file; language switcher shows Armenian correctly

### Task 5.2: Add admin strings to `i18n/en.json` and `i18n/hy.json`
- File: `i18n/en.json`, `i18n/hy.json`
- Code: Add strings for admin panel (upload, caption, section, delete, password, etc.)
- Verification: All admin UI strings have EN and HY entries

---

## Phase 6: Git & GitHub Prep

### Task 6.1: Initialize local git repo
- Command: `cd /home/user/Desktop/mmart_site && git init && git add -A && git commit -m "Initial: portfolio with admin panel, mobile, animations"`
- Verification: `git log` shows commit; `git status` clean

### Task 6.2: Create GitHub repo instructions (manual)
- Output: Provide user with exact commands to create repo "mmart" on GitHub and push
- Verification: User confirms repo exists at github.com/<user>/mmart

---

## Dependencies (order matters)

1. Task 1.1 → 1.2 → 1.3 → 1.4 (animations + mobile CSS build on each other)
2. Task 2.1 → 2.2 → 2.3 → 2.4 (admin UI → styles → logic → link)
3. Task 3.1 → 3.2 → 3.3 (API routes → config)
4. Task 4.1 → 4.2 (gallery reads from API; needs Task 3.1/3.2)
5. Task 5.1 → 5.2 (translations independent)
6. Task 6.1 → 6.2 (git last, after all code)

---

## Final Verification

- [ ] Site loads at `http://127.0.0.1:8099/` with all 4 galleries
- [ ] Canvas gallery: 16 images, 0 duplicates
- [ ] Mobile width (375px): no horizontal scroll, galleries stack
- [ ] Scroll animations: elements fade in on scroll
- [ ] Admin panel: password gate works, upload converts to WebP 90%, two caption fields saved
- [ ] `/api/images` returns catalog JSON from KV
- [ ] `i18n/hy.json` has 0 `[[HY TODO` placeholders
- [ ] Git repo initialized locally with all changes committed
