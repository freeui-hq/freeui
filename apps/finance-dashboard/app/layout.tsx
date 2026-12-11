import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import { APP_NAME } from "@/lib/config"
import { displayScript } from "@/lib/display-script"

import "./globals.css"

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: "Your accounts, spending, budgets and investments, in one calm place.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7fafb" },
    { media: "(prefers-color-scheme: dark)", color: "#081118" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script in the head sets the theme before the first paint, so the class React finds on
    // the page can differ from the one it rendered.
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayScript }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
