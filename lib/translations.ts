import en from "@/i18n/en.json"
import hy from "@/i18n/hy.json"
import ru from "@/i18n/ru.json"

const dictionaries = {
  en,
  hy,
  ru,
} as const

export type Language = keyof typeof dictionaries

export function resolve(obj: Record<string, unknown>, path: string): unknown {
  let cur: unknown = obj
  for (const part of path.split(".")) {
    if (cur === undefined || cur === null || typeof cur !== "object") return undefined
    cur = (cur as Record<string, unknown>)[part]
  }
  return cur
}

export function t(key: string, lang: Language = "en"): string {
  const dict = dictionaries[lang]
  const val = resolve(dict, key)
  if (typeof val === "string") return val
  // Fallback to English
  const enVal = resolve(en, key)
  if (typeof enVal === "string") return enVal
  return key
}
