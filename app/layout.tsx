import type { Metadata, Viewport } from "next"
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono } from "next/font/google"

import { ThemeProvider } from "@/components/site/theme-provider"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

import "./globals.css"

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--ff-display",
  axes: ["opsz", "wdth"],
  display: "swap",
})
const text = Instrument_Sans({
  subsets: ["latin"],
  variable: "--ff-text",
  axes: ["wdth"],
  display: "swap",
})
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--ff-code", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
  },
  twitter: { card: "summary_large_image", title: siteConfig.title, description: siteConfig.description },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b12" },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(display.variable, text.variable, code.variable)}
    >
      <body className="min-h-dvh font-sans">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
