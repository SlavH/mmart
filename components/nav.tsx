"use client"

import Link from "next/link"
import { useLang } from "@/components/i18n-provider"
import { cn } from "@/lib/utils"
import { useState } from "react"

export function Nav() {
  const { lang, setLang, T } = useLang()
  const [menuOpen, setMenuOpen] = useState(false)

  const navItems = [
    { href: "#murals", key: "nav.murals" },
    { href: "#canvas", key: "nav.canvas" },
    { href: "#clothing", key: "nav.clothing" },
    { href: "#process", key: "nav.process" },
    { href: "#about", key: "nav.about" },
    { href: "#contact", key: "nav.commission", cta: true },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-4 md:px-8 md:py-6">
        <Link
          href="#top"
          className="text-2xl font-normal tracking-tight uppercase"
        >
          MMART STUDIO
        </Link>

        <div className="flex items-center gap-4">
          {/* Language switcher */}
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="text-muted-foreground">EN / HY / RU</span>
            <button
              onClick={() => setLang("en")}
              className={cn(
                "px-2 py-1 rounded text-sm transition-colors",
                lang === "en" ? "bg-accent text-black" : "text-muted-foreground hover:text-foreground"
              )}
            >
              EN
            </button>
            <button
              onClick={() => setLang("hy")}
              className={cn(
                "px-2 py-1 rounded text-sm transition-colors",
                lang === "hy"
                  ? "bg-accent text-black"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              HY
            </button>
            <button
              onClick={() => setLang("ru")}
              className={cn(
                "px-2 py-1 rounded text-sm transition-colors",
                lang === "ru"
                  ? "bg-accent text-black"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              RU
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-md text-muted-foreground hover:bg-accent hover:text-black"
            aria-label="Menu"
          >
            {menuOpen ? "×" : "≡"}
          </button>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            if (item.cta) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-5 py-2.5 rounded-full bg-accent text-black text-sm font-medium hover:bg-accent/90 transition-colors"
                >
                  {T(item.key)}
                </Link>
              )
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm hover:text-accent transition-colors"
              >
                {T(item.key)}
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background p-4">
          <nav className="flex flex-col gap-4">
            {navItems.map((item) => {
              if (item.cta) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block px-5 py-3 rounded-full bg-accent text-black text-sm font-medium text-center"
                  >
                    {T(item.key)}
                  </Link>
                )
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-2 rounded-lg hover:bg-accent/10 text-sm transition-colors"
                >
                  {T(item.key)}
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
