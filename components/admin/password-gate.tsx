"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface PasswordGateProps {
  onLogin: (password: string) => Promise<void>
  error?: string
}

export function PasswordGate({ onLogin, error }: PasswordGateProps) {
  const [password, setPassword] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await onLogin(password)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-6 p-8 rounded-lg border border-border bg-card">
        <h2 className="text-3xl font-normal tracking-tight uppercase">
          MMART Studio Admin
        </h2>
        <p className="text-muted-foreground">
          Manage gallery sections and upload new works.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="admin-pw" className="text-sm font-medium">
              Admin password
            </label>
            <Input
              id="admin-pw"
              type="password"
              required
              autoComplete="current-password"
              className="w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Entering…" : "Enter"}
          </Button>
        </form>
      </div>
    </div>
  )
}
