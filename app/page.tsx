"use client"

import { useEffect, useState } from "react"
import { EdgeBlurMarqueeHero } from "@/components/hero/edge-blur-marquee-hero"
import { MuralGallery } from "@/components/gallery/mural-gallery"
import { CanvasGallery } from "@/components/gallery/canvas-gallery"
import { ClothingGallery } from "@/components/gallery/clothing-gallery"
import { MasonryGallery } from "@/components/gallery/masonry-gallery"
import { Nav } from "@/components/nav"
import { LanguageProvider } from "@/components/i18n-provider"
import { ContactSection } from "@/components/sections/contact"
import { AboutSection } from "@/components/sections/about"
import { ProcessSection } from "@/components/sections/process"
import { QuoteSection } from "@/components/sections/quote"
import { Footer } from "@/components/sections/footer"
import { useReveal } from "@/lib/animations"

interface CatalogImage {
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

async function fetchImages(): Promise<CatalogImage[]> {
  try {
    const res = await fetch("/api/images", { cache: "no-store" })
    if (res.ok) {
      return (await res.json()) as CatalogImage[]
    }
  } catch {
    // API not available
  }
  return []
}

export default function HomePage() {
  const [images, setImages] = useState<CatalogImage[]>([])
  const { ref, revealed } = useReveal()

  useEffect(() => {
    fetchImages().then(setImages)
  }, [])

  const byCat = (cat: string) => images.filter((i) => i.category === cat)
  const canvasImages = byCat("canvas")

  // Build 3 rows of canvas images for the marquee
  const rows = 3
  const perRow = Math.ceil(canvasImages.length / rows)
  const rowImages = []
  for (let r = 0; r < rows; r++) {
    rowImages.push(
      canvasImages.slice(r * perRow, (r + 1) * perRow).map((img) => ({
        src: `/Images/${img.file}`,
        alt: img.caption || img.file,
      }))
    )
  }

  return (
    <LanguageProvider>
      <div ref={ref} className={revealed ? "revealed" : "reveal"}>
        <Nav />

        <main id="top">
          {/* Marquee Hero (commission section) */}
          <section className="relative h-[80vh] min-h-[600px] w-full overflow-hidden">
            <EdgeBlurMarqueeHero
              rowImages={rowImages}
              rows={3}
              speed={36}
              draggable={true}
              hoverPause={false}
              cardWidth={360}
              cardHeight={270}
              phoneCardWidth={170}
              phoneCardHeight={130}
              cardGap={28}
              rowGap={28}
              radius={22}
              sharp={52}
              curve={90}
              depth={70}
              blur={18}
              stretch={140}
              smear={55}
              rainbow={75}
              wobble={20}
              backdrop={true}
              backdropOpacity={92}
              backdropBlur={10}
              headline="MMART STUDIO"
              subheadline="Walls, canvases, and the space between."
              buttonText="Start a commission"
              buttonHref="#contact"
              background="#0e0a0a"
              headlineColor="#eeeee6"
              subheadlineColor="#aba9a8"
              buttonColor="#e0694a"
              buttonTextColor="#000000"
            />
          </section>

          {/* Murals Gallery */}
          <MuralGallery images={byCat("murals")} lang="en" />

          {/* Canvas Gallery */}
          <CanvasGallery images={canvasImages} lang="en" />

          {/* Clothing Gallery */}
          <ClothingGallery images={byCat("clothing")} lang="en" />

          {/* Masonry Gallery */}
          <MasonryGallery images={byCat("other")} lang="en" />

          {/* Quote */}
          <QuoteSection />

          {/* About */}
          <AboutSection />

          {/* Process */}
          <ProcessSection />

          {/* Contact */}
          <ContactSection />

          {/* Footer */}
          <Footer />
        </main>
      </div>
    </LanguageProvider>
  )
}
