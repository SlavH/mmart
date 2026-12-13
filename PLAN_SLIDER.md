# Slider Gallery Plan — Replace grids with horizontal sliders

**Objective:** Replace the four vertical category grids (murals 146, canvas 78, clothing 11, other 127) with horizontal sliders so visitors swipe/click through work instead of scrolling long pages.

**Design concept — "Gallery Slider"**
- Each category: one horizontal slider track with image cards
- Cards: 4:5 aspect-ratio image + caption + date + medium
- Center card emphasized (slightly larger + shadow) on desktop; edges peek to show more exists
- Navigation: prev/next arrows on both sides + pagination dots below
- Interaction: click arrows, click dots, touch/swipe, left/right arrow keys
- Autoplay: none (user-controlled, respects reduced motion)
- Lazy loading: `loading="lazy"` on all images; no images load until slider initializes

**Responsive visible counts**
| Breakpoint | Murals | Canvas | Clothing | Other |
|---|---|---|---|---|
| >900px desktop | 3 visible | 3 visible | 2 visible | 3 visible |
| 560–900px tablet | 2 visible | 2 visible | 1 visible | 2 visible |
| <560px mobile | 1 visible | 1 visible | 1 visible | 1 visible |

**File changes**
1. `index.html` — replace `.murals-grid`, `.grid3`, `.clothing-grid`, `.other-grid` containers with `.slider-container` wrappers: `<button prev>`, `<div class="slider-track">`, `<button next>`, `<div class="slider-dots">`
2. `css/styles.css` — remove all grid rules for the four categories; add `.slider-container`, `.slider-track`, `.slider-card`, `.slider-nav`, `.slider-dot` styles; responsive width rules per breakpoint
3. `js/gallery.js` — replace renderers with slider builder: creates cards, appends to track, builds dots, wires arrows/dots/touch/keyboard/resize; track `transform: translateX()` for movement
4. `js/hero.js` — unchanged (hero images stay as-is)

**Verification**
- 362 figures render across 4 sliders, no broken images
- Slider moves on arrow click, dot click, swipe, and keyboard
- Visible count correct at 1440 / 900 / 560 / 375 px widths
- Dots highlight current position; last dot shows final group
- No horizontal overflow / layout shift

**Definition of done:** User can swipe or click through all 362 images horizontally without vertical scrolling through galleries.
