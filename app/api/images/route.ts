import { NextResponse } from "next/server"
import { getCatalog } from "@/lib/store"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const catalog = await getCatalog()
    return NextResponse.json(catalog)
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to read catalog" },
      { status: 500 }
    )
  }
}
