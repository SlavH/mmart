"use client"

/* Portfolio page restored to the original design system (portfolio.css),
   keeping the EdgeBlurMarqueeHero in the commission section at the bottom. */

import { useEffect, useMemo, useRef, useState } from "react"
import { EdgeBlurMarqueeHero } from "@/components/hero/edge-blur-marquee-hero"
import { WindowGrid } from "@/components/ui/window-grid"
import CardsRotateSlider from "@/components/ui/cards-rotate-slider"
import { StaggerTestimonials } from "@/components/ui/stagger-testimonials"
import { SiteFooter } from "@/components/ui/hexui-footer-4"
import { ParallaxColumns } from "@/components/ui/parallax-columns"
import { SitePreloader } from "@/components/site-preloader"
import { SiteHeader } from "@/components/site-header"
import { usePaintMask } from "@/lib/use-paint-mask"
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
  const heroBgRef = useRef<HTMLDivElement>(null)
  const heroCtaRef = usePaintMask<HTMLAnchorElement>()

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

  // Hero background parallax: the artwork drifts slower than the page while
  // scrolling from the hero into the murals. The background layer is
  // oversized (inset -22%) so it always stays covered.
  useEffect(() => {
    const bg = heroBgRef.current
    if (!bg) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let raf = 0
    const update = () => {
      raf = 0
      const section = bg.parentElement
      if (!section) return
      const rect = section.getBoundingClientRect()
      const progress = Math.max(0, Math.min(-rect.top, rect.height))
      bg.style.transform = `translate3d(0, ${(progress * 0.2).toFixed(1)}px, 0)`
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    update()
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const aboutHead = useMemo(() => {
    const text = t("about.head", lang)
    const words = text.trim().split(/\s+/)
    if (words.length < 4) return { main: text, accent: "" }
    return { main: words.slice(0, -2).join(" "), accent: words.slice(-2).join(" ") }
  }, [lang])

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
  const clothing = useMemo(() => byCat("clothing").sort((a, b) => (b.likes || 0) - (a.likes || 0)), [images])
  const other = useMemo(() => byCat("other").sort((a, b) => (b.likes || 0) - (a.likes || 0)), [images])

  // Two portrait works for the About artboard (palette + studio photo slots).
  const aboutImgs = useMemo(() => {
    const portraitFirst = [...other].sort((a, b) => {
      const pa = (a.w || 1) / (a.h || 1) < 1 ? 0 : 1
      const pb = (b.w || 1) / (b.h || 1) < 1 ? 0 : 1
      return pa - pb
    })
    return [portraitFirst[1] || portraitFirst[0], portraitFirst[2] || portraitFirst[1] || portraitFirst[0]]
  }, [other])

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    images.forEach((i) => (c[i.category] = (c[i.category] || 0) + 1))
    return c
  }, [images])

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

  // Murals rotate-slider cards. A capped subset keeps the pinned track a
  // reasonable length (each card adds ~43vw of horizontal travel).
  const muralSliderItems = useMemo(
    () => murals.slice(0, 16).map((img) => ({ src: DATA_ROOT + img.file, text: undefined })),
    [murals]
  )


  // Clothing cards: artwork image + short caption line.
  const clothingCardItems = useMemo(
    () =>
      clothing.map((img) => {
        const caption = cap(img).split("\n")[0].slice(0, 90)
        const date = img.date || ""
        return {
          image: DATA_ROOT + img.file,
          by: [caption, date].filter(Boolean).join(" · "),
        }
      }),
    [clothing, lang]
  )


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

  // Parallax collage items for the "other" section (stable identity).
  const parallaxItems = useMemo(
    () =>
      other.slice(0, 30).map((img) => ({
        src: DATA_ROOT + img.file,
        alt: cap(img) || img.file,
        aspect: img.w && img.h ? img.w / img.h : undefined,
      })),
    [other, lang]
  )

  return (
    <>
      <SitePreloader />
      <SiteHeader lang={lang} onLangChange={changeLang} />

      <main id="top">
        {/* Shared displacement filters for the painted buttons */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs>
            <filter id="painted-rough-gold" x="-8%" y="-40%" width="116%" height="180%">
              <feTurbulence type="fractalNoise" baseFrequency="0.05 0.3" numOctaves="3" seed="9" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
            </filter>
            <filter id="painted-rough-ig" x="-12%" y="-60%" width="124%" height="220%">
              <feTurbulence type="fractalNoise" baseFrequency="0.028 0.2" numOctaves="4" seed="17" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="13" />
            </filter>
          </defs>
        </svg>
        {/* Hero */}
        <section className="hero">
          <div ref={heroBgRef} className="hero-bg" aria-hidden="true" />
          <div className="hero-text">
            <p className="kicker">{T("hero.kicker")}</p>
            <h1>MMART<br />STUDIO</h1>
            <p className="tag">{T("hero.tag")}</p>
            <p className="hy">{HY.hero}</p>
            <p className="lede">{T("hero.lede")}</p>
            <div className="actions">
              <a ref={heroCtaRef} className="painted-btn painted-btn--gold" href="#contact">
                <span>{T("hero.cta_commission")}</span>
                <span className="hi" aria-hidden="true">{T("hero.cta_commission")}</span>
              </a>
              <a className="link" href="#murals">{T("hero.cta_work")}</a>
            </div>
          </div>
        </section>

        {/* Murals: pinned rotate slider (captions off) */}
        <section id="murals" data-reveal>
          <div className="head">
            <p className="kicker">{countText("murals.kicker_template", "murals")}</p>
            <h2>{T("murals.head")}</h2>
            <p className="hy">{HY.murals}</p>
          </div>
          <CardsRotateSlider images={muralSliderItems} showCaptions={false} />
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

        {/* Clothing: horizontally scrollable card row */}
        <section id="clothing" data-reveal>
          <div className="head row">
            <div>
              <p className="kicker">{countText("clothing.kicker_template", "clothing")}</p>
              <h2>{T("clothing.head")}</h2>
              <p className="hy">{HY.clothing}</p>
            </div>
          </div>
          <StaggerTestimonials items={clothingCardItems} autoplayMs={7000} />
        </section>

        {/* Other: parallax columns */}
        <section id="other" data-reveal>
          <div className="head">
            <p className="kicker">{T("other.kicker")}</p>
            <h2>{T("other.head")}</h2>
          </div>
          <div className="parallax-clip">
            <ParallaxColumns images={parallaxItems} />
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
          <StaggerTestimonials
            items={stepList.map((s) => ({
              testimonial: s.body,
              by: `${s.num} · ${s.head}`,
            }))}
            autoplayMs={7000}
          />
        </section>

        {/* About */}
        <section id="about" className="about" data-reveal aria-label="About MMART Studio">
          <div className="rule-top" aria-hidden="true" />
          <figure className="photo-palette">
            {aboutImgs[0] && (
              <img
                src={DATA_ROOT + aboutImgs[0].file}
                alt={cap(aboutImgs[0]) || aboutImgs[0].file}
                loading="lazy"
                width={aboutImgs[0].w}
                height={aboutImgs[0].h}
              />
            )}
          </figure>
          <figure className="photo-studio">
            {aboutImgs[1] && (
              <img
                src={DATA_ROOT + aboutImgs[1].file}
                alt={cap(aboutImgs[1]) || aboutImgs[1].file}
                loading="lazy"
                width={aboutImgs[1].w}
                height={aboutImgs[1].h}
              />
            )}
          </figure>
          <div className="rule-bottom" aria-hidden="true" />
          <div className="editorial-col">
            <p className="eyebrow">{T("about.kicker")}</p>
            <h2 className="headline">
              {aboutHead.main}
              {aboutHead.accent && (
                <>
                  <br />
                  <span className="accent">{aboutHead.accent}</span>
                </>
              )}
            </h2>
            <div className="body-copy">
              <p>{T("about.p1")}</p>
              <p>{T("about.p2")}</p>
              <p>
                {T("about.p3")
                  .replace("{murals}", String(counts.murals || 0))
                  .replace("{canvas}", String(counts.canvas || 0))
                  .replace("{clothing}", String(counts.clothing || 0))}
              </p>
            </div>
            <p className="sub-eyebrow">{T("contact.kicker")}</p>
            <p className="philosophy-copy">{T("about.p4")}</p>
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
              buttonClassName="painted-btn painted-btn--ig"
              headlineColor="#eeeee6"
              backdropOpacity={90}
            />
          </div>
          <p className="small">{T("contact.small")}</p>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
