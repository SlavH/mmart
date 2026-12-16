import { headers } from "next/headers"
import { Portfolio } from "@/components/portfolio"
import type { Language } from "@/lib/translations"

/** First-visit language from the visitor's country (Vercel edge headers). */
function languageFor(country: string): Language {
  const c = country.toUpperCase()
  if (c === "AM") return "hy"
  if (["RU", "KZ", "BY", "KG", "UZ", "TM", "AZ", "UA", "MD"].includes(c)) return "ru"
  return "en"
}

export default function HomePage() {
  // Set by Vercel's edge; absent locally (falls back to English).
  const country = headers().get("x-vercel-ip-country") || ""
  return <Portfolio initialLang={languageFor(country)} />
}
