"use client"

import { useLang } from "@/components/i18n-provider"
import { useReveal } from "@/lib/animations"

export function Footer() {
  const { T } = useLang()
  const { ref, revealed } = useReveal()

  return (
    <footer ref={ref} className={revealed ? "revealed" : "reveal"}>
      <div className="px-4 py-12 border-t border-border">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-between items-center gap-4 text-sm text-muted-foreground">
          <span>{T("footer.studio")}</span>
          <span>{T("footer.city")}</span>
          <span>{T("footer.year")}</span>
        </div>
      </div>
    </footer>
  )
}
