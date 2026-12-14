"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { PasswordGate } from "@/components/admin/password-gate"
import { UploadForm } from "@/components/admin/upload-form"
import { ImageList } from "@/components/admin/image-list"
import { Button } from "@/components/ui/button"

type Lang = "en" | "hy"

export default function AdminPage() {
  const [loggedIn, setLoggedIn] = React.useState(false)
  const [adminKey, setAdminKey] = React.useState("")
  const [refreshKey, setRefreshKey] = React.useState(0)
  const [error, setError] = React.useState("")
  const [lang, setLang] = React.useState<Lang>("en")

  const handleLogin = async (password: string) => {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login", password }),
    })
    const data = await res.json()
    if (data.ok) {
      setAdminKey(password)
      setLoggedIn(true)
      setError("")
    } else {
      setError(data.error || "Incorrect password.")
    }
  }

  const handleUpload = async (
    file: File,
    thumb: File | null,
    section: string,
    captionEn: string,
    captionHy: string
  ) => {
    const formData = new FormData()
    formData.append("action", "upload")
    formData.append("section", section)
    formData.append("caption_en", captionEn)
    formData.append("caption_hy", captionHy)
    formData.append("image", file)
    if (thumb) formData.append("thumb", thumb)

    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "x-admin-key": adminKey },
      body: formData,
    })
    const data = await res.json()
    if (!data.ok) {
      throw new Error(data.error || "Upload failed")
    }
    // Refresh the image library so the new work shows up immediately.
    setRefreshKey((k) => k + 1)
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/upload?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "x-admin-key": adminKey },
    })
    const data = await res.json()
    if (!data.ok) {
      throw new Error(data.error || "Delete failed")
    }
  }

  const logout = () => {
    setLoggedIn(false)
    setAdminKey("")
  }

  if (!loggedIn) {
    return <PasswordGate onLogin={handleLogin} error={error} />
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-normal tracking-tight uppercase">
            MMART Studio Admin
          </h1>
          <p className="text-muted-foreground">
            Manage gallery sections and upload new works.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-muted-foreground">
            EN / HY
          </label>
          <button
            onClick={() => setLang((l) => (l === "en" ? "hy" : "en"))}
            className={cn(
              "px-3 py-1 rounded-md text-sm font-medium transition-colors",
              lang === "en" ? "bg-accent text-black" : "bg-muted text-muted-foreground"
            )}
          >
            {lang === "en" ? "EN" : "HY"}
          </button>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <UploadForm lang={lang} onUpload={handleUpload} />
        </div>
        <div className="lg:col-span-7">
          <ImageList lang={lang} onDelete={handleDelete} refreshKey={refreshKey} />
        </div>
      </div>
    </div>
  )
}
