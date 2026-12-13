"use client"

import { useLang } from "@/components/i18n-provider"
import { useReveal } from "@/lib/animations"

export function ProcessSection() {
  const { T } = useLang()
  const { ref, revealed } = useReveal()

  return (
    <section ref={ref} id="process" className={revealed ? "revealed" : "reveal"}>
      <div className="px-4 py-20 md:py-32">
        <div className="max-w-3xl mx-auto">
          <p className="uppercase tracking-wider text-accent text-sm font-semibold mb-4">
            {T("process.kicker")}
          </p>
          <h2 className="text-4xl md:text-6xl font-normal tracking-tight uppercase mb-12">
            {T("process.head")}
          </h2>
          <ol className="space-y-8">
            <li className="flex gap-6">
              <span className="shrink-0 w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center font-bold text-xl">
                1
              </span>
              <div>
                <h3 className="text-xl font-normal uppercase mb-2">{T("process.steps.0.head")}</h3>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {T("process.steps.0.body")}
                </p>
              </div>
            </li>
            <li className="flex gap-6">
              <span className="shrink-0 w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center font-bold text-xl">
                2
              </span>
              <div>
                <h3 className="text-xl font-normal uppercase mb-2">{T("process.steps.1.head")}</h3>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {T("process.steps.1.body")}
                </p>
              </div>
            </li>
            <li className="flex gap-6">
              <span className="shrink-0 w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center font-bold text-xl">
                3
              </span>
              <div>
                <h3 className="text-xl font-normal uppercase mb-2">{T("process.steps.2.head")}</h3>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {T("process.steps.2.body")}
                </p>
              </div>
            </li>
            <li className="flex gap-6">
              <span className="shrink-0 w-12 h-12 rounded-full bg-accent text-black flex items-center justify-center font-bold text-xl">
                4
              </span>
              <div>
                <h3 className="text-xl font-normal uppercase mb-2">{T("process.steps.3.head")}</h3>
                <p className="text-lg leading-relaxed text-muted-foreground">
                  {T("process.steps.3.body")}
                </p>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </section>
  )
}
