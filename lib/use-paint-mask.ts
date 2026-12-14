"use client"

import { useEffect, useRef } from "react"

const NONE = "linear-gradient(#0000,#0000)"
const LIFE = 1100

// radial-gradient string for a paint dab, or null when it is invisible
function dab(x: number, y: number, r: number, a: number): string | null {
  if (r < 0.5 || a < 0.003) return null
  return `radial-gradient(circle ${r}px at ${x}px ${y}px,rgba(0,0,0,${a}) 0,rgba(0,0,0,${a}) ${Math.max(r - 1.5, 0)}px,transparent ${r}px)`
}

/**
 * Pointer-following paint mask for painted buttons.
 *
 * Sets `--m1` (highlight) and `--m2` (texture) on the element, which the
 * `.painted-btn` CSS uses as mask images. Returns the ref to attach.
 */
export function usePaintMask<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, hov = false
    let R = 20, curR = 0
    let fp: { x: number; y: number; t: number }[] = []
    let last: { x: number; y: number } | null = null
    let burst: { x: number; y: number; t: number; d: number; m: number; out: number | null } | null = null

    const frame = (now: number) => {
      cx += (tx - cx) * 0.25
      cy += (ty - cy) * 0.25
      curR += ((hov ? R : 0) - curR) * 0.2
      const rc = el.getBoundingClientRect()
      const x = cx - rc.left, y = cy - rc.top
      if (hov) {
        if (!last) last = { x, y }
        let dx = x - last.x, dy = y - last.y
        let d = Math.hypot(dx, dy)
        const st = R * 0.3
        while (d >= st) {
          last = { x: last.x + (dx / d) * st, y: last.y + (dy / d) * st }
          fp.push({ x: last.x, y: last.y, t: now })
          dx = x - last.x; dy = y - last.y; d = Math.hypot(dx, dy)
        }
      }
      fp = fp.filter((f) => now - f.t < LIFE).slice(-60)
      const a: string[] = [], b: string[] = []
      const k = dab(x, y, curR, 1)
      if (k) { a.push(k); b.push(dab(x + 10, y + 2, curR, 1) as string) }
      fp.forEach((f) => {
        const u = (now - f.t) / LIFE
        const al = Math.pow(1 - u, 1.6) * 0.9
        const r = R * (1 - u * 0.25)
        const m = dab(f.x, f.y, r, al)
        if (m) { a.push(m); b.push(dab(f.x + 10, f.y + 2, r, al) as string) }
      })
      if (burst) {
        const p = Math.min(1, (now - burst.t) / burst.d)
        const e = 1 - Math.pow(1 - p, 3)
        let ba = 1
        if (burst.out != null && now > burst.out) { ba = 1 - (now - burst.out) / 600; if (ba <= 0) burst = null }
        if (burst) {
          const brr = e * burst.m
          const m2 = dab(burst.x, burst.y, brr, ba)
          if (m2) { a.push(m2); b.push(dab(burst.x + 10, burst.y + 2, brr, ba) as string) }
        }
      }
      el.style.setProperty("--m1", a.length ? a.join(",") : NONE)
      el.style.setProperty("--m2", b.length ? b.join(",") : NONE)
      raf = hov || fp.length || curR > 0.5 || burst ? requestAnimationFrame(frame) : 0
    }
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      R = el.offsetHeight / 2
      tx = cx = e.clientX; ty = cy = e.clientY
      hov = true; last = null; burst = null
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY }
    const down = (e: PointerEvent) => {
      const rc = el.getBoundingClientRect()
      const x = e.clientX - rc.left, y = e.clientY - rc.top
      const now = performance.now()
      const m = Math.hypot(Math.max(x, rc.width - x) + 10, Math.max(y, rc.height - y) + 2) + 3
      burst = { x, y, t: now, d: 750, m, out: e.pointerType === "mouse" ? null : now + 1700 }
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const leave = () => { hov = false; if (burst && burst.out == null) burst.out = performance.now() }

    el.addEventListener("pointerenter", enter)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointerleave", leave)
    return () => {
      el.removeEventListener("pointerenter", enter)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointerleave", leave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [enabled])

  return ref
}
