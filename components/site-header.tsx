"use client"

import React, { useEffect, useRef, useState } from "react"
import { t, type Language } from "@/lib/translations"

/**
 * MMART Studio header: dark bar with a crossed-brush logo, serif wordmark,
 * brushstroke nav underline, painted commission button and EN/HY/RU switch.
 * The paint-mask hover effects are ported from the original vanilla script.
 */

const MMH_CSS = `
.mm-header { --tex: url(/textures/paint.jpg); --bg: #111; --line: #262626; --ink: #f5f2eb; --link: #e5e0d8; --gold: #c59b4d; --gold-hi: #d4a853; --gold-lo: #b88635; --mute: #8c867e; --sub: #9e9589; --dark: #1a1816;
  position: sticky; top: 0; z-index: 40; width: 100%; background: rgba(17, 17, 17, 0.55); border-bottom: 1px solid rgba(245, 242, 235, 0.08); color-scheme: dark; color: var(--ink);
  -webkit-backdrop-filter: blur(18px) saturate(150%); backdrop-filter: blur(18px) saturate(150%);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { .mm-header { background: var(--bg); } }
.mm-header *, .mm-header *::before, .mm-header *::after { box-sizing: border-box; }
.mm-header .bar { display: flex; align-items: center; justify-content: space-between; gap: 24px; max-width: 1440px; margin: 0 auto; height: 78px; padding: 0 36px; }
.mm-header .brand { display: flex; align-items: center; gap: 12px; text-decoration: none; color: inherit; flex: none; }
.mm-header .brand svg { width: 50px; height: 50px; }
.mm-header .name { display: block; position: relative; font-family: var(--font-cormorant), "Cormorant Garamond", Georgia, serif; font-size: 26px; font-weight: 500; letter-spacing: .04em; line-height: 1; color: var(--ink); }
.mm-header .name b { font-weight: 500; color: var(--gold); }
.mm-header .tag { display: block; margin-top: 5px; font-family: var(--font-cormorant), "Cormorant Garamond", Georgia, serif; font-size: 12.5px; letter-spacing: .1em; color: var(--sub); transition: color .35s, letter-spacing .45s cubic-bezier(.3,.7,.3,1); }
.mm-header .brand:hover .tag, .mm-header .brand:focus-visible .tag { color: var(--gold-hi); letter-spacing: .135em; }
.mm-header .name .paint { position: absolute; left: 0; top: 0; white-space: nowrap; background: var(--tex) 0 0 / 100% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; color: transparent; pointer-events: none;
  -webkit-mask-image: var(--mw, linear-gradient(#0000, #0000)); mask-image: var(--mw, linear-gradient(#0000, #0000)); }
.mm-header .b1, .mm-header .b2, .mm-header .dab { transform-box: view-box; transform-origin: 50% 50%; }
.mm-header .b1 { transform: rotate(38deg); }
.mm-header .b2 { transform: rotate(-38deg); }
.mm-header .dab { transition: transform .6s cubic-bezier(.3,.7,.3,1); }
.mm-header .brand:hover .dab { transform: scale(1.07) rotate(4deg); fill: url(#dab2); }
.mm-header .brand:hover .b1 { animation: mmh-sw1 .85s cubic-bezier(.3,.7,.3,1); }
.mm-header .brand:hover .b2 { animation: mmh-sw2 .85s cubic-bezier(.3,.7,.3,1); }
@keyframes mmh-sw1 { 0% { transform: rotate(38deg); } 40% { transform: rotate(68deg); } 100% { transform: rotate(38deg); } }
@keyframes mmh-sw2 { 0% { transform: rotate(-38deg); } 40% { transform: rotate(-68deg); } 100% { transform: rotate(-38deg); } }
.mm-header .right { display: flex; align-items: center; gap: 22px; margin-left: auto; margin-right: clamp(0px, 8vw, 120px); }
.mm-header nav ul { display: flex; align-items: center; gap: 22px; list-style: none; margin: 0; padding: 0; }
.mm-header nav a { position: relative; display: block; padding: 6px 0; font-size: 13px; letter-spacing: .03em; text-transform: uppercase; color: var(--link); text-decoration: none; white-space: nowrap; transition: color .2s; }
.mm-header nav a:hover { color: var(--gold); }
.mm-header nav a[aria-current="page"] { color: var(--ink); }
.mm-header nav a::after { content: ""; clip-path: inset(0 0 0 100%); transition: clip-path .55s cubic-bezier(.45,.05,.25,1); position: absolute; left: -7%; width: 118%; bottom: -6px; height: 6px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 6' preserveAspectRatio='none'%3E%3Cpath d='M1 4 C10 2 30 1 58 1 C48 3 30 5 12 5 C6 5 3 5 1 4Z' fill='%23d4a853'/%3E%3C/svg%3E") no-repeat center/100% 100%; }
.mm-header nav a:hover::after, .mm-header nav a:focus-visible::after, .mm-header nav a[aria-current="page"]::after { clip-path: inset(0 0 0 0); }
.mm-header .cta { position: relative; isolation: isolate; display: inline-block; padding: 11px 22px; margin: 0 6px; font-size: 13px; font-weight: 500; letter-spacing: .01em; text-transform: uppercase; color: var(--dark); text-decoration: none; white-space: nowrap; transition: transform .2s, filter .2s; --m1: linear-gradient(#0000, #0000); --m2: linear-gradient(#0000, #0000); }
.mm-header .cta::before { content: ""; position: absolute; inset: -2px -10px; z-index: -1; background: linear-gradient(100deg, var(--gold-lo), var(--gold-hi) 35%, #e0b862 60%, var(--gold-lo)); filter: url(#mmh-rough); }
.mm-header .cta:hover { transform: translateY(-1px); }
.mm-header .cta::after { content: ""; position: absolute; inset: -2px -10px; z-index: -1; background: var(--tex) center/cover; filter: url(#mmh-rough); -webkit-mask-image: var(--m2); mask-image: var(--m2); }
.mm-header .cta .hi { position: absolute; inset: 0; padding: inherit; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.65); pointer-events: none; -webkit-mask-image: var(--m1); mask-image: var(--m1); }
.mm-header .lang { display: flex; gap: 16px; font-size: 13px; letter-spacing: .03em; }
.mm-header .lang button { background: none; border: 0; padding: 4px 0; font: inherit; letter-spacing: inherit; color: var(--mute); cursor: pointer; transition: color .2s; }
.mm-header .lang button:hover { color: var(--gold); }
.mm-header .lang button[aria-pressed="true"] { color: var(--ink); }
.mm-header a:focus-visible, .mm-header button:focus-visible { outline: 2px solid var(--gold); outline-offset: 4px; }
.mm-header .toggle { display: none; background: none; border: 0; color: var(--ink); padding: 8px; cursor: pointer; }
.mm-header .toggle svg { width: 28px; height: 28px; stroke: currentColor; stroke-width: 1.6; fill: none; stroke-linecap: round; }
.mm-header .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 1180px) {
  .mm-header .toggle { display: block; margin-left: auto; }
  .mm-header .right { display: none; position: absolute; z-index: 5; top: 100%; left: 0; right: 0; margin: 0; flex-direction: column; align-items: flex-start; gap: 22px; padding: 24px 36px 28px; background: rgba(17, 17, 17, 0.85); -webkit-backdrop-filter: blur(18px) saturate(150%); backdrop-filter: blur(18px) saturate(150%); border-bottom: 1px solid rgba(245, 242, 235, 0.08); }
  .mm-header .right.open { display: flex; }
  .mm-header nav ul { flex-direction: column; align-items: flex-start; gap: 12px; }
  .mm-header nav a::after { bottom: -2px; }
  .mm-header .cta { margin: 0 10px; }
}
@media (max-width: 520px) {
  .mm-header .bar { padding: 0 18px; }
  .mm-header .right { padding: 24px 18px 28px; }
  .mm-header .tag { font-size: 11px; }
  .mm-header .name { font-size: 22px; }
  .mm-header .brand svg { width: 42px; height: 42px; }
}
@media (prefers-reduced-motion: reduce) {
  .mm-header .b1, .mm-header .b2, .mm-header .dab, .mm-header .tag { animation: none !important; transition: none; }
  .mm-header .cta, .mm-header nav a::after { transition: none; }
}
`

const LANGS: Language[] = ["en", "hy", "ru"]
const NONE = "linear-gradient(#0000,#0000)"
const LIFE = 1100

// radial-gradient string for a paint dab, or null when it is invisible
function dab(x: number, y: number, r: number, a: number): string | null {
  if (r < 0.5 || a < 0.003) return null
  return `radial-gradient(circle ${r}px at ${x}px ${y}px,rgba(0,0,0,${a}) 0,rgba(0,0,0,${a}) ${Math.max(r - 1.5, 0)}px,transparent ${r}px)`
}

interface SiteHeaderProps {
  lang?: Language
  onLangChange?: (lang: Language) => void
}

export function SiteHeader({ lang = "en", onLangChange }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeHref, setActiveHref] = useState("#top")
  const headerRef = useRef<HTMLElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const nameRef = useRef<HTMLSpanElement>(null)
  const brandRef = useRef<HTMLAnchorElement>(null)

  const items = [
    { href: "#top", label: "Home" },
    { href: "#murals", label: t("nav.murals", lang) },
    { href: "#canvas", label: t("nav.canvas", lang) },
    { href: "#clothing", label: t("nav.clothing", lang) },
    { href: "#about", label: t("nav.about", lang) },
  ]

  // Scroll spy: the active link follows the section in view, not the last click.
  useEffect(() => {
    const targets = ["#top", "#murals", "#canvas", "#clothing", "#about"]
      .map((href) => ({ href, el: document.querySelector<HTMLElement>(href) }))
      .filter((t): t is { href: string; el: HTMLElement } => Boolean(t.el))
    if (!targets.length) return
    let raf = 0
    const update = () => {
      raf = 0
      const headerH = headerRef.current?.getBoundingClientRect().height ?? 78
      const line = headerH + 24
      let current = targets[0].href
      for (const { href, el } of targets) {
        if (el.getBoundingClientRect().top <= line) current = href
      }
      // At the very bottom the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = targets[targets.length - 1].href
      }
      setActiveHref(current)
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
      cancelAnimationFrame(raf)
    }
  }, [])

  // Paint-mask hover effects on the CTA and the wordmark (from the original script).
  useEffect(() => {
    const root = headerRef.current
    const c = ctaRef.current
    const nm = nameRef.current
    const br = brandRef.current
    if (!root || !c || !nm || !br) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const cleanups: (() => void)[] = []

    // ---- CTA: a radius of paint that follows the pointer and trails specks ----
    {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, hov = false
      let R = 20, curR = 0
      let fp: { x: number; y: number; t: number }[] = []
      let last: { x: number; y: number } | null = null
      let burst: { x: number; y: number; t: number; d: number; m: number; out: number | null } | null = null

      const frame = (now: number) => {
        cx += (tx - cx) * 0.25
        cy += (ty - cy) * 0.25
        curR += ((hov ? R : 0) - curR) * 0.2
        const rc = c.getBoundingClientRect()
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
        c.style.setProperty("--m1", a.length ? a.join(",") : NONE)
        c.style.setProperty("--m2", b.length ? b.join(",") : NONE)
        raf = hov || fp.length || curR > 0.5 || burst ? requestAnimationFrame(frame) : 0
      }
      const enter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return
        R = c.offsetHeight / 2
        tx = cx = e.clientX; ty = cy = e.clientY
        hov = true; last = null; burst = null
        if (!raf) raf = requestAnimationFrame(frame)
      }
      const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY }
      const down = (e: PointerEvent) => {
        const rc = c.getBoundingClientRect()
        const x = e.clientX - rc.left, y = e.clientY - rc.top
        const now = performance.now()
        const m = Math.hypot(Math.max(x, rc.width - x) + 10, Math.max(y, rc.height - y) + 2) + 3
        burst = { x, y, t: now, d: 750, m, out: e.pointerType === "mouse" ? null : now + 1700 }
        if (!raf) raf = requestAnimationFrame(frame)
      }
      const leave = () => { hov = false; if (burst && burst.out == null) burst.out = performance.now() }
      c.addEventListener("pointerenter", enter)
      c.addEventListener("pointermove", move)
      c.addEventListener("pointerdown", down)
      c.addEventListener("pointerleave", leave)
      cleanups.push(() => {
        c.removeEventListener("pointerenter", enter)
        c.removeEventListener("pointermove", move)
        c.removeEventListener("pointerdown", down)
        c.removeEventListener("pointerleave", leave)
        if (raf) cancelAnimationFrame(raf)
      })
    }

    // ---- Wordmark: painted-text reveal that follows the pointer ----
    {
      const WR = 34
      let tx = 0, ty = 0, cx = 0, cy = 0, hov = false, r = 0, raf = 0
      let fp: { x: number; y: number; t: number }[] = []
      let last: { x: number; y: number } | null = null
      const wf = (now: number) => {
        cx += (tx - cx) * 0.25
        cy += (ty - cy) * 0.25
        r += ((hov ? WR : 0) - r) * 0.2
        const rc = nm.getBoundingClientRect()
        const x = cx - rc.left, y = cy - rc.top
        if (hov) {
          if (!last) last = { x, y }
          let dx = x - last.x, dy = y - last.y
          let d = Math.hypot(dx, dy)
          const st = WR * 0.3
          while (d >= st) {
            last = { x: last.x + (dx / d) * st, y: last.y + (dy / d) * st }
            fp.push({ x: last.x, y: last.y, t: now })
            dx = x - last.x; dy = y - last.y; d = Math.hypot(dx, dy)
          }
        }
        fp = fp.filter((f) => now - f.t < LIFE).slice(-60)
        const a: string[] = []
        const k = dab(x, y, r, 1)
        if (k) a.push(k)
        fp.forEach((f) => {
          const u = (now - f.t) / LIFE
          const m = dab(f.x, f.y, WR * (1 - u * 0.25), Math.pow(1 - u, 1.6) * 0.9)
          if (m) a.push(m)
        })
        nm.style.setProperty("--mw", a.length ? a.join(",") : NONE)
        raf = hov || fp.length || r > 0.5 ? requestAnimationFrame(wf) : 0
      }
      const enter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return
        tx = cx = e.clientX; ty = cy = e.clientY
        hov = true; last = null
        if (!raf) raf = requestAnimationFrame(wf)
      }
      const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY }
      const leave = () => { hov = false }
      br.addEventListener("pointerenter", enter)
      br.addEventListener("pointermove", move)
      br.addEventListener("pointerleave", leave)
      cleanups.push(() => {
        br.removeEventListener("pointerenter", enter)
        br.removeEventListener("pointermove", move)
        br.removeEventListener("pointerleave", leave)
        if (raf) cancelAnimationFrame(raf)
      })
    }

    return () => cleanups.forEach((fn) => fn())
  }, [])

  return (
    <header ref={headerRef} className="mm-header">
      {/* Raw-text <style>: inject as HTML so server and client markup match. */}
      <style dangerouslySetInnerHTML={{ __html: MMH_CSS }} />
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id="mmh-rough" x="-5%" y="-30%" width="110%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04 0.25" numOctaves="3" seed="6" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="9" />
          </filter>
          <linearGradient id="dab" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c4beb5" />
            <stop offset="1" stopColor="#6f6a63" />
          </linearGradient>
          <linearGradient id="dab2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e6e0d6" />
            <stop offset="1" stopColor="#8d877e" />
          </linearGradient>
        </defs>
      </svg>

      <div className="bar">
        <a ref={brandRef} className="brand" href="#top" aria-label="MMART Studio home">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d="M12 24 L60 8 L92 34 L88 84 L30 94 L6 62Z" className="dab" fill="url(#dab)" filter="url(#mmh-rough)" />
            <g className="b1">
              <rect x="46" y="6" width="8" height="48" rx="4" fill="#3b4655" />
              <rect x="45" y="52" width="10" height="9" fill="#b9b9b3" />
              <path d="M45 61h10c4 14 0 28-5 34-5-6-9-20-5-34Z" fill="#c59b4d" />
            </g>
            <g className="b2">
              <rect x="46" y="6" width="8" height="48" rx="4" fill="#c59b4d" />
              <rect x="45" y="52" width="10" height="9" fill="#b9b9b3" />
              <path d="M45 61h10c4 14 0 28-5 34-5-6-9-20-5-34Z" fill="#2b2f36" />
            </g>
          </svg>
          <span>
            <span ref={nameRef} className="name">
              <span className="base">MMART <b>STUDIO</b></span>
              <span className="paint" aria-hidden="true">MMART STUDIO</span>
            </span>
            <span className="tag">OIL PAINTINGS &amp; FINE ART</span>
          </span>
        </a>

        <button
          className="toggle"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mmh-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <svg viewBox="0 0 28 28">
            <path d="M3 8h22M3 14h22M3 20h22" />
          </svg>
        </button>

        <div id="mmh-menu" className={"right" + (menuOpen ? " open" : "")}>
          <nav aria-label="Main">
            <ul>
              {items.map((it) => (
                <li key={it.href}>
                  <a
                    href={it.href}
                    aria-current={activeHref === it.href ? "page" : undefined}
                    onClick={() => {
                      setActiveHref(it.href)
                      setMenuOpen(false)
                    }}
                  >
                    {it.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a
            ref={ctaRef}
            className="cta"
            href="#contact"
            onClick={() => {
              setActiveHref("#contact")
              setMenuOpen(false)
            }}
          >
            <span>{t("nav.commission", lang)}</span>
            <span className="hi" aria-hidden="true">{t("nav.commission", lang)}</span>
          </a>
          <div className="lang" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l} aria-pressed={lang === l} onClick={() => onLangChange?.(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}

export default SiteHeader
