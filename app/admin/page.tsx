"use client"

import * as React from "react"
import { PasswordGate } from "@/components/admin/password-gate"
import { UploadForm } from "@/components/admin/upload-form"
import { ImageList } from "@/components/admin/image-list"
import { Button } from "@/components/ui/button"
import { adminT } from "@/components/admin/admin-i18n"
import type { Language } from "@/lib/translations"

const LANG_KEY = "mmart_lang"

function readLang(): Language {
  if (typeof window === "undefined") return "en"
  const v = localStorage.getItem(LANG_KEY)
  return v === "hy" || v === "ru" || v === "en" ? v : "en"
}

export default function AdminPage() {
  const [authed, setAuthed] = React.useState<boolean | null>(null)
  const [error, setError] = React.useState("")
  const [refreshKey, setRefreshKey] = React.useState(0)
  // The language comes from the main page (same localStorage value).
  const [lang, setLang] = React.useState<Language>("en")

  React.useEffect(() => {
    setLang(readLang())
    const onStorage = (e: StorageEvent) => {
      if (e.key === LANG_KEY) setLang(readLang())
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  // The session lives in an httpOnly cookie, so a refresh keeps you logged in.
  React.useEffect(() => {
    fetch("/api/upload")
      .then((r) => r.json())
      .then((d) => setAuthed(Boolean(d.authed)))
      .catch(() => setAuthed(false))
  }, [])

  const handleLogin = async (password: string) => {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password }),
    })
    const data = await res.json()
    if (!data.ok) {
      setError(adminT(lang, "incorrectPassword"))
      throw new Error(data.error || "Incorrect password.")
    }
    setError("")
    setAuthed(true)
  }

  const logout = async () => {
    await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => {})
    setAuthed(false)
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted-foreground">
        {adminT(lang, "loading")}
      </div>
    )
  }

  if (!authed) {
    return <PasswordGate onLogin={handleLogin} error={error} lang={lang} />
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-cormorant)] text-4xl uppercase tracking-tight">
            {adminT(lang, "title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{adminT(lang, "subtitle")}</p>
        </div>
        <Button variant="outline" onClick={logout}>
          {adminT(lang, "logout")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <UploadForm lang={lang} onUploaded={() => setRefreshKey((k) => k + 1)} />
        </div>
        <div className="lg:col-span-7">
          <ImageList lang={lang} refreshKey={refreshKey} />
        </div>
      </div>
    </div>
  )
}
