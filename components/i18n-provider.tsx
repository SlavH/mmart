"use client"

import * as React from "react"
import { t, type Language } from "@/lib/translations"

interface LanguageContextProps {
  lang: Language
  setLang: (lang: Language) => void
  T: (key: string) => string
}

const LanguageContext = React.createContext<LanguageContextProps | null>(null)

const allowed: Language[] = ["en", "hy", "ru"]

const prefer = (): Language => {
  if (typeof window === "undefined") return "en"
  const stored = localStorage.getItem("mmart_lang")
  if (allowed.includes(stored as Language)) return stored as Language
  const nav = (typeof navigator !== "undefined" && navigator.language) || ""
  const code = nav.split("-")[0]
  return allowed.includes(code as Language) ? (code as Language) : "en"
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Language>("en")

  React.useEffect(() => {
    setLangState(prefer())
    document.documentElement.lang = lang
  }, [])

  const setLang = (next: Language) => {
    localStorage.setItem("mmart_lang", next)
    document.documentElement.lang = next
    setLangState(next)
  }

  const T = (key: string) => t(key, lang)

  return (
    <LanguageContext.Provider value={{ lang, setLang, T }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  const ctx = React.useContext(LanguageContext)
  if (!ctx) throw new Error("useLang must be used within LanguageProvider")
  return ctx
}
