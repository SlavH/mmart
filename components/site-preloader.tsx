"use client"

import { useEffect, useState } from "react"
import SplashStencilHero from "@/components/ui/splash-stencil-hero"

type Phase = "loading" | "fading" | "done"

/**
 * Full-screen MMART paint preloader. It plays once on page load, then fades
 * out and unmounts so the site underneath is usable.
 */
export function SitePreloader() {
  const [phase, setPhase] = useState<Phase>("loading")

  // Lock scrolling while the splash covers the page.
  useEffect(() => {
    const prev = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = prev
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
