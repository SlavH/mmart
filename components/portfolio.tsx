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
import { TextReveal } from "@/components/ui/text-reveal"
import { SitePreloader } from "@/components/site-preloader"
import { SiteHeader } from "@/components/site-header"
import { usePaintMask } from "@/lib/use-paint-mask"
import { t, type Language } from "@/lib/translations"
import { imgSrc, imgVariant } from "@/lib/images"

interface Img {
  id: string
  file: string
  category: string
  caption?: string
  caption_hy?: string
  caption_ru?: string
  date?: string
  likes?: number
  w?: number
  h?: number
}

const IG_URL = "https://instagram.com/_mm_art.1/"

const esc = (s?: string) =>
  String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

export function Portfolio({ initialLang = "en" }: { initialLang?: Language }) {
  const [images, setImages] = useState<Img[]>([])
  const [lang, setLang] = useState<Language>(initialLang)
  const [showVideo, setShowVideo] = useState(false)
  const heroBgRef = useRef<HTMLDivElement>(null)
  const heroCtaRef = usePaintMask<HTMLAnchorElement>()

  useEffect(() => {
    const stored = localStorage.getItem("mmart_lang") as Language | null
    if (stored === "en" || stored === "hy" || stored === "ru") setLang(stored)
    // First visit: keep the IP-based guess so the admin panel follows it too.
    else localStorage.setItem("mmart_lang", initialLang)

    fetch("/api/images", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then(setImages)
      .catch(() => setImages([]))
  }, [])

  // Wide screens get the 4K idle video; phones get a sharp 4K still, because
  // mobile decoders cap H.264 at 1080p anyway and the video is 20 MB.
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const mq = window.matchMedia("(min-width: 821px)")
    const update = () => setShowVideo(mq.matches && !conn?.saveData)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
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
    // Reduced motion: keep the still poster, don't run the idle video.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bg.querySelector("video")?.pause()
      return
    }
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
  const cap = (i: Img) =>
    lang === "hy"
      ? i.caption_hy || i.caption || ""
      : lang === "ru"
        ? i.caption_ru || i.caption || ""
        : i.caption || ""

  const murals = useMemo(() => byCat("murals"), [images])
  const canvas = useMemo(() => byCat("canvas"), [images])
  const clothing = useMemo(() => byCat("clothing"), [images])
  const other = useMemo(() => byCat("other"), [images])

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
    const list = canvas
    if (!list.length) return []
    const rows: { src: string; alt?: string }[][] = [[], [], []]
    list.forEach((img, i) => {
      rows[i % 3].push({ src: imgVariant(img.file, 640), alt: cap(img) })
    })
    return rows
  }, [canvas, lang])

  // Murals rotate-slider cards: every mural, at the 960 variant.
  const muralSliderItems = useMemo(
    () => murals.map((img) => ({ src: imgVariant(img.file, 960), text: undefined })),
    [murals]
  )

  // Clothing cards: artwork image + short caption line.
  const clothingCardItems = useMemo(
    () =>
      clothing.map((img) => ({
        image: imgVariant(img.file, 640),
        by: cap(img).split("\n")[0].slice(0, 90),
      })),
    [clothing, lang]
  )

  // Stable identity across renders: WindowGrid reverts and restarts its GSAP
  // animations whenever the items array changes, so it must not be rebuilt
  // on unrelated state updates.
  const windowItems = useMemo(
    () =>
      canvas.map((img) => ({
        src: imgVariant(img.file, 960),
        alt: cap(img),
        title: cap(img),
      })),
    [canvas, lang]
  )

  const countText = (key: string, cat: string) =>
    T(key).replace("{count}", String(counts[cat] || 0))

  // Parallax collage items for the "other" section (stable identity).
  const parallaxItems = useMemo(
    () =>
      other.map((img) => ({
        src: imgVariant(img.file, 640),
        alt: cap(img),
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
          <div ref={heroBgRef} className="hero-bg" aria-hidden="true">
            {/* Idle animation of the hero artwork on wide screens; phones get
                the same frame as a sharp 4K still (mobile decoders cap the
                H.264 at 1080p and the video is 20 MB). */}
            {showVideo ? (
              <video
                className="hero-video"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                poster="/hero-idle-poster.jpg"
                tabIndex={-1}
                disablePictureInPicture
              >
                <source src="/hero-idle.mp4" type="video/mp4" />
              </video>
            ) : (
              <img className="hero-video" src="/hero-mobile.jpg" alt="" />
            )}
          </div>
          <div className="hero-text">
            <TextReveal as="p" className="kicker" mode="fade" text={T("hero.kicker")} afterPreloader />
            <TextReveal as="h1" mode="roll" lines={["MMART", "STUDIO"]} afterPreloader />
            <TextReveal as="p" className="tag" mode="fade" text={T("hero.tag")} afterPreloader />
            <TextReveal as="p" className="lede" mode="fade" text={T("hero.lede")} afterPreloader />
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
            <TextReveal as="p" className="kicker" mode="fade" text={countText("murals.kicker_template", "murals")} />
            <TextReveal as="h2" mode="roll" text={T("murals.head")} />
          </div>
          <CardsRotateSlider images={muralSliderItems} showCaptions={false} />
        </section>

        {/* Canvas: window-grid collage */}
        <section id="canvas" data-reveal>
          <div className="head">
            <TextReveal as="p" className="kicker" mode="fade" text={countText("canvas.kicker_template", "canvas")} />
            <TextReveal as="h2" mode="roll" text={T("canvas.head")} />
          </div>
          <WindowGrid
            items={windowItems}
            start={0.26}
            duration={1.4}
            className="text-[var(--ink)]"
          />
        </section>

        {/* Clothing: card row */}
        <section id="clothing" data-reveal>
          <div className="head row">
            <div>
              <TextReveal as="p" className="kicker" mode="fade" text={countText("clothing.kicker_template", "clothing")} />
              <TextReveal as="h2" mode="roll" text={T("clothing.head")} />
            </div>
          </div>
          <StaggerTestimonials items={clothingCardItems} autoplayMs={7000} />
        </section>

        {/* Other: parallax columns */}
        <section id="other" data-reveal>
          <div className="head">
            <TextReveal as="p" className="kicker" mode="fade" text={T("other.kicker")} />
            <TextReveal as="h2" mode="roll" text={T("other.head")} />
          </div>
          <div className="parallax-clip">
            <ParallaxColumns images={parallaxItems} />
          </div>
        </section>

        {/* Quote */}
        <section className="quote" data-reveal>
          <TextReveal as="blockquote" mode="fade" text={T("quote")} />
        </section>

        {/* About */}
        <section id="about" className="about" data-reveal aria-label="About Meruzhan Alikhanyan">
          <div className="rule-top" aria-hidden="true" />
          <div className="about-figures">
            <figure className="photo-palette">
              {aboutImgs[0] && (
                <img
                  src={imgSrc(aboutImgs[0].file)}
                  alt={cap(aboutImgs[0])}
                  loading="lazy"
                  width={aboutImgs[0].w}
                  height={aboutImgs[0].h}
                />
              )}
            </figure>
            <figure className="photo-studio">
              {aboutImgs[1] && (
                <img
                  src={imgSrc(aboutImgs[1].file)}
                  alt={cap(aboutImgs[1])}
                  loading="lazy"
                  width={aboutImgs[1].w}
                  height={aboutImgs[1].h}
                />
              )}
            </figure>
          </div>
          <div className="rule-bottom" aria-hidden="true" />
          <div className="editorial-col">
            <TextReveal as="p" className="eyebrow" mode="fade" text={T("about.kicker")} />
            <TextReveal
              as="h2"
              className="headline"
              mode="roll"
              lines={[
                aboutHead.main,
                ...(aboutHead.accent ? [{ text: aboutHead.accent, className: "accent" }] : []),
              ]}
            />
            <div className="body-copy">
              <TextReveal as="p" mode="fade" text={T("about.p1")} />
              <TextReveal as="p" mode="fade" text={T("about.p2")} />
              <TextReveal
                as="p"
                mode="fade"
                text={T("about.p3")
                  .replace("{murals}", String(counts.murals || 0))
                  .replace("{canvas}", String(counts.canvas || 0))
                  .replace("{clothing}", String(counts.clothing || 0))}
              />
            </div>
            <TextReveal as="p" className="sub-eyebrow" mode="fade" text={T("about.tagline")} />
            <TextReveal as="p" className="philosophy-copy" mode="fade" text={T("about.p4")} />
          </div>
        </section>

        {/* Commission / Contact with the marquee */}
        <section id="contact" className="cta" data-reveal>
          <TextReveal as="p" className="kicker" mode="fade" text={T("contact.kicker")} />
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
