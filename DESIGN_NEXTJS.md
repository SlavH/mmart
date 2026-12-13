# Design Doc: MMART STUDIO — Next.js + shadcn/ui Migration

**Project:** MMART STUDIO portfolio  
**Location:** `/home/user/Desktop/mmart_site/` (restructured as Next.js project)  
**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Vercel Blob + Vercel KV  
**Deploy target:** Vercel via GitHub repo "mmart"  
**Status:** Approved

---

## Approved Decisions

1. ✅ Stack: Next.js App Router + TypeScript + Tailwind + shadcn/ui
2. ✅ Component path: `components/ui` (shadcn default)
3. ✅ Admin auth: simple password via `ADMIN_PASSWORD` env var
4. ✅ `data/images.json`: seed into KV on first deploy, then retire
5. ✅ EdgeBlurMarqueeHero: uses **canvas images** (category "canvas") for the commission hero section

---

## Project Structure

```
mmart/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── admin/
│   │   └── page.tsx
│   └── api/
│       ├── upload/
│       │   └── route.ts
│       └── images/
│           └── route.ts
├── components/
│   ├── ui/
│   ├── gallery/
│   ├── hero/
│   │   └── edge-blur-marquee-hero.tsx
│   └── admin/
├── lib/
├── public/
├── i18n/
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
├── package.json
├── vercel.json
└── .env.local
```
