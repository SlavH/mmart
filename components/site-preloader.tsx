"use client"

import { useEffect, useState } from "react"
import SplashStencilHero from "@/components/ui/splash-stencil-hero"
import { imgSrc, imgVariant } from "@/lib/images"

type Phase = "loading" | "fading" | "done"

/**
 * Full-screen MMART paint preloader. It plays once on page load, then fades
 * out and unmounts so the site underneath is usable.
 *
 * Its 100% is gated on the page actually being loaded: the hero idle video
 * fully downloaded, the first works of each section preloaded (~2 MB cap),
 * webfonts ready and the browser's load event fired. A failsafe keeps a
 * broken or very slow asset from trapping the visitor.
 */
export function SitePreloader() {
  const [phase, setPhase] = useState<Phase>("loading")
  const [loadProgress, setLoadProgress] = useState<number | undefined>(undefined)

  // Lock scrolling while the splash covers the page.
  useEffect(() => {
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = prev
    }
  }, [])

  // Follow the page's own loading while the splash runs. The splash can only
  // reach 100% once every gate is fully open.
  useEffect(() => {
    let cancelled = false
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // The hero video only renders on wide screens; phones use a 4K still.
    const expectVideo = window.matchMedia("(min-width: 821px)").matches && !reduced
    const state = { video: expectVideo ? 0 : 1, images: 0, fonts: 0, page: 0 }
    const publish = (force = false) => {
      if (cancelled) return
      const done =
        force || (state.video >= 1 && state.images >= 1 && state.fonts >= 1 && state.page >= 1)
      const p =
        0.55 * state.video + 0.25 * state.images + 0.1 * state.fonts + 0.1 * state.page
      setLoadProgress(done ? 1 : Math.min(0.99, p))
    }

    // 1) Hero video: 0..1 of its buffered fraction (1 = fully downloaded).
    // It mounts right after hydration, so it is looked up lazily rather than
    // assumed to exist when this effect runs.
    const videoCleanup: Array<() => void> = []
    if (expectVideo) {
      let video = document.querySelector<HTMLVideoElement>("video.hero-video")
      const events = ["progress", "loadedmetadata", "loadeddata", "canplay", "canplaythrough", "error"]
      const update = () => {
        video = video || document.querySelector<HTMLVideoElement>("video.hero-video")
        if (!video) return
        const dur = video.duration
        const buffered = video.buffered
        const end = buffered.length ? buffered.end(buffered.length - 1) : 0
        state.video = dur && end / dur >= 0.999 ? 1 : Math.min(0.99, dur ? end / dur : 0)
        publish()
      }
      const attach = () => {
        video = video || document.querySelector<HTMLVideoElement>("video.hero-video")
        if (video) events.forEach((name) => video!.addEventListener(name, update))
      }
      attach()
      const poll = window.setInterval(() => {
        attach()
        update()
      }, 500)
      videoCleanup.push(() => {
        clearInterval(poll)
        if (video) events.forEach((name) => video!.removeEventListener(name, update))
      })
      update()
    }

    // 2) Images: preload the first works of each section, count-capped so the
    // splash never waits on the whole gallery. The variants are the small
    // WebP ones the sections actually display (~2 MB for the whole queue).
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) {
      state.images = 1
    } else {
      fetch("/api/images", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : []))
        .then((list: Array<{ file: string; category: string }>) => {
          if (cancelled) return
          const by = (cat: string) => list.filter((i) => i.category === cat)
          const queue: string[] = []
          const murals = by("murals")
          if (murals[0]) queue.push(imgSrc(murals[0].file))
          by("canvas").slice(0, 6).forEach((i) => queue.push(imgVariant(i.file, 960)))
          by("clothing").slice(0, 4).forEach((i) => queue.push(imgVariant(i.file, 640)))
          by("other").slice(0, 8).forEach((i) => queue.push(imgVariant(i.file, 640)))
          if (!queue.length) {
            state.images = 1
            publish()
            return
          }
          let done = 0
          queue.forEach((src) => {
            const im = new Image()
            const tick = () => {
              done++
              state.images = done / queue.length
              publish()
            }
            im.onload = tick
            im.onerror = tick
            im.src = src
          })
        })
        .catch(() => {
          state.images = 1
          publish()
        })
    }

    // 3) Webfonts.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        state.fonts = 1
        publish()
      })
    } else {
      state.fonts = 1
    }

    // 4) The page's load event.
    const onLoad = () => {
      state.page = 1
      publish()
    }
    if (document.readyState === "complete") state.page = 1
    else window.addEventListener("load", onLoad, { once: true })

    // Failsafe: never hold the site behind slow or broken assets.
    const bail = window.setTimeout(() => publish(true), 30000)
    publish()

    return () => {
      cancelled = true
      videoCleanup.forEach((fn) => fn())
      window.removeEventListener("load", onLoad)
      clearTimeout(bail)
    }
  }, [])

  if (phase === "done") return null

  return (
    <div
      aria-hidden={phase !== "loading"}
      className="fixed inset-0 z-[100] transition-opacity duration-700"
      style={{ opacity: phase === "fading" ? 0 : 1, pointerEvents: phase === "loading" ? "auto" : "none" }}
    >
      <SplashStencilHero
        height="100dvh"
        word="MMART"
        duration={2.6}
        loadProgress={loadProgress}
        onLoaded={() => {
          window.setTimeout(() => {
            document.documentElement.style.overflow = ""
            document.documentElement.dataset.siteReady = "true"
            window.dispatchEvent(new Event("mmart:ready"))
            setPhase("fading")
          }, 1100)
          window.setTimeout(() => setPhase("done"), 1900)
        }}
      />
    </div>
  )
}
