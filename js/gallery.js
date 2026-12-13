/* gallery.js — four distinct gallery designs, one per category.
   Images live in Images/ (the cleaned archive); this file is the
   local dev "database" that can later be swapped for Supabase queries. */
const GALLERY = (() => {
  const DATA_ROOT = "Images/";
  let images = [];

  const fmtNum = (n) => n.toLocaleString();

  const escapeHtml = (s) => String(s || "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---- shared card markup (image slot + caption) ---- */
  const imgSlot = (img) => {
    const { w, h } = img;
    const ratio = w / h;
    const cls = ratio < 0.86 ? "r45" : "";
    return `
<div class="slot has">
  <img class="gallery-img ${cls}" src="${DATA_ROOT}${img.file}" alt="${escapeHtml(img.caption || img.file)}"
       loading="lazy" decoding="async" width="${w}" height="${h}">
</div>`;
  };

  const captionHtml = (img) => `
<figcaption>${escapeHtml(img.caption || "")}<em>${escapeHtml(img.date)}</em></figcaption>`;

  const card = (img) => `
<figure>
  ${imgSlot(img)}
  ${captionHtml(img)}
</figure>`;

  /* ---- helpers to pick images by category & criteria ---- */
  const byCat = (cat) => images.filter((i) => i.category === cat);
  const portrait = (i) => i.w / i.h < 0.86;

  /* ============ 1. Murals: Featured Hero + Supporting Strip ============ */
  const renderMurals = (list) => {
    const track = document.getElementById("mural-strip-track");
    const heroImg = document.querySelector("[data-mural-hero]");
    if (!track || !heroImg) return;

    const port = list.filter(portrait).sort((a, b) => b.likes - a.likes);
    const featured = port[0];
    const strip = port.slice(1, 11); // 10 strip images

    // Set hero
    heroImg.src = DATA_ROOT + featured.file;
    heroImg.alt = featured.caption || featured.file;
    heroImg.width = featured.w;
    heroImg.height = featured.h;

    // Render strip
    track.innerHTML = strip.map((img, idx) => `
      <figure class="${idx === 0 ? "active" : ""}" data-strip-idx="${idx}">
        <div class="slot has">
          <img class="gallery-img" src="${DATA_ROOT}${img.file}" alt="${escapeHtml(img.caption || img.file)}"
               loading="lazy" decoding="async" width="${img.w}" height="${img.h}">
        </div>
      </figure>
    `).join("");

    // Click strip image → swap hero
    track.querySelectorAll("figure").forEach((fig, idx) => {
      fig.addEventListener("click", () => {
        const target = strip[idx];
        heroImg.src = DATA_ROOT + target.file;
        heroImg.alt = target.caption || target.file;
        heroImg.width = target.w;
        heroImg.height = target.h;
        track.querySelectorAll("figure").forEach(f => f.classList.remove("active"));
        fig.classList.add("active");
      });
    });

    // Strip scroll arrows
    const prev = document.querySelector(".strip-prev");
    const next = document.querySelector(".strip-next");
    const step = () => track.scrollBy({ left: track.clientWidth * 0.85, behavior: "smooth" });
    if (next) next.addEventListener("click", step);
    if (prev) prev.addEventListener("click", () => track.scrollBy({ left: -track.clientWidth * 0.85, behavior: "smooth" }));
  };

  /* ============ 2. Canvas: Editorial Vertical Scroll (alternating) ============ */
  const renderCanvas = (list) => {
    const container = document.getElementById("canvas-editorial");
    if (!container) return;
    const port = list.filter(portrait).sort((a, b) => b.likes - a.likes).slice(0, 16);
    // Deduplicate by file path to prevent rendering the same image twice
    const seen = new Set();
    const uniquePort = port.filter(img => {
      if (seen.has(img.file)) return false;
      seen.add(img.file);
      return true;
    });
    let html = "";
    uniquePort.forEach((img, i) => {
      const align = i % 2 === 0 ? "left" : "right";
      html += `
      <div class="editorial-item">
        <div class="editorial-img ${align}">
          ${imgSlot(img)}
        </div>
        <div class="editorial-caption ${align}">
          ${captionHtml(img)}
        </div>
      </div>`;
    });
    container.innerHTML = html;
  };

  /* ============ 3. Clothing: Swipe Slider / Lookbook ============ */
  const renderClothing = (list) => {
    const track = document.getElementById("clothing-track");
    const dots = document.getElementById("clothing-dots");
    if (!track || !dots) return;
    const port = list.filter(portrait).sort((a, b) => b.likes - a.likes);
    let activeIdx = 0;
    const visibleDesktop = 2;
    const visibleMobile = 1;

    const render = () => {
      const w = window.innerWidth;
      const visible = w > 900 ? visibleDesktop : w > 560 ? visibleDesktop : visibleMobile;
      const maxStart = Math.max(0, port.length - visible);
      activeIdx = Math.min(activeIdx, maxStart);
      const visibleImgs = port.slice(activeIdx, activeIdx + visible);

      track.innerHTML = visibleImgs.map((img, i) => `
        <figure class="${i === 0 ? "center" : ""}">
          <div class="slot has">
            <img class="gallery-img" src="${DATA_ROOT}${img.file}" alt="${escapeHtml(img.caption || img.file)}"
                 loading="lazy" decoding="async" width="${img.w}" height="${img.h}">
          </div>
          <figcaption>${escapeHtml(img.caption || "")}<em>${escapeHtml(img.date)}</em></figcaption>
        </figure>
      `).join("");

      dots.innerHTML = port.slice(0, Math.ceil(port.length / visible)).map((_, d) => `
        <button class="slider-dot${d === Math.floor(activeIdx / visible) ? " active" : ""}" data-dot="${d}"></button>
      `).join("");

      // Center class handling via IntersectionObserver-like manual check
      const figures = track.querySelectorAll("figure");
      figures.forEach((f, i) => {
        const rect = f.getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        const centerX = trackRect.left + trackRect.width / 2;
        const figCenterX = rect.left + rect.width / 2;
        if (Math.abs(figCenterX - centerX) < rect.width / 2) {
          f.classList.add("center");
        } else {
          f.classList.remove("center");
        }
      });
    };

    render();

    // Arrows
    const prev = document.querySelector(".slider-prev");
    const next = document.querySelector(".slider-next");
    const w = window.innerWidth;
    const visible = w > 900 ? 2 : 1;
    const step = () => {
      activeIdx = Math.min(activeIdx + visible, port.length - visible);
      render();
    };
    if (next) next.addEventListener("click", step);
    if (prev) prev.addEventListener("click", () => {
      activeIdx = Math.max(activeIdx - visible, 0);
      render();
    });

    // Dots
    dots.addEventListener("click", (e) => {
      const dot = e.target.closest("[data-dot]");
      if (!dot) return;
      const d = parseInt(dot.getAttribute("data-dot"), 10);
      const v = window.innerWidth > 900 ? 2 : 1;
      activeIdx = d * v;
      render();
    });

    // Swipe support
    let startX = 0;
    track.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", (e) => {
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      const v = window.innerWidth > 900 ? 2 : 1;
      if (diff > 50) { activeIdx = Math.min(activeIdx + v, port.length - v); render(); }
      if (diff < -50) { activeIdx = Math.max(activeIdx - v, 0); render(); }
    }, { passive: true });

    window.addEventListener("resize", render);
  };

  /* ============ 4. Other: Masonry Collage ============ */
  const renderOther = (list) => {
    const container = document.getElementById("other-masonry");
    if (!container) return;
    const others = list.sort((a, b) => b.likes - a.likes).slice(0, 30);
    const cells = ["cell-tall", "cell-wide", "cell-square", "cell-tall", "cell-wide", "cell-square", "cell-tall"];
    let html = "";
    others.forEach((img, i) => {
      const cell = cells[i % cells.length];
      html += `<figure class="${cell}">${card(img)}</figure>`;
    });
    container.innerHTML = html;
  };

  /* ============ section head counts ============ */
  const setCounts = (counts) => {
    const set = (sel, key) => {
      const el = document.querySelector(sel);
      if (!el) return;
      const t = el.textContent;
      el.textContent = t.replace(/\d+ works/, `${fmtNum(counts[key] || 0)} works`)
                        .replace(/\d+ работ/, `${fmtNum(counts[key] || 0)} работ`);
    };
    set("#murals .kicker", "murals");
    set("#canvas .kicker", "canvas");
    set("#clothing .kicker", "clothing");
    const p3 = document.querySelector("[data-i18n='about.p3']");
    if (p3) {
      p3.textContent = p3.textContent
        .replace(/\d+ murals/, `${fmtNum(counts.murals || 0)} murals`)
        .replace(/\d+ canvases/, `${fmtNum(counts.canvas || 0)} canvases`)
        .replace(/\d+ pieces of clothing/, `${fmtNum(counts.clothing || 0)} pieces of clothing`);
    }
  };

  const init = async () => {
    try {
      const res = await fetch("/api/images", { cache: "no-store" });
      if (!res.ok) throw new Error("API images not found");
      images = await res.json();
    } catch (e) {
      console.warn("gallery load failed", e);
      // Fallback to static JSON for local development
      try {
        const res = await fetch("data/images.json", { cache: "no-store" });
        images = await res.json();
      } catch (e2) {
        console.warn("static fallback failed", e2);
        return;
      }
    }

    const counts = {};
    for (const img of images) {
      counts[img.category] = (counts[img.category] || 0) + 1;
    }

    renderMurals(byCat("murals"));
    renderCanvas(byCat("canvas"));
    renderClothing(byCat("clothing"));
    renderOther(byCat("other"));
    setCounts(counts);
  };

  return { init, images: () => images };
})();

document.addEventListener("DOMContentLoaded", () => GALLERY.init());
