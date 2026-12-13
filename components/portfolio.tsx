"use client"

/* Portfolio page restored to the original design system (portfolio.css),
   keeping the EdgeBlurMarqueeHero in the commission section at the bottom. */

import { useEffect, useMemo, useState } from "react"
import { EdgeBlurMarqueeHero } from "@/components/hero/edge-blur-marquee-hero"
import { WindowGrid } from "@/components/ui/window-grid"
import { t, type Language } from "@/lib/translations"
import enJson from "@/i18n/en.json"
import hyJson from "@/i18n/hy.json"
import ruJson from "@/i18n/ru.json"

interface Img {
  id: string
  file: string
  category: string
  caption?: string
  caption_hy?: string
  date?: string
  likes?: number
  w?: number
  h?: number
}

const DATA_ROOT = "/Images/"
const IG_URL = "https://instagram.com/_mm_art.1/"

const esc = (s?: string) =>
  String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

/* Correct Armenian subtitles for the .hy lines */
const HY = {
  hero: "Պատեր, կտավներ և այն, ինչ նրանց միջև է։",
  murals: "Որմնանկարներ",
  canvas: "Կտավներ",
  clothing: "Ձեռքով ներկված հագուստ",
  process: "Ինչպես է աշխատում պատվերը",
  about: "Ստուդիայի մասին",
  contact: "Պատմեք ձեր պատի մասին",
}


export function Portfolio() {  const [images, setImages] = useState<Img[]>([])
  const [lang, setLang] = useState<Language>("en")
  const [menuOpen, setMenuOpen] = useState(false)
  const [muralHeroIdx, setMuralHeroIdx] = useState(0)
  const [clothIdx, setClothIdx] = useState(0)

  useEffect(() => {
    const stored = localStorage.getItem("mmart_lang") as Language | null
    if (stored === "en" || stored === "hy" || stored === "ru") setLang(stored)

    fetch("/api/images", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then(setImages)
      .catch(() => setImages([]))
  }, [])

  // Scroll reveals for sections marked data-reveal.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"))
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      els.forEach((el) => el.classList.add("revealed"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed")
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0, rootMargin: "0px 0px -40px 0px" }
    )
    els.forEach((el) => io.observe(el))
    // Failsafe: never leave content hidden.
    const failsafe = setTimeout(() => els.forEach((el) => el.classList.add("revealed")), 4000)
    return () => {
      io.disconnect()
      clearTimeout(failsafe)
    }
  }, [])

  const changeLang = (next: Language) => {
    setLang(next)
    localStorage.setItem("mmart_lang", next)
  }

  const T = (key: string) => t(key, lang)
  const byCat = (cat: string) => images.filter((i) => i.category === cat)
  const portrait = (i: Img) => (i.w || 1) / (i.h || 1) < 0.86
  const cap = (i: Img) => (lang === "hy" ? i.caption_hy || i.caption || "" : i.caption || i.caption_hy || "")

  const murals = useMemo(() => byCat("murals").filter(portrait).sort((a, b) => (b.likes || 0) - (a.likes || 0)), [images])
  const canvas = useMemo(() => byCat("canvas").filter(portrait).sort((a, b) => (b.likes || 0) - (a.likes || 0)), [images])
  const clothing = useMemo(() => byCat("clothing").filter(portrait).sort((a, b) => (b.likes || 0) - (a.likes || 0)), [images])
  const other = useMemo(() => byCat("other").sort((a, b) => (b.likes || 0) - (a.likes || 0)), [images])

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    images.forEach((i) => (c[i.category] = (c[i.category] || 0) + 1))
    return c
  }, [images])

  /* ---------------- shared markup ---------------- */

  const imgSlot = (img: Img) => {
    const ratio = (img.w || 1) / (img.h || 1)
    const cls = ratio < 0.86 ? "r45" : ""
    return (
      <div className="slot has">
        <img
          className={`gallery-img ${cls}`}
          src={DATA_ROOT + img.file}
          alt={cap(img) || img.file}
          loading="lazy"
          decoding="async"
          width={img.w || undefined}
          height={img.h || undefined}
        />
      </div>
    )
  }

  const captionHtml = (img: Img) => (
    <figcaption>
      {esc(cap(img))}
      <em>{esc(img.date)}</em>
    </figcaption>
  )

  const card = (img: Img) => (
    <figure>
      {imgSlot(img)}
      {captionHtml(img)}
    </figure>
  )

  /* ---------------- marquee rows (canvas images) ---------------- */

  const rowImages = useMemo(() => {
    const list = canvas.slice(0, 21)
    if (!list.length) return []
    const rows: { src: string; alt?: string }[][] = [[], [], []]
    list.forEach((img, i) => {
      rows[i % 3].push({ src: DATA_ROOT + img.file, alt: cap(img) || img.file })
    })
    return rows
  }, [canvas, lang])

  const heroImg = murals[0]
  const muralStrip = murals.slice(1, 11)
  const muralFeatured = murals[muralHeroIdx] || murals[0]

  const visibleClothing = 2
  const maxCloth = Math.max(0, clothing.length - visibleClothing)
  const clothVisible = clothing.slice(clothIdx, clothIdx + visibleClothing)


  // Stable identity across renders: WindowGrid reverts and restarts its GSAP
  // animations whenever the items array changes, so it must not be rebuilt
  // on unrelated state updates.
  const windowItems = useMemo(
    () =>
      canvas.slice(0, 16).map((img) => ({
        src: DATA_ROOT + img.file,
        alt: cap(img) || img.file,
        title: cap(img) || img.file,
      })),
    [canvas, lang]
  )

  const stepList = useMemo(() => {
    const dict = lang === "hy" ? hyJson : lang === "ru" ? ruJson : enJson
    const steps = (dict as { process?: { steps?: { num: string; head: string; body: string }[] } })?.process?.steps
    if (Array.isArray(steps) && steps.length) return steps
    return [
      { num: "1", head: "Conversation", body: "" },
      { num: "2", head: "Sketch", body: "" },
      { num: "3", head: "Painting on site", body: "" },
      { num: "4", head: "Finish", body: "" },
    ]
  }, [lang])

  const countText = (key: string, cat: string) =>
    T(key).replace("{count}", String(counts[cat] || 0))

  const cells = ["cell-tall", "cell-wide", "cell-square", "cell-tall", "cell-wide", "cell-square", "cell-tall"]

  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">
          MMART STUDIO
        </a>
        <button
          className="menu"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? "×" : "Menu"}
        </button>
        <nav id="nav" className={menuOpen ? "open" : ""}>
          <a href="#murals" onClick={() => setMenuOpen(false)}>{T("nav.murals")}</a>
          <a href="#canvas" onClick={() => setMenuOpen(false)}>{T("nav.canvas")}</a>
          <a href="#clothing" onClick={() => setMenuOpen(false)}>{T("nav.clothing")}</a>
          <a href="#process" onClick={() => setMenuOpen(false)}>{T("nav.process")}</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>{T("nav.about")}</a>
          <a className="navcta" href="#contact" onClick={() => setMenuOpen(false)}>{T("nav.commission")}</a>
          <span className="lang-switch" style={{ display: "flex", gap: 8, marginLeft: 12 }}>
            {(["en", "hy", "ru"] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => changeLang(l)}
                style={{
                  textTransform: "uppercase",
                  fontSize: 12,
                  letterSpacing: "0.08em",
                  padding: "2px 8px",
                  borderRadius: 999,
                  border: "1px solid var(--line)",
                  background: lang === l ? "var(--acc)" : "transparent",
                  color: lang === l ? "#000" : "var(--grey)",
                  cursor: "pointer",
                }}
              >
                {l}
              </button>
            ))}
          </span>
        </nav>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="hero-art">
            <div className="hero-img hero-overlap">
              <div className="slot has">
                {heroImg && (
                  <img
                    className={`gallery-img ${portrait(heroImg) ? "r45" : ""}`}
                    src={DATA_ROOT + heroImg.file}
                    alt={cap(heroImg) || heroImg.file}
                    loading="lazy"
                    width={heroImg.w}
                    height={heroImg.h}
                  />
                )}
              </div>
            </div>
          </div>
          <div className="hero-text">
            <p className="kicker">{T("hero.kicker")}</p>
            <h1>MMART<br />STUDIO</h1>
            <p className="tag">{T("hero.tag")}</p>
            <p className="hy">{HY.hero}</p>
            <p className="lede">{T("hero.lede")}</p>
            <div className="actions">
              <a className="btn" href="#contact">{T("hero.cta_commission")}</a>
              <a className="link" href="#murals">{T("hero.cta_work")}</a>
            </div>
          </div>
        </section>

        {/* Murals: hero + strip */}
        <section id="murals" data-reveal>
          <div className="head">
            <p className="kicker">{countText("murals.kicker_template", "murals")}</p>
            <h2>{T("murals.head")}</h2>
            <p className="hy">{HY.murals}</p>
          </div>
          <div className="mural-hero-strip">
            <div className="mural-hero">
              <div className="slot has">
                {muralFeatured && (
                  <img
                    className={`gallery-img ${portrait(muralFeatured) ? "r45" : ""}`}
                    src={DATA_ROOT + muralFeatured.file}
                    alt={cap(muralFeatured) || muralFeatured.file}
                    loading="lazy"
                    width={muralFeatured.w}
                    height={muralFeatured.h}
                  />
                )}
              </div>
            </div>
            <div className="mural-strip">
              <div className="strip-track">
                {muralStrip.map((img, idx) => (
                  <figure
                    key={img.file}
                    className={muralHeroIdx === idx + 1 ? "active" : ""}
                    onClick={() => setMuralHeroIdx(idx + 1)}
                  >
                    {imgSlot(img)}
                  </figure>
                ))}
              </div>
              <button
                className="strip-arrow strip-prev"
                aria-label="Previous"
                onClick={() => {
                  const el = document.querySelector(".strip-track")
                  if (el) el.scrollBy({ left: -el.clientWidth * 0.85, behavior: "smooth" })
                }}
              >
                ‹
              </button>
              <button
                className="strip-arrow strip-next"
                aria-label="Next"
                onClick={() => {
                  const el = document.querySelector(".strip-track")
                  if (el) el.scrollBy({ left: el.clientWidth * 0.85, behavior: "smooth" })
                }}
              >
                ›
              </button>
            </div>
          </div>
          <p className="more">{countText("murals.more", "murals")}</p>
        </section>

        {/* Canvas: window-grid collage */}
        <section id="canvas" data-reveal>
          <div className="head">
            <p className="kicker">{countText("canvas.kicker_template", "canvas")}</p>
            <h2>{T("canvas.head")}</h2>
            <p className="hy">{HY.canvas}</p>
          </div>
          <WindowGrid
            items={windowItems}
            start={0.26}
            duration={1.4}
            className="text-[var(--ink)]"
          />
          <p className="more">{countText("canvas.more", "canvas")}</p>
        </section>

        {/* Clothing: slider */}
        <section id="clothing" data-reveal>
          <div className="head row">
            <div>
              <p className="kicker">{countText("clothing.kicker_template", "clothing")}</p>
              <h2>{T("clothing.head")}</h2>
              <p className="hy">{HY.clothing}</p>
            </div>
          </div>
          <div className="lookbook-slider">
            <div className="slider-track">
              {clothVisible.map((img, i) => (
                <figure key={img.file} className={i === 0 ? "center" : ""}>
                  {imgSlot(img)}
                  {captionHtml(img)}
                </figure>
              ))}
            </div>
            <button
              className="slider-arrow slider-prev"
              aria-label="Previous"
              onClick={() => setClothIdx((v) => Math.max(0, v - visibleClothing))}
            >
              ‹
            </button>
            <button
              className="slider-arrow slider-next"
              aria-label="Next"
              onClick={() => setClothIdx((v) => Math.min(maxCloth, v + visibleClothing))}
            >
              ›
            </button>
            <div className="slider-dots">
              {Array.from({ length: Math.ceil(clothing.length / visibleClothing) }).map((_, d) => (
                <button
                  key={d}
                  className={`slider-dot${Math.floor(clothIdx / visibleClothing) === d ? " active" : ""}`}
                  onClick={() => setClothIdx(d * visibleClothing)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Other: masonry */}
        <section id="other" data-reveal>
          <div className="head">
            <p className="kicker">{T("other.kicker")}</p>
            <h2>{T("other.head")}</h2>
          </div>
          <div className="masonry-collage">
            {other.slice(0, 30).map((img, i) => (
              <figure className={cells[i % cells.length]} key={img.file}>
                {card(img)}
              </figure>
            ))}
          </div>
        </section>

        {/* Quote */}
        <section className="quote" data-reveal>
          <blockquote>{T("quote")}</blockquote>
        </section>

        {/* Process */}
        <section id="process" data-reveal>
          <div className="head">
            <p className="kicker">{T("process.kicker")}</p>
            <h2>{T("process.head")}</h2>
            <p className="hy">{HY.process}</p>
          </div>
          <ol className="steps">
            {stepList.map((s) => (
              <li key={s.num}>
                <span className="num">{s.num}</span>
                <h3>{s.head}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* About */}
        <section id="about" className="about" data-reveal>
          <div className="about-img">
            <div className="slot has">
              {other[1] && (
                <img
                  className="gallery-img"
                  src={DATA_ROOT + other[1].file}
                  alt={cap(other[1]) || other[1].file}
                  loading="lazy"
                  width={other[1].w}
                  height={other[1].h}
                />
              )}
            </div>
          </div>
          <div className="about-text">
            <p className="kicker">{T("about.kicker")}</p>
            <h2>{T("about.head")}</h2>
            <p className="hy">{HY.about}</p>
            <p>{T("about.p1")}</p>
            <p>{T("about.p2")}</p>
            <p>
              {T("about.p3")
                .replace("{murals}", String(counts.murals || 0))
                .replace("{canvas}", String(counts.canvas || 0))
                .replace("{clothing}", String(counts.clothing || 0))}
            </p>
            <p>{T("about.p4")}</p>
          </div>
        </section>

        {/* Commission / Contact with the marquee */}
        <section id="contact" className="cta" data-reveal>
          <p className="kicker">{T("contact.kicker")}</p>
          <h2>{T("contact.head")}</h2>
          <p className="hy">{HY.contact}</p>
          <div style={{ height: 420, margin: "40px 0 8px", position: "relative", overflow: "hidden" }}>
            <EdgeBlurMarqueeHero
              rowImages={rowImages}
              rows={3}
              speed={30}
              draggable
              cardWidth={280}
              cardHeight={210}
              phoneCardWidth={150}
              phoneCardHeight={112}
              cardGap={20}
              rowGap={20}
              radius={14}
              background="#0e0a0a"
              headline={T("contact.head")}
              subheadline=""
              buttonText={T("contact.ig")}
              buttonHref={IG_URL}
              buttonNewTab
              headlineColor="#eeeee6"
              buttonColor="#e0694a"
              buttonTextColor="#000000"
              backdropOpacity={90}
            />
          </div>
          <p className="lede">{T("contact.lede")}</p>
          <div className="actions">
            <a className="btn" id="ig" href={IG_URL} target="_blank" rel="noopener noreferrer">
              {T("contact.ig")}
            </a>
          </div>
          <p className="small">{T("contact.small")}</p>
        </section>
      </main>

      <footer>
        <span>{T("footer.studio")}</span>
        <span>{T("footer.city")}</span>
        <span>{T("footer.year")}</span>
      </footer>
    </>
  )
}
