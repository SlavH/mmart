import type { Metadata } from "next"
import { Cormorant, Inter, Noto_Sans_Armenian, Playfair_Display } from "next/font/google"
import "./globals.css"
import "./portfolio.css"

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cormorant",
  display: "swap",
})

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const notoSansArmenian = Noto_Sans_Armenian({
  subsets: ["armenian"],
  weight: ["400"],
  variable: "--font-noto-sans-armenian",
  display: "swap",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-playfair",
  display: "swap",
})

export const metadata: Metadata = {
  title: "MMART STUDIO — Portfolio",
  description: "Murals, canvases, and clothing. Hand-painted works by MMART STUDIO in Yerevan.",
  icons: [{ rel: "icon", type: "image/svg+xml", url: "/favicon.svg" }],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.className} ${cormorant.className} ${notoSansArmenian.className} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  )
}
