"use client"

import { useLang } from "@/components/i18n-provider"
import { useReveal } from "@/lib/animations"

export function QuoteSection() {
  const { T } = useLang()
  const { ref, revealed } = useReveal()

  return (
    <section ref={ref} className={revealed ? "revealed" : "reveal"}>
      <blockquote className="px-4 py-20 md:py-32 text-center border-t border-b border-border">
        <p className="text-3xl md:text-5xl font-normal italic leading-relaxed">
          {T("quote")}
        </p>
      </blockquote>
    </section>
  )
}
