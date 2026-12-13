"use client"

import { useLang } from "@/components/i18n-provider"
import { useReveal } from "@/lib/animations"

export function AboutSection() {
  const { T } = useLang()
  const { ref, revealed } = useReveal()

  return (
    <section ref={ref} id="about" className={revealed ? "revealed" : "reveal"}>
      <div className="px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="uppercase tracking-wider text-accent text-sm font-semibold mb-4">
              {T("about.kicker")}
            </p>
            <h2 className="text-4xl md:text-6xl font-normal tracking-tight uppercase mb-6">
              {T("about.head")}
            </h2>
            <p className="hy mb-6 text-lg text-muted-foreground">{T("about.hy")}</p>
            <p className="mb-6 text-lg leading-relaxed">{T("about.p1")}</p>
            <p className="mb-6 text-lg leading-relaxed">{T("about.p2")}</p>
            <p className="mb-6 text-lg leading-relaxed">{T("about.p3")}</p>
            <p className="text-lg leading-relaxed">{T("about.p4")}</p>
          </div>
          <div className="relative aspect-[9/16] overflow-hidden rounded-lg border border-border bg-secondary">
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
              Studio space
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
