"use client"

import { useLang } from "@/components/i18n-provider"
import { useReveal } from "@/lib/animations"
import { Button } from "@/components/ui/button"

export function ContactSection() {
  const { T } = useLang()
  const { ref, revealed } = useReveal()

  return (
    <section ref={ref} id="contact" className={revealed ? "revealed" : "reveal"}>
      <div className="text-center border-t border-border pt-16 pb-24 px-4">
        <p className="kicker mb-4">{T("contact.kicker")}</p>
        <h2 className="text-4xl md:text-6xl font-normal tracking-tight uppercase mb-6">
          {T("contact.head")}
        </h2>
        <p className="hy mb-8 max-w-xl mx-auto text-lg">{T("contact.hy")}</p>
        <p className="lede mb-10 max-w-2xl mx-auto text-muted-foreground">
          {T("contact.lede")}
        </p>
        <div className="flex justify-center gap-4">
          <Button asChild className="w-auto">
            <a href="https://instagram.com/_mm_art.1/" target="_blank" rel="noopener noreferrer">
              {T("contact.ig")}
            </a>
          </Button>
        </div>
        <p className="small mt-8">{T("contact.small")}</p>
      </div>
    </section>
  )
}
