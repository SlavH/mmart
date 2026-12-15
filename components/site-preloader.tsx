"use client"

import { useEffect, useState } from "react"
import SplashStencilHero from "@/components/ui/splash-stencil-hero"

type Phase = "loading" | "fading" | "done"

/**
 * Full-screen MMART paint preloader. It plays once on page load, then fades
 * out and unmounts so the site underneath is usable.
 *
 * Its 100% is gated on the hero idle video being fully downloaded: the
 * counter follows the video's buffered fraction and can only complete once
 * the whole file is there (with a failsafe so a broken video never traps
 * the visitor).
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

  // Follow the page's own loading while the splash runs: the hero video
  // download, the webfonts and the browser's load event (css, js, poster,
  // eager media). The splash can only reach 100% once all of them are done.
  useEffect(() => {
    let cancelled = false
    const video = document.querySelector<HTMLVideoElement>("video.hero-video")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const state = { video: reduced || !video ? 1 : 0, fonts: 0, page: 0 }
    const publish = (force = false) => {
      if (cancelled) return
      const done = force || (state.video >= 1 && state.fonts >= 1 && state.page >= 1)
      const p = 0.7 * state.video + 0.15 * state.fonts + 0.15 * state.page
      setLoadProgress(done ? 1 : Math.min(0.99, p))
    }

    // 1) Hero video: 0..1 of its buffered fraction (1 = fully downloaded).
    const videoCleanup: Array<() => void> = []
    if (video) {
      const update = () => {
        const dur = video.duration
        const buffered = video.buffered
        const end = buffered.length ? buffered.end(buffered.length - 1) : 0
        state.video = dur && end / dur >= 0.999 ? 1 : Math.min(0.99, dur ? end / dur : 0)
        publish()
      }
      const events = ["progress", "loadedmetadata", "loadeddata", "canplay", "canplaythrough", "error"]
      events.forEach((name) => video.addEventListener(name, update))
      videoCleanup.push(() => events.forEach((name) => video.removeEventListener(name, update)))
      const poll = window.setInterval(update, 500)
      videoCleanup.push(() => clearInterval(poll))
      update()
    }

    // 2) Webfonts.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        state.fonts = 1
        publish()
      })
    } else {
      state.fonts = 1
    }

    // 3) The page's load event.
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
