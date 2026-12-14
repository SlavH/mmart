"use client"

import * as React from "react"
import { PasswordGate } from "@/components/admin/password-gate"
import { UploadForm } from "@/components/admin/upload-form"
import { ImageList } from "@/components/admin/image-list"
import { Button } from "@/components/ui/button"

export default function AdminPage() {
  const [authed, setAuthed] = React.useState<boolean | null>(null)
  const [error, setError] = React.useState("")
  const [refreshKey, setRefreshKey] = React.useState(0)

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
      setError(data.error || "Incorrect password.")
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
        Loading…
      </div>
    )
  }

  if (!authed) {
    return <PasswordGate onLogin={handleLogin} error={error} />
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-cormorant)] text-4xl uppercase tracking-tight">
            MMART Studio Admin
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage gallery sections and upload new works.
          </p>
        </div>
        <Button variant="outline" onClick={logout}>
          Logout
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <UploadForm onUploaded={() => setRefreshKey((k) => k + 1)} />
        </div>
        <div className="lg:col-span-7">
          <ImageList refreshKey={refreshKey} />
        </div>
      </div>
    </div>
  )
}
